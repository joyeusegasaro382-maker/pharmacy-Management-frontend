import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UserDashboard from './pages/UserDashboard';
import Medicines from './pages/Medicines';
import AddMedicine from './pages/AddMedicine';
import EditMedicine from './pages/EditMedicine';
import ViewMedicine from './pages/ViewMedicine';
import UpdateStock from './pages/UpdateStock';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check authentication status when component mounts and when storage changes
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const role = userData?.data?.role || userData?.role;
      
      setIsAuthenticated(!!token);
      setUserRole(role);
      setLoading(false);
    };

    checkAuth();

    // Listen for storage events (when localStorage changes in another tab)
    window.addEventListener('storage', checkAuth);
    
    // Custom event for when login happens in the same tab
    window.addEventListener('authChange', checkAuth);

    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('authChange', checkAuth);
    };
  }, []);

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  console.log('App - isAuthenticated:', isAuthenticated);
  console.log('App - userRole:', userRole);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Pharmacist Routes */}
        <Route 
          path="/dashboard" 
          element={isAuthenticated && userRole === 'pharmacist' ? <Dashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/medicines" 
          element={isAuthenticated && userRole === 'pharmacist' ? <Medicines /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/medicines/add" 
          element={isAuthenticated && userRole === 'pharmacist' ? <AddMedicine /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/medicines/edit/:id" 
          element={isAuthenticated && userRole === 'pharmacist' ? <EditMedicine /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/medicines/view/:id" 
          element={isAuthenticated ? <ViewMedicine /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/medicines/stock/:id" 
          element={isAuthenticated && userRole === 'pharmacist' ? <UpdateStock /> : <Navigate to="/login" />} 
        />
        
        {/* User Routes */}
        <Route 
          path="/user-dashboard" 
          element={isAuthenticated && userRole === 'user' ? <UserDashboard /> : <Navigate to="/login" />} 
        />
        
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;