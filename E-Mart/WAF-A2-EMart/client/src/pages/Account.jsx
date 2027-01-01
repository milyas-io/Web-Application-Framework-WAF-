import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, useGet, rs, message } from '../lib';
export function Cart({ cart, setCart, user }) {
  const [note, setNote] = useState('');
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const change = (id, d) => setCart(cart.map(i => i.id === id ? { ...i, qty: Math.max(1, Math.min(i.stock, i.qty + d)) } : i));
  const order = async e => {
    e.preventDefault();
    try {
      const { data } = await api.post('/orders', { ...Object.fromEntries(new FormData(e.target)), items: cart });
      setCart([]); setNote(`Order ${data._id} placed. Total ${rs(data.total)}.`);
    } catch (x) { setNote(message(x)); }
  };
  return <section><h1>Your cart</h1><p role="status">{note}</p>
    {!cart.length && <Link to="/">Browse products</Link>}
    {cart.map(i => <div className="row item" key={i.id}><img src={i.image} alt="" /><span>{i.title}<br />{rs(i.price)}</span><button onClick={() => change(i.id, -1)}>−</button>{i.qty}<button onClick={() => change(i.id, 1)}>+</button><button onClick={() => setCart(cart.filter(x => x.id !== i.id))}>Remove</button></div>)}
    {!!cart.length && <><p>Subtotal: {rs(total)}<br />Delivery: free<br /><b>Total: {rs(total)}</b></p>
      {user ? <form className="stack narrow" onSubmit={order}><input name="address" placeholder="Shipping address" required /><input name="phone" placeholder="03XXXXXXXXX" required /><p>Demonstration checkout. No payment is taken.</p><button>Place order</button></form> : <Link to="/login">Log in to check out</Link>}</>}
  </section>;
}
export function Profile() {
  const [me] = useGet('/auth/me'), [orders] = useGet('/orders');
  const [note, setNote] = useState('');
  const save = e => { e.preventDefault(); api.put('/auth/me', Object.fromEntries(new FormData(e.target))).then(() => setNote('Profile saved'), x => setNote(message(x))); };
  return <><section className="narrow"><h1>My profile</h1>{me && <form className="stack" onSubmit={save}>{['name', 'phone', 'address'].map(k => <label key={k}>{k}<input name={k} defaultValue={me[k]} /></label>)}<button>Save profile</button></form>}
    <p role="status">{note}</p><button onClick={() => confirm('Delete your account permanently?') && api.delete('/auth/me').then(() => { localStorage.clear(); location.assign('/'); })}>Delete account</button></section>
    <section><h2>Order history</h2>{orders?.map(o => <div key={o._id}><h3>{new Date(o.createdAt).toLocaleDateString()} · {o.status} · {rs(o.total)}</h3>{o.items.map(i => <p key={i._id}><Link to={`/product/${i.product}`}>{i.title}</Link> × {i.qty}</p>)}</div>)}{orders && !orders.length && <p>No orders yet.</p>}</section></>;
}
