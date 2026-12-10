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
        <div className="navbar-nav me-auto"></div>
}