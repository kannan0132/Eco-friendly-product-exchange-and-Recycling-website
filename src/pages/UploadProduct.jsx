import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createProduct, uploadProductImage } from '../services/store';

const CATEGORIES = [
  'Kitchen & Dining',
  'Solar & Energy',
  'Fashion & Bags',
  'Home & Garden',
  'Upcycled Crafts',
  'Personal Care',
];

export default function UploadProduct({ notify }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    category: 'Kitchen & Dining',
    condition: 'Like New',
    ecoMaterial: '',
    description: '',
    wantedInExchange: '',
    location: user.location || '',
    imageUrl: '',
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleFileChange(e) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      let finalImageUrl = form.imageUrl.trim();
      if (file) {
        finalImageUrl = await uploadProductImage(file, user.uid);
      }
      if (!finalImageUrl) {
        finalImageUrl =
          'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80';
      }

      await createProduct(
        {
          ...form,
          imageUrl: finalImageUrl,
        },
        user
      );

      notify('Product listed for exchange!');
      navigate('/products');
    } catch (err) {
      notify(err.message || 'Failed to upload product.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 680 }}>
      <div className="card">
        <h1 className="page-title" style={{ fontSize: '1.55rem', marginBottom: 6 }}>
          Upload Eco-Friendly Product
        </h1>
        <p className="page-subtitle" style={{ marginBottom: 22 }}>
          Share sustainable goods you want to exchange with the community.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Product Title</label>
            <input
              type="text"
              className="form-control"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Bamboo Lunch Box with Cotton Wrap"
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Condition</label>
              <select
                className="form-control"
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
              >
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Eco Material</label>
              <input
                type="text"
                className="form-control"
                value={form.ecoMaterial}
                onChange={(e) => setForm({ ...form, ecoMaterial: e.target.value })}
                placeholder="e.g., Organic Bamboo, Recycled Glass"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-control"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, State"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the item, usage history, and sustainability benefits..."
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Wanted in Exchange</label>
            <input
              type="text"
              className="form-control"
              value={form.wantedInExchange}
              onChange={(e) => setForm({ ...form, wantedInExchange: e.target.value })}
              placeholder="e.g., Ceramic planters, reusable jars, or gardening tools"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Upload Product Image</label>
            <input
              type="file"
              accept="image/*"
              className="form-control"
              onChange={handleFileChange}
            />
            {preview && (
              <img
                src={preview}
                alt="Preview"
                style={{
                  marginTop: 10,
                  height: 160,
                  width: '100%',
                  objectFit: 'cover',
                  borderRadius: 10,
                }}
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Or Paste Image URL (optional)</label>
            <input
              type="url"
              className="form-control"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <UploadCloud size={17} /> {submitting ? 'Uploading...' : 'Publish Listing'}
          </button>
        </form>
      </div>
    </div>
  );
}
