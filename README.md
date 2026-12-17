# SubBudget — Subscription & Personal Budget Management System

SubBudget is a full-stack web application designed to help users track recurring subscriptions, log daily expenses across custom categories, set monthly spending limits, and monitor real-time financial health through an interactive dashboard.

## Features

- **User Authentication & Data Isolation:** Secure JWT-based registration and login (`bcrypt` password hashing), ensuring each user's budgets, categories, subscriptions, and expenses are strictly isolated.
- **Interactive Financial Dashboard:**
  - Real-time KPI summary cards (Monthly Budget, Active Subscriptions Equivalent, Daily Expenses, Remaining Balance).
  - Visual budget threshold progress bar with automatic over-budget alerts.
  - Category spending breakdown rendered with Chart.js (`Doughnut` chart).
  - 7-day upcoming subscription renewal tracker.
- **Subscription Management:** Full CRUD operations for recurring subscriptions with automatic monthly cost normalization (`monthly` vs. `yearly / 12`) and status tracking (`active`, `paused`).
- **Daily Expenses & Custom Categories:** Log, edit, delete, and filter expenses by category or date range, plus support for creating custom spending categories.
- **Monthly Budget Control:** Configure and update monthly budget caps (`YYYY-MM`) with instant recalculation of remaining balance.

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios, Bootstrap 5, Chart.js (`react-chartjs-2`)
- **Backend:** Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), `bcrypt`
- **Database:** SQLite (`better-sqlite3` — `subbudget.db`)

## Project Structure

```text
SubBudget/
├── frontend/
│   ├── src/
│   │   ├── api/            # Axios client configured for port 5001
│   │   ├── components/     # Navbar, SummaryCard, BudgetProgressBar, ExpenseItem, ConfirmModal
│   │   ├── pages/          # LoginPage, RegisterPage, DashboardPage, SubscriptionsPage, ExpensesPage, BudgetPage
│   │   └── App.jsx         # Protected routes & application layout
│   └── package.json
├── server/
│   ├── middleware/         # JWT authentication middleware
│   ├── routes/             # auth, budget, categories, expenses, subscriptions, summary
│   ├── db.js               # SQLite schema initialization & database connection
│   ├── index.js            # Express server entry point (Port 5001)
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started (Local Setup)

### Prerequisites

- Node.js (v18 or higher)
- npm
- **Windows only (if `npm install` fails on `better-sqlite3`):** Visual Studio Build Tools with the **Desktop development with C++** workload:
  ```powershell
  winget install Microsoft.VisualStudio.2022.BuildTools --override "--quiet --wait --norestart --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
  ```

### 1. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server/` directory:

```env
PORT=5001
JWT_SECRET=your_super_secret_jwt_key
```

Start the backend server:

```bash
node index.js
```

The API server will run on `http://localhost:5001`.

### 2. Frontend Setup

Open a second terminal window:

```bash
cd frontend
npm install
npm run dev
```

The web application will be available at `http://localhost:5173`.

## API Endpoints Overview

| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a new user account | No |
| `POST` | `/api/auth/login` | Authenticate user and return JWT | No |
| `GET` | `/api/summary?month=YYYY-MM` | Fetch monthly financial summary, chart breakdown, and upcoming renewals | Yes |
| `GET` / `PUT` | `/api/budget` | Retrieve or set/update monthly budget limit | Yes |
| `GET` / `POST` | `/api/categories` | List user categories or create a custom category | Yes |
| `GET` / `POST` | `/api/expenses` | Filter/list expenses or log a new expense | Yes |
| `PUT` / `DELETE` | `/api/expenses/:id` | Update or delete an existing expense | Yes |
| `GET` / `POST` | `/api/subscriptions` | List subscriptions or create a new subscription | Yes |
| `PUT` / `DELETE` | `/api/subscriptions/:id` | Update status/details or remove a subscription | Yes |

## Authors

- **Khaldoun Dayeh** — Department of Computer Engineering, Biruni University
- **MOHAMED ABDELMONEM MOHAMED ABDELGAYOUM** — Department of Computer Engineering, Biruni University
