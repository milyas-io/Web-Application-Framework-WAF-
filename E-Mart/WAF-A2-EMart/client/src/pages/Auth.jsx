import { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { api, API, message } from '../lib';

// Password Component
function Password({ label = 'Password' }) {
  const [show, set] = useState(false);

  return (
    <label>
      {label}

      <span className="row">
        <input
          name="password"
          type={show ? 'text' : 'password'}
          required
          placeholder="6+ characters, letter and number"
        />

        <button
          type="button"
          aria-label="Show password"
          onClick={() => set(!show)}
        >
          {show ? <EyeOff /> : <Eye />}
        </button>
      </span>
    </label>
  );
}

// Social Authentication Component
function Social({ signIn }) {
  useEffect(() => {
    const on = (e) =>
      e.origin === new URL(API).origin &&
      e.data.token &&
      signIn(e.data);

    addEventListener('message', on);

    return () => removeEventListener('message', on);
  }, []);

  return (
    <div className="row">
      {['facebook', 'google'].map((n) => (
        <button
          type="button"
          className={n}
          key={n}
          onClick={() => open(`${API}/auth/${n}`, n, 'width=500,height=600')}
        >
          Continue with {n}
        </button>
      ))}
    </div>
  );
}

// Form Data Helper
const values = (f) => Object.fromEntries(new FormData(f));

// Login Component
export function Login({ signIn }) {
  const [forgot, setForgot] = useState(false);
  const [note, setNote] = useState('');

  const submit = async (e) => {
    e.preventDefault();

    try {
      signIn(
        (
          await api.post(
            `/auth/${forgot ? 'reset' : 'login'}`,
            values(e.target)
          )
        ).data
      );
    } catch (x) {
      setNote(message(x));
    }
  };

  const send = (e) =>
    api
      .post('/auth/otp', { target: e.target.form.id.value })
      .then(
        (r) => setNote(r.data.message),
        (x) => setNote(message(x))
      );

  return (
    <section className="narrow">
      <h1>{forgot ? 'Reset password' : 'Welcome to E-Mart'}</h1>

      <form className="stack" onSubmit={submit}>
        <label>
          Phone number or email
          <input name="id" required />
        </label>

        <Password label={forgot ? 'New password' : 'Password'} />

        {forgot && (
          <>
            <button type="button" onClick={send}>
              Send code
            </button>

            <input
              name="code"
              placeholder="6-digit code"
              required
            />
          </>
        )}

        <button>{forgot ? 'Reset and log in' : 'Log in'}</button>
      </form>

      <p role="status">{note}</p>

      <button
        className="link"
        onClick={() => setForgot(!forgot)}
      >
        {forgot ? 'Back to login' : 'Forgot password?'}
      </button>

      <Social signIn={signIn} />
    </section>
  );
}

// Signup Component
export function Signup({ signIn }) {
  const [note, setNote] = useState('');
  const [slide, setSlide] = useState(0);
  const [email, setEmail] = useState(false);

  const send = async (form) => {
    try {
      setNote(
        (
          await api.post('/auth/otp', {
            target: form.phone.value,
          })
        ).data.message
      );
    } catch (x) {
      setNote(message(x));
    }
  };

  const submit = async (e) => {
    e.preventDefault();

    try {
      signIn(
        (await api.post('/auth/register', values(e.target))).data
      );
    } catch (x) {
      setNote(message(x));
    }
  };

  return (
    <section className="narrow">
      <h1>Create your account</h1>

      <form className="stack" onSubmit={submit}>
        <label>
          Phone number
          <input
            name="phone"
            required
            pattern="03[0-9]{9}"
            placeholder="03XXXXXXXXX"
          />
        </label>

        <label>
          Slide to get SMS code
          <input
            type="range"
            value={slide}
            onChange={(e) => {
              setSlide(+e.target.value);

              if (e.target.value === '100') {
                send(e.target.form);
              }
            }}
            onPointerUp={() => setSlide(0)}
          />
        </label>

        <input
          name="code"
          placeholder="6-digit code"
          required
        />

        <label>
          Full name
          <input name="name" required />
        </label>

        {email && (
          <label>
            Email
            <input name="email" type="email" required />
          </label>
        )}

        <Password />

        <label>
          Birthday
          <input name="birthday" type="date" />
        </label>

        <label>
          Gender
          <select name="gender">
            <option value="">Select</option>
            <option>Female</option>
            <option>Male</option>
            <option>Other</option>
          </select>
        </label>

        <label className="row">
          <input
            type="checkbox"
            name="promotions"
            defaultChecked
          />
          Send me offers by SMS
        </label>

        <button>Sign up</button>
      </form>

      <p role="status">{note}</p>

      <button onClick={() => setEmail(!email)}>
        {email ? 'Sign up without email' : 'Sign up with email'}
      </button>

      <Social signIn={signIn} />
    </section>
  );
}