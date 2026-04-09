import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FaPills, FaShoppingCart, FaBoxes, FaTruck, 
  FaChartLine, FaUsers, FaSignOutAlt, FaUser, 
  FaBars, FaTimes, FaHome, FaPlusCircle
} from 'react-icons/fa';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const userData = JSON.parse(localStorage.getItem('user') || '{}');
  const userName = userData?.data?.name || userData?.name || 'User';
  const userRole = userData?.data?.role || userData?.role || 'cashier';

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

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <>
      {/* Top Navbar */}
      <nav className="bg-white shadow-md flex-shrink-0">
        <div className="px-4">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <FaPills className="text-2xl text-black" />
              <h1 className="text-xl font-bold text-black">PharmaPOS</h1>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6">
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

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Desktop Layout with Sidebar */}
      <div className="hidden md:flex flex-1 overflow-hidden">
        {/* Sidebar - Desktop */}
        <div className="w-64 bg-black text-white flex flex-col flex-shrink-0">
          <div className="flex-1 overflow-y-auto p-6">
            <nav className="space-y-2">
              {menuItems.map((item, index) => (
                <button
                  key={index}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive(item.path)
                      ? 'bg-gray-800 text-white'
                      : 'hover:bg-gray-800'
                  }`}
                >
                  <item.icon className="text-gray-300" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
          
          {/* Logout at bottom of sidebar */}
          <div className="p-6 border-t border-gray-800">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 rounded-lg hover:bg-red-700 transition-all duration-200"
            >
              <FaSignOutAlt />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {/* Children will be rendered here */}
        </main>
      </div>

      {/* Mobile Sidebar */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div 
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-64 bg-black text-white shadow-xl flex flex-col">
            <div className="flex-1 overflow-y-auto p-6">
              <div className="mb-6 p-4 bg-gray-800 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <FaUser className="text-gray-300" />
                  <div>
                    <p className="text-sm text-gray-300">Welcome,</p>
                    <p className="font-semibold">{userName}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-400 capitalize mt-2">Role: {userRole}</p>
              </div>

              <nav className="space-y-2">
                {menuItems.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      navigate(item.path);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      isActive(item.path)
                        ? 'bg-gray-800 text-white'
                        : 'hover:bg-gray-800'
                    }`}
                  >
                    <item.icon className="text-gray-300" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
            
            <div className="p-6 border-t border-gray-800">
              <button
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 rounded-lg hover:bg-red-700 transition-all duration-200"
              >
                <FaSignOutAlt />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile: Content area outside sidebar */}
      <div className="md:hidden flex-1 overflow-y-auto p-6 bg-gray-50">
        {/* Children will be rendered here via Layout */}
      </div>
    </>
  );
}

export default Navbar;