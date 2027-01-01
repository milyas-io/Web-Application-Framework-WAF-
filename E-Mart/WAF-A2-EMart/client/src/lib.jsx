import axios from 'axios';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

// API Configuration
export const API =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API,
});

// Attach the saved token to outgoing requests.
api.interceptors.request.use((config) => {
  const token = localStorage.token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Return a readable error message.
export const message = (error) =>
  error.response?.data?.message || 'Cannot reach the server';

// Format prices in Pakistani Rupees.
export const rs = (amount) =>
  `Rs. ${Number(amount).toLocaleString()}`;

// Fetch data from the API.
export function useGet(url) {
  const [data, setData] = useState();
  const [error, setError] = useState('');

  const load = () => {
    return api.get(url).then(
      (response) => {
        setData(response.data);
        setError('');
      },
      (error) => {
        setError(message(error));
      }
    );
  };

  useEffect(() => {
    setData();
    load();
  }, [url]);

  return [data, load, error];
}

// Display products in a reusable grid.
export const Grid = ({ items }) => (
  <div className="grid">
    {items?.map((product) => (
      <Link
        className="card"
        key={product._id}
        to={`/product/${product._id}`}
      >
        <img src={product.images[0]} alt="" />

        <span>{product.title}</span>

        <b>{rs(product.price)}</b>

        <small>
          ★ {product.rating.toFixed(1)} ({product.ratingCount})
        </small>
      </Link>
    ))}
  </div>
);