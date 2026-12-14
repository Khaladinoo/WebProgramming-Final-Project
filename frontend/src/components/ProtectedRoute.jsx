import { Navigate, Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function ProtectedRoute() {
  const token = localStorage.getItem('subbudget_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}
