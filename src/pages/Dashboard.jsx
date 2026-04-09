import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaBoxes, FaCalendarAlt, FaPills, FaMoneyBillWave,
  FaExclamationTriangle, FaShoppingCart
} from 'react-icons/fa';
import Layout from '../components/Layout';
import api from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState({
    todaySales: 0,
    todayTransactions: 0,
    lowStock: 0,
    expiringSoon: 0,
    totalMedicines: 0,
    expiredMedicines: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    
    // Show skeleton for at least 4 seconds
    const timer = setTimeout(() => {
      fetchStats();
    }, 4000);
    
    return () => clearTimeout(timer);
  }, [navigate]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/dashboard/stats');
      console.log('Dashboard stats:', response.data);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Skeleton Loader Component
  const SkeletonCard = () => (
    <div className="bg-white rounded-xl shadow-md p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
        <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
      </div>
      <div className="h-4 bg-gray-200 rounded-lg w-24 mb-2"></div>
      <div className="h-8 bg-gray-200 rounded-lg w-32 mb-2"></div>
      <div className="h-3 bg-gray-200 rounded-lg w-20"></div>
    </div>
  );

  const SkeletonAlert = () => (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg animate-pulse">
      <div className="h-6 w-6 bg-gray-200 rounded-lg"></div>
      <div className="flex-1">
        <div className="h-4 bg-gray-200 rounded-lg w-32 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded-lg w-48"></div>
      </div>
    </div>
  );

  const SkeletonQuickAction = () => (
    <div className="p-4 bg-gray-50 rounded-lg text-center animate-pulse">
      <div className="h-8 w-8 bg-gray-200 rounded-lg mx-auto mb-2"></div>
      <div className="h-4 bg-gray-200 rounded-lg w-20 mx-auto"></div>
    </div>
  );

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto">
          {/* Header Skeleton */}
          <div className="mb-8">
            <div className="h-8 bg-gray-200 rounded-lg w-48 mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded-lg w-64 animate-pulse"></div>
          </div>

          {/* Stats Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>

          {/* Alerts Section Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-6 w-6 bg-gray-200 rounded-lg animate-pulse"></div>
                <div className="h-6 bg-gray-200 rounded-lg w-32 animate-pulse"></div>
              </div>
              <div className="space-y-3">
                {[...Array(3)].map((_, index) => (
                  <SkeletonAlert key={index} />
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-6 w-6 bg-gray-200 rounded-lg animate-pulse"></div>
                <div className="h-6 bg-gray-200 rounded-lg w-32 animate-pulse"></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[...Array(2)].map((_, index) => (
                  <SkeletonQuickAction key={index} />
                ))}
              </div>
            </div>
          </div>

          {/* Loading Text */}
          <div className="text-center mt-8">
            <p className="text-gray-500 text-sm animate-pulse">Loading dashboard data...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-black mb-2">Dashboard</h1>
          <p className="text-gray-600">Overview of your pharmacy operations</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <FaMoneyBillWave className="text-3xl text-black" />
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Today</span>
            </div>
            <h3 className="text-gray-600 text-sm">Today's Sales</h3>
            <p className="text-2xl font-bold text-black">
              {(stats.todaySales || 0).toLocaleString()} FRW
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {stats.todayTransactions || 0} transactions
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <FaBoxes className="text-3xl text-black" />
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">Alert</span>
            </div>
            <h3 className="text-gray-600 text-sm">Low Stock Items</h3>
            <p className="text-2xl font-bold text-black">{stats.lowStock || 0}</p>
            {(stats.lowStock || 0) > 0 && (
              <button 
                onClick={() => navigate('/medicines')}
                className="text-xs text-blue-600 mt-1 hover:underline"
              >
                View items →
              </button>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <FaCalendarAlt className="text-3xl text-black" />
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Expiring</span>
            </div>
            <h3 className="text-gray-600 text-sm">Expiring Soon (30 days)</h3>
            <p className="text-2xl font-bold text-black">{stats.expiringSoon || 0}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <FaPills className="text-3xl text-black" />
            </div>
            <h3 className="text-gray-600 text-sm">Total Medicines</h3>
            <p className="text-2xl font-bold text-black">{stats.totalMedicines || 0}</p>
            {(stats.expiredMedicines || 0) > 0 && (
              <p className="text-xs text-red-600 mt-1">
                {stats.expiredMedicines} expired
              </p>
            )}
          </div>
        </div>

        {/* Alerts Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <FaExclamationTriangle className="text-2xl text-yellow-600" />
              <h2 className="text-xl font-bold text-black">Stock Alerts</h2>
            </div>
            <div className="space-y-3">
              {(stats.lowStock || 0) > 0 && (
                <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                  <FaBoxes className="text-yellow-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-800">Low Stock Alert</p>
                    <p className="text-xs text-yellow-700">
                      {stats.lowStock} medicine(s) are below reorder level
                    </p>
                  </div>
                </div>
              )}
              {(stats.expiringSoon || 0) > 0 && (
                <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                  <FaCalendarAlt className="text-orange-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-orange-800">Expiring Soon</p>
                    <p className="text-xs text-orange-700">
                      {stats.expiringSoon} medicine(s) will expire within 30 days
                    </p>
                  </div>
                </div>
              )}
              {(stats.expiredMedicines || 0) > 0 && (
                <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                  <FaExclamationTriangle className="text-red-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-red-800">Expired Stock</p>
                    <p className="text-xs text-red-700">
                      {stats.expiredMedicines} medicine(s) have expired
                    </p>
                  </div>
                </div>
              )}
              {(stats.lowStock === 0 || stats.lowStock === undefined) && 
               (stats.expiringSoon === 0 || stats.expiringSoon === undefined) && 
               (stats.expiredMedicines === 0 || stats.expiredMedicines === undefined) && (
                <div className="text-center py-8">
                  <FaShoppingCart className="text-5xl text-green-500 mx-auto mb-3" />
                  <p className="text-gray-500">No active alerts</p>
                  <p className="text-xs text-gray-400 mt-1">All inventory looks good!</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <FaShoppingCart className="text-2xl text-black" />
              <h2 className="text-xl font-bold text-black">Quick Actions</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => navigate('/medicines/add')}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all text-center"
              >
                <FaPills className="text-2xl text-black mx-auto mb-2" />
                <p className="text-sm font-medium">Add Medicine</p>
              </button>
              <button
                onClick={() => navigate('/medicines')}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all text-center"
              >
                <FaBoxes className="text-2xl text-black mx-auto mb-2" />
                <p className="text-sm font-medium">View Inventory</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;