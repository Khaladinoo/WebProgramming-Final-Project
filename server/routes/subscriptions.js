const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * Enhances a raw database subscription row with:
 * 1. monthly_equivalent: Normalizes yearly plans (amount / 12) for monthly budget math.
 * 2. days_until_renewal: Exact integer day difference from today (local midnight).
 * 3. due_within_7_days: Boolean flag (true if active and renewing in 0 to 7 days).
 */
function enrichSubscription(sub) {

    const rawMonthly = sub.billing_cycle === 'yearly' ? sub.amount / 12 : sub.amount;
    const monthlyEquivalent = Number(rawMonthly.toFixed(2));

    const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = sub.next_renewal_date.split('-').map(Number);
  const renewalDate = new Date(year, month - 1, day);
  renewalDate.setHours(0, 0, 0, 0);

  const diffMs = renewalDate - today;
  const daysUntilRenewal = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const dueWithin7Days =
    sub.status === 'active' && daysUntilRenewal >= 0 && daysUntilRenewal <= 7;

  return {
    ...sub,
    monthly_equivalent: monthlyEquivalent,
    days_until_renewal: daysUntilRenewal,
    due_within_7_days: dueWithin7Days
  };
}
}