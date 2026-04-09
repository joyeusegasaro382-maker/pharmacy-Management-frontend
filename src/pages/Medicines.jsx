import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaPlus, FaEdit, FaTrash, FaSearch, FaImage, 
  FaCalendarAlt, FaEllipsisV, FaEye, FaBoxes, 
  FaTag, FaExclamationTriangle, FaTimes
} from 'react-icons/fa';
import Layout from '../components/Layout';
import api from '../services/api';

function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Show skeleton for at least 4 seconds
    const timer = setTimeout(() => {
      fetchMedicines();
    }, 4000);
    
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    // Close menu when clicking outside
    const handleClickOutside = () => setOpenMenuId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Focus input when search opens
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const fetchMedicines = async () => {
    try {
      const response = await api.get(`/medicines?search=${search}`);
      setMedicines(response.data.medicines || []);
    } catch (error) {
      console.error('Error fetching medicines:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      try {
        await api.delete(`/medicines/${id}`);
        fetchMedicines();
        setOpenMenuId(null);
      } catch (error) {
        console.error('Error deleting medicine:', error);
        alert('Failed to delete medicine');
      }
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-GB');
  };

  const isExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date();
  };

  const isLowStock = (stock) => {
    return stock <= 10;
  };

  const toggleMenu = (id, e) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === id ? null : id);
  };

  const openSearch = () => {
    setIsSearchOpen(true);
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearch('');
  };

  // Skeleton Loader Component
  const SkeletonCard = () => (
    <div className="bg-white rounded-xl shadow-md overflow-hidden animate-pulse">
      {/* Image Skeleton */}
      <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-300 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-shimmer"></div>
      </div>
      
      {/* Content Skeleton */}
      <div className="p-4">
        {/* Title Skeleton */}
        <div className="h-6 bg-gray-200 rounded-lg w-3/4 mb-2"></div>
        {/* Category Skeleton */}
        <div className="h-4 bg-gray-200 rounded-lg w-1/2 mb-3"></div>
        
        {/* Price and Stock Skeleton */}
        <div className="flex justify-between items-center mb-3">
          <div className="h-8 bg-gray-200 rounded-lg w-1/3"></div>
          <div className="h-5 bg-gray-200 rounded-lg w-1/4"></div>
        </div>
        
        {/* Expiry Skeleton */}
        <div className="h-4 bg-gray-200 rounded-lg w-2/3"></div>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        {/* Floating Action Button for Add Medicine */}
        <button
          onClick={() => navigate('/medicines/add')}
          className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-14 h-14 bg-black text-white rounded-full shadow-lg hover:bg-gray-800 transition-all hover:scale-110 group"
        >
          <FaPlus className="text-2xl" />
        </button>

        {/* Animated Search Bar */}
        <div className="mb-8">
          <div className={`flex justify-end transition-all duration-300 ${isSearchOpen ? 'w-full' : 'w-auto'}`}>
            {isSearchOpen ? (
              <div className="relative w-full animate-slideDown">
                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search medicines by name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent shadow-sm"
                  />
                  <button
                    onClick={closeSearch}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes className="text-xl" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={openSearch}
                className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm"
              >
                <FaSearch className="text-gray-500" />
                <span className="text-gray-600">Search</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Results Info */}
        {search && !loading && (
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Found {medicines.length} result(s) for "{search}"
            </p>
            <button
              onClick={() => setSearch('')}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Clear search
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading ? (
          <div>
            {/* Skeleton Search Result Info */}
            <div className="mb-4 flex items-center justify-between">
              <div className="h-5 bg-gray-200 rounded-lg w-48 animate-pulse"></div>
            </div>
            
            {/* Skeleton Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
            
            {/* Loading Text */}
            <div className="text-center mt-8">
              <p className="text-gray-500 text-sm animate-pulse">Loading medicines...</p>
            </div>
          </div>
        ) : medicines.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-md">
            <FaImage className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No medicines found</p>
            <p className="text-gray-400 text-sm mt-2">Click the + button to add your first medicine</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {medicines.map((medicine) => (
              <div 
                key={medicine._id} 
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 relative group"
              >
                {/* Three Dots Menu Button */}
                <div className="absolute top-3 right-3 z-10">
                  <button
                    onClick={(e) => toggleMenu(medicine._id, e)}
                    className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-all"
                  >
                    <FaEllipsisV className="text-gray-600" />
                  </button>
                  
                  {/* Dropdown Menu */}
                  {openMenuId === medicine._id && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 z-20 animate-fadeIn">
                      <button
                        onClick={() => {
                          navigate(`/medicines/edit/${medicine._id}`);
                          setOpenMenuId(null);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 rounded-t-lg transition-colors"
                      >
                        <FaEdit className="text-blue-600" />
                        <span>Edit Medicine</span>
                      </button>
                      <button
                        onClick={() => {
                          navigate(`/medicines/view/${medicine._id}`);
                          setOpenMenuId(null);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 transition-colors"
                      >
                        <FaEye className="text-green-600" />
                        <span>View Details</span>
                      </button>
                      <button
                        onClick={() => {
                          navigate(`/medicines/stock/${medicine._id}`);
                          setOpenMenuId(null);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2 transition-colors"
                      >
                        <FaBoxes className="text-purple-600" />
                        <span>Update Stock</span>
                      </button>
                      <hr className="my-1" />
                      <button
                        onClick={() => handleDelete(medicine._id)}
                        className="w-full px-4 py-2 text-left hover:bg-red-50 text-red-600 flex items-center gap-2 rounded-b-lg transition-colors"
                      >
                        <FaTrash />
                        <span>Delete Medicine</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Image */}
                <div className="h-48 bg-gradient-to-br from-gray-50 to-gray-100 relative">
                  {medicine.imageUrl ? (
                    <img
                      src={`http://localhost:5000${medicine.imageUrl}`}
                      alt={medicine.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full">
                      <FaImage className="text-5xl text-gray-300" />
                      <p className="text-xs text-gray-400 mt-2">No image</p>
                    </div>
                  )}
                  
                  {/* Status Badges */}
                  <div className="absolute top-3 left-3 flex gap-2">
                    {isExpired(medicine.expiryDate) && (
                      <span className="px-2 py-1 bg-red-600 text-white text-xs rounded-full flex items-center gap-1 animate-pulse">
                        <FaExclamationTriangle size={10} />
                        EXPIRED
                      </span>
                    )}
                    {isLowStock(medicine.currentStock) && !isExpired(medicine.expiryDate) && (
                      <span className="px-2 py-1 bg-yellow-500 text-white text-xs rounded-full">
                        LOW STOCK
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-black mb-1 line-clamp-1">
                        {medicine.name}
                      </h3>
                      <p className="text-gray-500 text-xs">
                        {medicine.category?.name || 'No category'} | {medicine.dosageForm}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-baseline gap-1">
                      <FaTag className="text-gray-500 text-sm" />
                      <span className="text-2xl font-bold text-black">
                        {medicine.unitPrice.toLocaleString()}
                      </span>
                      <span className="text-xs text-gray-500">FRW</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FaBoxes className="text-gray-400 text-sm" />
                      <span className={`font-semibold ${
                        isLowStock(medicine.currentStock) 
                          ? 'text-red-600' 
                          : 'text-green-600'
                      }`}>
                        Stock: {medicine.currentStock}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <FaCalendarAlt className="text-gray-400" />
                    <span className={`${isExpired(medicine.expiryDate) ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
                      Expires: {formatDate(medicine.expiryDate)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add custom CSS for animations */}
      <style jsx>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </Layout>
  );
}

export default Medicines;