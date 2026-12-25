import { useState } from 'react';
import { useAdminData } from '../../context/AdminDataContext';

const AdminMedia = () => {
  const { state, addMediaItem, removeMediaItem } = useAdminData();
  const [form, setForm] = useState({ path: '', label: '' });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.path) return;
    addMediaItem({ path: form.path, label: form.label || form.path.split('/').pop() });
    setForm({ path: '', label: '' });
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h2>Media Library</h2>
        <p>Maintain imagery that powers product storytelling across SmartFit.</p>
      </div>

      <div className="admin-panel">
        <header>
          <h3>Upload reference</h3>
          <p>Register assets that already exist under /public/images.</p>
        </header>
        <form className="admin-form-grid" onSubmit={handleSubmit}>
          <label>
            File path
            <input
              name="path"
              type="text"
              value={form.path}
              onChange={handleChange}
              placeholder="/images/products/..."
            />
          </label>
          <label>
            Display name
            <input
              name="label"
              type="text"
              value={form.label}
              onChange={handleChange}
              placeholder="Optional label"
            />
          </label>
          <div className="admin-form-actions">
            <button type="submit" className="btn-primary">
              Add asset
            </button>
          </div>
        </form>
      </div>

      <section className="admin-panel">
        <header>
          <h3>Library</h3>
          <p>Assets available to merchandise teams and storefront modules.</p>
        </header>
        <div className="admin-media-grid">
          {state.mediaLibrary.map((item) => (
            <article key={item.id} className="admin-media-card">
              <div className="admin-media-preview">
                {item.path ? <img src={item.path} alt={item.label} /> : <span>No preview</span>}
              </div>
              <div className="admin-media-meta">
                <strong>{item.label}</strong>
                <span>{item.path}</span>
                <time>{new Date(item.uploadedAt).toLocaleDateString()}</time>
              </div>
              <button type="button" onClick={() => removeMediaItem(item.id)}>
                Remove
              </button>
            </article>
          ))}
          {state.mediaLibrary.length === 0 ? (
            <p className="admin-table-empty">No media registered yet.</p>
          ) : null}
        </div>
      </section>
    </div>
  );
};

export default AdminMedia;
