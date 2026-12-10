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