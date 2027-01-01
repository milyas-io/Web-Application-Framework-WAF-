import { useState, useEffect } from 'react';
import {
  Link,
  useParams,
  useSearchParams,
  useNavigate,
} from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { api, useGet, Grid, rs, message } from '../lib';

// Home Component
export default function Home() {
  const [cats, , error] = useGet('/categories');
  const [ads] = useGet('/ads');
  const [random] = useGet('/products/random');

  const [n, setN] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setN((x) => x + 1), 5000);

    return () => clearInterval(t);
  }, []);

  const ad = ads?.[n % ads.length];

  return (
    <>
      <p className="error">{error}</p>

      <div className="hero">
        <aside>
          {cats?.map((c) => (
            <Link key={c._id} to={`/search?category=${c._id}`}>
              {c.name}
            </Link>
          ))}
        </aside>

        {ad && (
          <div className="ad">
            <Link to={ad.link}>
              <div>
                <h2>{ad.company}</h2>
                <p>{ad.headline}</p>
                <em>Shop now</em>
              </div>

              <img src={ad.image} alt={ad.company} />
            </Link>

            <div className="dots">
              {ads.map((a, i) => (
                <button
                  key={a._id}
                  aria-label={a.company}
                  className={a === ad ? 'on' : ''}
                  onClick={() => setN(i)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <h2>Categories</h2>

      <div className="grid">
        {cats?.map((c) => (
          <Link
            className="card"
            key={c._id}
            to={`/search?category=${c._id}`}
          >
            <img src={c.image} alt="" />
            <span>{c.name}</span>
          </Link>
        ))}
      </div>

      <h2>Just for you</h2>

      <Grid items={random} />

      <button
        className="top"
        aria-label="Back to top"
        onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ArrowUp />
      </button>
    </>
  );
}

// Search Results Component
export function Results() {
  const [params] = useSearchParams();

  const [items, , error] = useGet(`/products?${params}`);

  return (
    <>
      <h1>Products</h1>

      <p>
        {error ||
          (!items
            ? 'Loading…'
            : !items.length && 'No products match. Try another search.')}
      </p>

      <Grid items={items} />
    </>
  );
}

// Product Details Component
export function Product({ add, user }) {
  const { id } = useParams();
  const go = useNavigate();

  const [data, load, error] = useGet(`/products/${id}`);

  const [qty, setQty] = useState(1);
  const [pic, setPic] = useState(0);
  const [note, setNote] = useState('');

  useEffect(() => {
    setQty(1);
    setPic(0);
  }, [id]);

  if (!data) {
    return <p>{error || 'Loading…'}</p>;
  }

  const { product: p, reviews } = data;

  const review = async (e) => {
    e.preventDefault();

    try {
      await api.post(
        `/products/${id}/reviews`,
        Object.fromEntries(new FormData(e.target))
      );

      load();
    } catch (x) {
      setNote(message(x));
    }
  };

  return (
    <>
      <p className="crumbs">
        <Link to="/">Home</Link> /{' '}
        <Link to={`/search?category=${p.category?._id}`}>
          {p.category?.name}
        </Link>{' '}
        / {p.title}
      </p>

      <section className="detail">
        <div>
          <img
            className="big"
            src={p.images[pic]}
            alt={p.title}
          />

          {p.images.map((src, i) => (
            <button
              className="thumb"
              key={src}
              onClick={() => setPic(i)}
            >
              <img src={src} alt={`View ${i + 1}`} />
            </button>
          ))}
        </div>

        <div>
          <h1>{p.title}</h1>

          <p>
            ★ {p.rating.toFixed(1)} · {p.ratingCount} ratings
          </p>

          <p>Brand: {p.brand}</p>

          <h2>{rs(p.price)}</h2>

          <p>
            <s>{rs(p.originalPrice)}</s> -
            {Math.max(
              0,
              Math.round((1 - p.price / p.originalPrice) * 100)
            )}
            %
          </p>

          <p>{p.stock} in stock</p>

          <p>
            <button onClick={() => setQty(Math.max(1, qty - 1))}>
              −
            </button>

            {' '}{qty}{' '}

            <button
              onClick={() => setQty(Math.min(p.stock, qty + 1))}
            >
              +
            </button>
          </p>

          <button
            disabled={!p.stock}
            onClick={() => {
              add(p, qty);
              go('/cart');
            }}
          >
            Buy now
          </button>

          <button
            disabled={!p.stock}
            onClick={() => {
              add(p, qty);
              setNote('Added to cart');
            }}
          >
            Add to cart
          </button>

          <p role="status">{note}</p>

          <p>{p.description}</p>
        </div>
      </section>

      <section>
        <h2>Reviews</h2>

        {reviews.map((r) => (
          <p key={r._id}>
            <b>{r.name}</b> ★ {r.stars}: {r.text}
          </p>
        ))}

        {user ? (
          <form onSubmit={review}>
            <select name="stars">
              {[5, 4, 3, 2, 1].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>

            <input
              name="text"
              placeholder="Your review"
              required
            />

            <button>Save review</button>

            <button
              type="button"
              onClick={() =>
                api.delete(`/products/${id}/reviews`).then(load)
              }
            >
              Delete my review
            </button>
          </form>
        ) : (
          <Link to="/login">Log in to review</Link>
        )}
      </section>
    </>
  );
}