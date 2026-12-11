import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import api from '../api/client';
import Navbar from '../components/Navbar';
import SummaryCard from '../components/SummaryCard';
import BudgetProgressBar from '../components/BudgetProgressBar';

ChartJS.register(ArcElement, Tooltip, Legend);

function currentMonthStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export default function DashboardPage() {
  const [month, setMonth] = useState(currentMonthStr());
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/summary?month=${month}`)
      .then((res) => setSummary(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load summary'));
  }, [month]);

  const chartData = {
    labels: summary?.category_breakdown?.map((c) => c.category) || [],
    datasets: [
      {
        data: summary?.category_breakdown?.map((c) => c.total) || [],
        backgroundColor: ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#6f42c1', '#20c997']
      }
    ]
  };

  return (
    <>
      <Navbar />
      <div className="container pb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3>Financial Dashboard</h3>
          <input
            type="month"
            className="form-control w-auto"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {summary && (
          <>
            {!summary.has_budget && (
              <div className="alert alert-info d-flex justify-content-between align-items-center">
                <span>No monthly budget limit set for {month}.</span>
                <Link to="/budget" className="btn btn-sm btn-primary">Set Budget</Link>
              </div>
            )}

           <div className="row g-3 mb-4">
              <div className="col-md-3">
                <SummaryCard
                  title="Monthly Budget"
                  value={`$${Number(summary.monthly_limit || 0).toFixed(2)}`}
                  subtitle={summary.month_year || month}
                  variant="primary"
                />
              </div>
              <div className="col-md-3">
                <SummaryCard
                  title="Subscriptions Total"
                  value={`$${Number(summary.active_monthly_subscriptions || 0).toFixed(2)}`}
                  subtitle="Active monthly eq."
                  variant="info"
                />
              </div>
              <div className="col-md-3">
                <SummaryCard
                  title="Daily Expenses"
                  value={`$${Number(summary.current_month_expenses || 0).toFixed(2)}`}
                  subtitle="Selected month"
                  variant="warning"
                />
              </div>
              <div className="col-md-3">
                <SummaryCard
                  title="Remaining Balance"
                  value={`$${Number(summary.remaining_balance || 0).toFixed(2)}`}
                  subtitle={(summary.remaining_balance || 0) < 0 ? 'Over budget!' : 'Available'}
                  variant={(summary.remaining_balance || 0) < 0 ? 'danger' : 'success'}
                />
              </div>
            </div>

           <BudgetProgressBar
              limit={Number(summary.monthly_limit || 0)}
              spent={Number(summary.total_committed || 0)}
            />

            <div className="row g-4">
              <div className="col-md-6">
                <div className="card h-100">
                  <div className="card-body">
                    <h5 className="card-title mb-3">Spending by Category</h5>
                    {(summary.category_breakdown || []).length > 0 ? (
                      <div style={{ maxWidth: '320px', margin: '0 auto' }}>
                        <Doughnut data={chartData} />
                      </div>
                    ) : (
                      <p className="text-muted">No spending data recorded yet.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card h-100">
                  <div className="card-body">
                    <h5 className="card-title mb-3">Upcoming Renewals (Next 7 Days)</h5>
                    {(summary.upcoming_renewals || []).length > 0 ? (
                      <ul className="list-group">
                        {(summary.upcoming_renewals || []).map((item) => (
                          <li key={item.id} className="list-group-item d-flex justify-content-between align-items-center">
                            <div>
                              <strong>{item.name}</strong>
                              <div className="small text-muted">Renewal: {item.next_renewal_date}</div>
                            </div>
                            <span className="badge bg-primary">${Number(item.monthly_equivalent || 0).toFixed(2)}/mo</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted">No active subscriptions renewing in the next 7 days.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}