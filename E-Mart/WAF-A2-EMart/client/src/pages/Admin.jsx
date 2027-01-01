import { useState } from 'react';
import { api, useGet, message, rs } from '../lib';

// Form fields for each admin resource
const fields = {
  products: [
    'title',
    'description',
    'brand',
    'category',
    'images',
    'price',
    'originalPrice',
    'stock',
    'rating',
  ],
  categories: ['name', 'slug', 'image'],
  ads: ['company', 'headline', 'image', 'link'],
};

// Reusable CRUD Component
function Crud({ type }) {
  const [rows, load] = useGet(`/${type}`);
  const [cats] = useGet('/categories');

  const [edit, setEdit] = useState({});
  const [note, setNote] = useState('');

  const run = (p) =>
    p.then(
      () => {
        load();
        setEdit({});
        setNote('Saved');
      },
      (x) => setNote(message(x))
    );

  const save = (e) => {
    e.preventDefault();

    const d = Object.fromEntries(new FormData(e.target));

    if (d.images !== undefined) {
      d.images = d.images.split(/[\s,]+/).filter(Boolean);
    }

    run(
      edit._id
        ? api.put(`/${type}/${edit._id}`, d)
        : api.post(`/${type}`, d)
    );
  };

  return (
    <>
      <form
        className="stack narrow"
        key={edit._id || 'new'}
        onSubmit={save}
      >
        {fields[type].map((f) => (
          <label key={f}>
            {f}

            {f === 'category' ? (
              <select name={f} defaultValue={edit[f]}>
                {cats?.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                name={f}
                defaultValue={edit[f]}
                required
              />
            )}
          </label>
        ))}

        <button>{edit._id ? 'Update' : 'Add'}</button>

        {edit._id && (
          <button type="button" onClick={() => setEdit({})}>
            Cancel
          </button>
        )}
      </form>

      <p role="status">{note}</p>

      {rows?.map((r) => (
        <div className="row item" key={r._id}>
          <span>
            {r.title || r.name || r.company}
            {r.stock !== undefined && ` (stock ${r.stock})`}
          </span>

          <button
            onClick={() => {
              setEdit(r);
              scrollTo(0, 0);
            }}
          >
            Edit
          </button>

          <button
            onClick={() =>
              confirm('Delete this?') &&
              run(api.delete(`/${type}/${r._id}`))
            }
          >
            Delete
          </button>
        </div>
      ))}
    </>
  );
}

// Orders Management Component
function Orders() {
  const [rows, load] = useGet('/admin/orders');

  return rows?.map((o) => (
    <div className="row item" key={o._id}>
      <span>
        {o._id}
        <br />
        {rs(o.total)} · {o.address}
      </span>

      <select
        value={o.status}
        onChange={(e) =>
          api
            .put(`/admin/orders/${o._id}`, { status: e.target.value })
            .then(load)
        }
      >
        {['Placed', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </div>
  ));
}

// Users Management Component
function Users() {
  const [rows] = useGet('/admin/users');

  return rows?.map((u) => (
    <p key={u._id}>
      {u.name} · {u.email || u.phone} · {u.role}
    </p>
  ));
}

// Main Admin Dashboard Component
export default function Admin() {
  const [tab, setTab] = useState('products');

  return (
    <section>
      <h1>Admin dashboard</h1>

      <div className="row">
        {['products', 'categories', 'ads', 'orders', 'users'].map((t) => (
          <button
            key={t}
            disabled={t === tab}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'orders' ? (
        <Orders />
      ) : tab === 'users' ? (
        <Users />
      ) : (
        <Crud key={tab} type={tab} />
      )}
    </section>
  );
}