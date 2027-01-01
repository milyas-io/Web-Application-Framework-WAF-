import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { User, Otp } from '../models/index.js';
import { auth, fail } from '../middleware/index.js';
const r = Router();
const session = u => ({ token: jwt.sign({ id: u.id }, env.JWT_SECRET, { expiresIn: '7d' }), user: { name: u.name, role: u.role } });
const clean = v => String(v || '').trim().toLowerCase();
const isPhone = v => /^03\d{9}$/.test(v), isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const strong = p => /^(?=.*[A-Za-z])(?=.*\d).{6,72}$/.test(p) || fail(400, 'Password needs 6+ characters with a letter and a number');
const find = id => User.findOne(isEmail(id) ? { email: id } : { phone: id });
async function checkOtp(target, code) {
  const o = await Otp.findOneAndUpdate({ target }, { $inc: { tries: 1 } });
  if (!o || o.tries >= 5 || !(await bcrypt.compare(String(code), o.hash))) fail(400, 'Wrong or expired code');
  await Otp.deleteMany({ target });
}
r.post('/otp', async (req, res) => {
  const target = clean(req.body.target);
  if (!isPhone(target) && !isEmail(target)) fail(400, 'Enter a phone (03XXXXXXXXX) or email');
  const code = String(crypto.randomInt(100000, 1000000));
  const dev = env.SMS_PROVIDER === 'dev' && env.NODE_ENV !== 'production';
  if (!dev) {
    if (!isPhone(target) || !env.SMS_WEBHOOK_URL) fail(503, 'Code delivery is not configured');
    const sent = await fetch(env.SMS_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to: target, message: `E-Mart code: ${code}` }) });
    if (!sent.ok) fail(502, 'SMS provider failed');
  }
  await Otp.deleteMany({ target });
  await Otp.create({ target, hash: await bcrypt.hash(code, 8) });
  res.json({ message: dev ? `Development code (no SMS sent): ${code}` : 'Code sent' });
});
r.post('/register', async (req, res) => {
  const b = req.body, phone = clean(b.phone), email = clean(b.email) || undefined;
  if (!clean(b.name)) fail(400, 'Full name is required');
  if (!isPhone(phone)) fail(400, 'Phone must look like 03XXXXXXXXX');
  if (email && !isEmail(email)) fail(400, 'Invalid email');
  strong(b.password);
  if (await User.exists({ $or: [{ phone }, ...(email ? [{ email }] : [])] })) fail(409, 'Account already exists');
  await checkOtp(phone, b.code);
  const u = await User.create({ name: b.name, phone, email, password: await bcrypt.hash(b.password, 10), birthday: b.birthday || undefined, gender: b.gender, promotions: !!b.promotions });
  res.status(201).json(session(u));
});
r.post('/login', async (req, res) => {
  const u = await find(clean(req.body.id)).select('+password');
  if (!u?.password || !(await bcrypt.compare(String(req.body.password), u.password))) fail(401, 'Incorrect login or password');
  res.json(session(u));
});
r.post('/reset', async (req, res) => {
  const id = clean(req.body.id);
  strong(req.body.password);
  await checkOtp(id, req.body.code);
  const u = await find(id);
  if (!u) fail(404, 'No account found');
  u.password = await bcrypt.hash(req.body.password, 10);
  await u.save();
  res.json(session(u));
});
r.route('/me').all(auth)
  .get((req, res) => res.json(req.user))
  .put(async (req, res) => {
    for (const k of ['name', 'phone', 'address', 'gender', 'birthday']) if (req.body[k]) req.user[k] = req.body[k];
    if (req.body.phone && !isPhone(req.body.phone)) fail(400, 'Invalid phone');
    res.json(await req.user.save());
  })
  .delete(async (req, res) => { await req.user.deleteOne(); res.sendStatus(204); });
const providers = {
  google: { auth: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token', me: 'https://www.googleapis.com/oauth2/v2/userinfo', scope: 'openid email profile' },
  facebook: { auth: 'https://www.facebook.com/v23.0/dialog/oauth', token: 'https://graph.facebook.com/v23.0/oauth/access_token', me: 'https://graph.facebook.com/me?fields=id,name,email', scope: 'email,public_profile' }
};
function setup(name) {
  const p = providers[name], id = env[`${name.toUpperCase()}_ID`], secret = env[`${name.toUpperCase()}_SECRET`];
  if (!p || !id || !secret) fail(503, `${name} login is not configured. See README.`);
  return { p, id, secret, redirect_uri: `${env.SERVER_URL}/api/auth/${name}/callback` };
}
r.get('/:name', (req, res) => {
  const { p, id, redirect_uri } = setup(req.params.name), state = crypto.randomUUID();
  res.cookie('state', state, { httpOnly: true, sameSite: 'lax', maxAge: 600000 });
  res.redirect(`${p.auth}?${new URLSearchParams({ client_id: id, redirect_uri, state, scope: p.scope, response_type: 'code' })}`);
});
r.get('/:name/callback', async (req, res) => {
  const name = req.params.name, { p, id, secret, redirect_uri } = setup(name);
  if (!req.query.state || !req.headers.cookie?.includes(`state=${req.query.state}`)) fail(400, 'Login expired, try again');
  const t = await (await fetch(p.token, { method: 'POST', body: new URLSearchParams({ client_id: id, client_secret: secret, redirect_uri, code: String(req.query.code), grant_type: 'authorization_code' }) })).json();
  const me = await (await fetch(p.me, { headers: { Authorization: `Bearer ${t.access_token}` } })).json();
  if (!me.id) fail(401, 'Social login failed');
  const key = `${name}Id`, email = me.email?.toLowerCase();
  let u = await User.findOne({ [key]: me.id });
  if (!u && email && (await User.exists({ email }))) fail(409, 'This email has an account. Log in with its password.');
  u ||= await User.create({ name: me.name, email, [key]: me.id });
  const nonce = crypto.randomBytes(16).toString('base64');
  res.set({ 'Content-Security-Policy': `script-src 'nonce-${nonce}'`, 'Cross-Origin-Opener-Policy': 'unsafe-none' })
    .send(`<script nonce="${nonce}">opener.postMessage(${JSON.stringify(session(u)).replace(/</g, '\\u003c')},${JSON.stringify(env.CLIENT_URL)});close()</script>`);
});
export default r;
