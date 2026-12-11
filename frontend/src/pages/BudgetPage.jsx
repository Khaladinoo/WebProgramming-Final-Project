import { useEffect, useState } from 'react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import SummaryCard from '../components/SummaryCard';

function currentMonthStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export default function BudgetPage() {
  const [month, setMonth] = useState(currentMonthStr());
  const [limit, setLimit] = useState('');
  const [summary, setSummary] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

    const loadBudgetAndSummary = async (targetMonth = month) => {
    const [bRes, sRes] = await Promise.all([
      api.get(`/budget?month=${targetMonth}`),
      api.get(`/summary?month=${targetMonth}`)
    ]);
    setLimit(bRes.data.monthly_limit || '');
    setSummary(sRes.data);
  };

   useEffect(() => {
    loadBudgetAndSummary(month).catch(() => setError('Failed to load budget'));
  }, [month]);

   const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
     await api.put(`/budget?month=${month}`, { monthly_limit: Number(limit) });
      setMessage('Monthly budget limit saved.');
      await loadBudgetAndSummary(month);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save budget');
    }
  };

    return (
    <>
      <Navbar />
      <div className="container pb-5">
        <h3 className="mb-3">Monthly Budget Configuration</h3>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}

        <div className="card mb-4">
          <div className="card-body">
            <form onSubmit={handleSave} className="row g-3 align-items-end">
              <div className="col-md-4">
                <label className="form-label">Month</label>
                <input
                  type="month"
                  className="form-control"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">Monthly Limit</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-control"
                  required
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <button type="submit" className="btn btn-primary w-100">Save Budget</button>
              </div>
            </form>
          </div>
        </div>

        {summary && (
          <div className="row g-3">
            <div className="col-md-4">
              <SummaryCard
                title="Active Subscriptions"
                value={`$${Number(summary.active_monthly_subscriptions || 0).toFixed(2)}`}
                variant="info"
              />
            </div>
            <div className="col-md-4">
              <SummaryCard
                title="Month Expenses"
                value={`$${Number(summary.currentMonthStr || 0).toFixed(2)}`}
                variant="warning"
              />
            </div>
            <div className="col-md-4">
              <SummaryCard
                title="Remaining Balance"
                value={`$${Number(summary.remaining_balance || 0).toFixed(2)}`}
                variant={summary.remaining_balance < 0 ? 'danger' : 'success'}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}