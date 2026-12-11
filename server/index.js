const express = require('express');
const cors = require('cors');
require('dotenv').config();

require('./db');

const authRoutes = require('./routes/auth');
const categoriesRoutes = require('./routes/categories');
const budgetRoutes = require('./routes/budget');
const subscriptionsRoutes = require('./routes/subscriptions');
const expensesRoutes = require('./routes/expenses');
const summaryRoutes = require('./routes/summary');


const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());


app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'SubBudget REST API server is running.'
  });
});


app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/subscriptions', subscriptionsRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/summary', summaryRoutes);


app.use((req, res) => {
  res.status(404).json({
    error: `Endpoint ${req.method} ${req.originalUrl} does not exist.`
  });
});

app.listen(PORT, () => {
  console.log(`🚀 SubBudget Backend Server listening on http://localhost:${PORT}`);
});