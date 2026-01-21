import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
    // Check if the "token" cookie exists
    const isAuthenticated = document.cookie.split('; ').some((row) => row.startsWith('token='));

    // If authenticated, render the child routes (Outlet)
    // If not, redirect to the login page
    return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedRoute;
