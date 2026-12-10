import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Navbar() {
const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('subbudget_user') || 'null');

 const handleLogout = () => {
    localStorage.removeItem('subbudget_token');
    localStorage.removeItem('subbudget_user');
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/dashboard">SubBudget</Link>
        <div className="navbar-nav me-auto">
            <NavLink className="nav-link" to="/dashboard">Dashboard</NavLink>
          <NavLink className="nav-link" to="/subscriptions">Subscriptions</NavLink>
          <NavLink className="nav-link" to="/expenses">Expenses</NavLink>
          <NavLink className="nav-link" to="/budget">Budget</NavLink>
        </div>
        <div className="d-flex align-items-center gap-3 text-light">
          {user && <span className="small">{user.username}</span>}
          <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>Logout</button>
        </div>
         </div>
    </nav>
  );
}