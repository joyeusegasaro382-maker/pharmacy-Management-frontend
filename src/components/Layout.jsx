import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FaPills, FaShoppingCart, FaBoxes, FaTruck, 
  FaChartLine, FaUsers, FaSignOutAlt, FaUser, 
  FaBars, FaTimes, FaHome, FaPlusCircle
} from 'react-icons/fa';

function Layout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const userData = JSON.parse(localStorage.getItem('user') || '{}');
  const userName = userData?.data?.name || userData?.name || 'User';
  const userRole = userData?.data?.role || userData?.role || 'cashier';

  // Check if mobile on resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    // Show skeleton for 4 seconds then hide automatically
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 4000);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
      clearTimeout(timer);
    };
  }, []);

  const menuItems = [
    { icon: FaHome, label: 'Dashboard', path: '/dashboard' },
    { icon: FaPills, label: 'Medicines', path: '/medicines' },
    { icon: FaPlusCircle, label: 'Add Medicine', path: '/medicines/add' },
    { icon: FaShoppingCart, label: 'POS', path: '/pos' },
    { icon: FaBoxes, label: 'Stock', path: '/stock' },
    { icon: FaTruck, label: 'Suppliers', path: '/suppliers' },
    { icon: FaChartLine, label: 'Reports', path: '/reports' },
    { icon: FaUsers, label: 'Users', path: '/users' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  // Skeleton Navbar Only
  const SkeletonNavbar = () => (
    <nav className="bg-white shadow-md flex-shrink-0 z-20">
      <div className="px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="w-24 h-6 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-32 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
            <div className="w-20 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
          </div>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* Show Skeleton Navbar while loading, otherwise show real navbar */}
      {isLoading ? <SkeletonNavbar /> : (
        <nav className="bg-white shadow-md flex-shrink-0 z-20">
          <div className="px-4">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-2">
                <FaPills className="text-2xl text-black" />
                <h1 className="text-xl font-bold text-black">PharmaPOS</h1>
              </div>

              {!isMobile && (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3 px-4 py-2 bg-gray-100 rounded-lg">
                    <FaUser className="text-gray-600" />
                    <div>
                      <p className="text-sm font-semibold text-black">{userName}</p>
                      <p className="text-xs text-gray-500 capitalize">{userRole}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200"
                  >
                    <FaSignOutAlt />
                    <span>Logout</span>
                  </button>
                </div>
              )}

              {isMobile && (
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
                </button>
              )}
            </div>
          </div>
        </nav>
      )}

      {/* Desktop Layout */}
      {!isMobile && (
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar - White */}
          <div className="w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
            <div className="flex-1 overflow-y-auto p-6">
              <nav className="space-y-2">
                {menuItems.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive(item.path) 
                        ? 'bg-black text-white' 
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className={isActive(item.path) ? 'text-white' : 'text-gray-500'} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      )}

      {/* Mobile Layout */}
      {isMobile && (
        <>
          {isMobileMenuOpen && (
            <div className="fixed inset-0 z-50">
              <div 
                className="absolute inset-0 bg-black bg-opacity-50"
                onClick={() => setIsMobileMenuOpen(false)}
              />
              <div className="absolute right-0 top-0 bottom-0 w-64 bg-white shadow-xl flex flex-col">
                <div className="flex-1 overflow-y-auto p-6">
                  <div className="mb-6 p-4 bg-gray-100 rounded-lg">
                    <div className="flex items-center gap-3 mb-2">
                      <FaUser className="text-gray-600" />
                      <div>
                        <p className="text-sm text-gray-600">Welcome,</p>
                        <p className="font-semibold text-black">{userName}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 capitalize mt-2">Role: {userRole}</p>
                  </div>
                  <nav className="space-y-2">
                    {menuItems.map((item, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          navigate(item.path);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                          isActive(item.path) 
                            ? 'bg-black text-white' 
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <item.icon className={isActive(item.path) ? 'text-white' : 'text-gray-500'} />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </nav>
                </div>
              </div>
            </div>
          )}
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </>
      )}
    </div>
  );
}

export default Layout;