import { useEffect, useState } from 'react';
import api from '../api/client';
import ExpenseItem from '../components/ExpenseItem';
import ConfirmModal from '../components/ConfirmModal';

const todayStr = () => new Date().toLocaleDateString('en-CA');

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category_id: '',
    expense_date: todayStr()
  });
  const [newCategoryName, setNewCategoryName] = useState('');
  const [filters, setFilters] = useState({ category_id: '', start_date: '', end_date: '' });
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState('');

  const loadCategories = async () => {
    const { data } = await api.get('/categories');
    setCategories(data);
    if (!form.category_id && data.length > 0) {
      setForm((prev) => ({ ...prev, category_id: data[0].id }));
    }
  };

  const loadExpenses = async (activeFilters = filters) => {
    const params = new URLSearchParams();
    if (activeFilters.category_id) params.set('category_id', activeFilters.category_id);
    if (activeFilters.start_date) params.set('start_date', activeFilters.start_date);
    if (activeFilters.end_date) params.set('end_date', activeFilters.end_date);
    const { data } = await api.get(`/expenses?${params.toString()}`);
    setExpenses(data);
  };

  useEffect(() => {
    Promise.all([loadCategories(), loadExpenses()]).catch(() => setError('Failed to load expenses'));
  }, []);

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const { data } = await api.post('/categories', { name: newCategoryName.trim() });
      setNewCategoryName('');
      await loadCategories();
      setForm((prev) => ({ ...prev, category_id: data.id }));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add category');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/expenses/${editingId}`, { ...form, amount: Number(form.amount) });
      } else {
        await api.post('/expenses', { ...form, amount: Number(form.amount) });
      }
      setEditingId(null);
      setForm({ title: '', amount: '', category_id: categories[0]?.id || '', expense_date: todayStr() });
      await loadExpenses();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save expense');
    }
  };

  const handleEdit = (exp) => {
    setEditingId(exp.id);
    setForm({
      title: exp.title,
      amount: exp.amount,
      category_id: exp.category_id,
      expense_date: exp.expense_date
    });
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await api.delete(`/expenses/${deleteId}`);
    setDeleteId(null);
    await loadExpenses();
  };

  return (
    <>
      <div className="container pb-5">
        <h3 className="mb-3">Daily Expenses</h3>
        {error && <div className="alert alert-danger">{error}</div>}

        <div className="card mb-4">
          <div className="card-body">
            <h5 className="card-title">{editingId ? 'Edit Expense' : 'Log Expense'}</h5>
            <form onSubmit={handleSubmit} className="row g-3 align-items-end">
              <div className="col-md-3">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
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
              <div className="col-md-3">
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
              <div className="col-md-2">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-control"
                  required
                  value={form.expense_date}
                  onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
                />
              </div>
              <div className="col-md-2 d-flex gap-2">
                <button type="submit" className="btn btn-primary w-100">
                  {editingId ? 'Update' : 'Add'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setEditingId(null);
                      setForm({ title: '', amount: '', category_id: categories[0]?.id || '', expense_date: todayStr() });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="row g-2 mt-3">
              <div className="col-md-4">
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="New custom category..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                  />
                  <button type="button" className="btn btn-outline-secondary" onClick={handleAddCategory}>
                    + Add Category
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card mb-3">
          <div className="card-body py-2">
            <div className="row g-2 align-items-center">
              <div className="col-md-3">
                <select
                  className="form-select form-select-sm"
                  value={filters.category_id}
                  onChange={(e) => {
                    const next = { ...filters, category_id: e.target.value };
                    setFilters(next);
                    loadExpenses(next);
                  }}
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-3">
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={filters.start_date}
                  onChange={(e) => {
                    const next = { ...filters, start_date: e.target.value };
                    setFilters(next);
                    loadExpenses(next);
                  }}
                />
              </div>
              <div className="col-md-3">
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={filters.end_date}
                  onChange={(e) => {
                    const next = { ...filters, end_date: e.target.value };
                    setFilters(next);
                    loadExpenses(next);
                  }}
                />
              </div>
              <div className="col-md-3">
                <button
                  className="btn btn-sm btn-outline-dark w-100"
                  onClick={() => {
                    const reset = { category_id: '', start_date: '', end_date: '' };
                    setFilters(reset);
                    loadExpenses(reset);
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <ExpenseItem
                    key={exp.id}
                    expense={exp}
                    onEdit={handleEdit}
                    onDelete={(id) => setDeleteId(id)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ConfirmModal
          show={Boolean(deleteId)}
          title="Delete Expense"
          message="Are you sure you want to delete this expense?"
          onConfirm={confirmDelete}
          onCancel={() => setDeleteId(null)}
        />
      </div>
    </>
  );
}