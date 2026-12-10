import { useEffect, useState } from 'react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import SubscriptionCard from '../components/SubscriptionCard';
import ConfirmModal from '../components/ConfirmModal';

const emptyForm = {
  name: '',
  amount: '',
  billing_cycle: 'monthly',
  next_renewal_date: '',
  category_id: '',
  status: 'active'
};

export default function SubscriptionsPage() {
  const [subs, setSubs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState('');

  const loadData = async () => {
    const [subRes, catRes] = await Promise.all([api.get('/subscriptions'), api.get('/categories')]);
    setSubs(subRes.data);
    setCategories(catRes.data);
    if (!form.category_id && catRes.data.length > 0) {
      setForm((prev) => ({ ...prev, category_id: catRes.data[0].id }));
    }
  };

  useEffect(() => {
    loadData().catch(() => setError('Failed to load subscriptions'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/subscriptions/${editingId}`, { ...form, amount: Number(form.amount) });
      } else {
        await api.post('/subscriptions', { ...form, amount: Number(form.amount) });
      }
      setForm({ ...emptyForm, category_id: categories[0]?.id || '' });
      setEditingId(null);
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save subscription');
    }
  };

  const handleToggleStatus = async (sub) => {
    const nextStatus = sub.status === 'active' ? 'paused' : 'active';
    await api.put(`/subscriptions/${sub.id}`, { status: nextStatus });
    await loadData();
  };

  const handleEdit = (sub) => {
    setEditingId(sub.id);
    setForm({
      name: sub.name,
      amount: sub.amount,
      billing_cycle: sub.billing_cycle,
      next_renewal_date: sub.next_renewal_date,
      category_id: sub.category_id,
      status: sub.status
    });
    setShowForm(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await api.delete(`/subscriptions/${deleteId}`);
    setDeleteId(null);
    await loadData();
  };

  const activeMonthlyTotal = subs
    .filter((s) => s.status === 'active')
    .reduce((sum, s) => sum + s.monthly_equivalent, 0);

  return (
    <>
      <Navbar />
      <div className="container pb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h3 className="mb-0">Subscriptions</h3>
            <small className="text-muted">Active Monthly Equivalent: ${activeMonthlyTotal.toFixed(2)}/mo</small>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditingId(null);
              setForm({ ...emptyForm, category_id: categories[0]?.id || '' });
              setShowForm((prev) => !prev);
            }}
          >
            + Add Subscription
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {showForm && (
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">{editingId ? 'Edit Subscription' : 'New Subscription'}</h5>
              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Service Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="form-control"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Billing Cycle</label>
                  <select
                    className="form-select"
                    value={form.billing_cycle}
                    onChange={(e) => setForm({ ...form, billing_cycle: e.target.value })}
                  >
                    <option value="monthly">monthly</option>
                    <option value="yearly">yearly</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label">Next Renewal</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={form.next_renewal_date}
                    onChange={(e) => setForm({ ...form, next_renewal_date: e.target.value })}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-12 d-flex gap-2">
                  <button type="submit" className="btn btn-success">Save</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="row g-3">
          {subs.map((sub) => (
            <div key={sub.id} className="col-md-4">
              <SubscriptionCard
                sub={sub}
                onToggleStatus={handleToggleStatus}
                onEdit={handleEdit}
                onDelete={(id) => setDeleteId(id)}
              />
            </div>
          ))}
        </div>

        <ConfirmModal
          show={Boolean(deleteId)}
          title="Delete Subscription"
          message="Are you sure you want to delete this subscription?"
          onConfirm={confirmDelete}
          onCancel={() => setDeleteId(null)}
        />
      </div>
    </>
  );
}