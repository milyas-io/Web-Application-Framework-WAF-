import { createRoot } from 'react-dom/client';

import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate
} from 'react-router-dom';

import { ShoppingCart, Search } from 'lucide-react';

import Home, { Results, Product } from './pages/Shop';
import { Login, Signup } from './pages/Auth';
import { Cart, Profile } from './pages/Account';
import Admin from './pages/Admin';

import './styles.css';

function App() {
  const navigate = useNavigate();

  const [q, setQ] = useState('');

  const [user, setUser] = useState(
    JSON.parse(localStorage.user || 'null')
  );

  const [cart, setCart] = useState(
    JSON.parse(localStorage.cart || '[]')
  );

  // Save cart to local storage.
  useEffect(() => {
    localStorage.cart = JSON.stringify(cart);
  }, [cart]);

  // Handle successful login.
  const signIn = data => {
    localStorage.token = data.token;
    localStorage.user = JSON.stringify(data.user);

    setUser(data.user);
    navigate('/');
  };

  // Handle logout.
  const signOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    navigate('/');
  };

  // Add a product to the cart.
  const add = (product, qty) => {
    setCart(currentCart => [
      ...currentCart.filter(item => item.id !== product._id),
      {
        id: product._id,
        title: product.title,
        image: product.images[0],
        price: product.price,
        stock: product.stock,
        qty: Math.min(
          product.stock,
          qty +
            (currentCart.find(item => item.id === product._id)?.qty || 0)
        )
      }
    ]);
  };

  return (
    <>
      {/* Header and Navigation */}
      <header>
        <nav>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact us</Link>

          {user ? (
            <>
              <Link to="/profile">{user.name}</Link>

              {user.role === 'admin' && (
                <Link to="/admin">Admin</Link>
              )}

              <button className="link" onClick={signOut}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Sign up</Link>
            </>
          )}
        </nav>

        {/* Logo, Search, and Cart */}
        <div className="bar">
          <Link className="logo" to="/">
            E-Mart
          </Link>

          <form
            onSubmit={event => {
              event.preventDefault();

              navigate(
                `/search?search=${encodeURIComponent(q)}`
              );
            }}
          >
            <input
              value={q}
              onChange={event => setQ(event.target.value)}
              placeholder="Search in E-Mart"
            />

            <button aria-label="Search">
              <Search />
            </button>
          </form>

          <Link to="/cart" aria-label="View cart">
            <ShoppingCart />{' '}
            {cart.reduce((total, item) => total + item.qty, 0)}
          </Link>
        </div>
      </header>

      {/* Main Content and Routes */}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/search" element={<Results />} />

          <Route
            path="/product/:id"
            element={<Product add={add} user={user} />}
          />

          {/* Authentication Routes */}
          <Route
            path="/login"
            element={<Login signIn={signIn} />}
          />

          <Route
            path="/signup"
            element={<Signup signIn={signIn} />}
          />

          {/* Account Routes */}
          <Route
            path="/cart"
            element={
              <Cart
                cart={cart}
                setCart={setCart}
                user={user}
              />
            }
          />

          <Route
            path="/profile"
            element={
              user ? <Profile /> : <Navigate to="/login" />
            }
          />

          {/* Admin Route */}
          <Route
            path="/admin"
            element={
              user?.role === 'admin'
                ? <Admin />
                : <Navigate to="/" />
            }
          />

          {/* Static Pages */}
          <Route
            path="/about"
            element={
              <section>
                <h1>About E-Mart</h1>
                <p>
                  E-Mart is a student-built marketplace for
                  CS457 Web Application Frameworks.
                </p>
              </section>
            }
          />

          <Route
            path="/contact"
            element={
              <section>
                <h1>Contact us</h1>
                <p>
                  Questions about an order?{' '}
                  <a href="mailto:support@emart.test">
                    Email support@emart.test
                  </a>{' '}
                  (demo address).
                </p>
              </section>
            }
          />

          {/* 404 - Page Not Found */}
          <Route
            path="*"
            element={<h1>Page not found</h1>}
          />
        </Routes>
      </main>
    </>
  );
}

// Render Application.
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);