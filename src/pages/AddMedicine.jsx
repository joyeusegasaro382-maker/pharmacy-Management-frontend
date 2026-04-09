import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaTimes, FaSave, FaUpload, FaCalendarAlt, 
  FaInfoCircle, FaExclamationTriangle, FaCheckCircle,
  FaBoxes, FaPills
} from 'react-icons/fa';
import Layout from '../components/Layout';
import api from '../services/api';

function AddMedicine() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedCategoryInfo, setSelectedCategoryInfo] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    dosageForm: 'Tablet',
    unitPrice: '',
    currentStock: '',
    expiryDate: '',
    image: null
  });

  useEffect(() => {
    // Show skeleton for at least 4 seconds
    const timer = setTimeout(() => {
      fetchCategories();
    }, 4000);
    
    return () => clearTimeout(timer);
  }, []);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await api.get('/categories');
      if (response.data && response.data.data) {
        setCategories(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to load categories');
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'category') {
      const selectedCategory = categories.find(cat => cat._id === value);
      setSelectedCategoryInfo(selectedCategory);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File is too large! Maximum size is 5MB.');
        return;
      }
      setFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.category || !formData.unitPrice || !formData.currentStock || !formData.expiryDate) {
      alert('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'image' && formData[key]) {
          submitData.append(key, formData[key]);
        } else if (key !== 'image') {
          submitData.append(key, formData[key]);
        }
      });
      submitData.append('requiresPrescription', false);
      submitData.append('reorderLevel', 50);
      submitData.append('strength', 'N/A');
      submitData.append('genericName', '');
      submitData.append('description', '');

      const response = await api.post('/medicines', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/medicines');
        }, 1500);
      }
    } catch (error) {
      console.error('Error adding medicine:', error);
      setError(error.response?.data?.message || 'Failed to add medicine');
    } finally {
      setLoading(false);
    }
  };

  // Skeleton Loader Component
  const SkeletonForm = () => (
    <div className="animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column Skeleton */}
        <div className="space-y-5">
          <div>
            <div className="h-4 bg-gray-200 rounded-lg w-32 mb-2"></div>
            <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
          </div>
          <div>
            <div className="h-4 bg-gray-200 rounded-lg w-24 mb-2"></div>
            <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
          </div>
          <div>
            <div className="h-4 bg-gray-200 rounded-lg w-28 mb-2"></div>
            <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
          </div>
        </div>
        
        {/* Right Column Skeleton */}
        <div className="space-y-5">
          <div>
            <div className="h-4 bg-gray-200 rounded-lg w-36 mb-2"></div>
            <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
          </div>
          <div>
            <div className="h-4 bg-gray-200 rounded-lg w-28 mb-2"></div>
            <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
          </div>
          <div>
            <div className="h-4 bg-gray-200 rounded-lg w-24 mb-2"></div>
            <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
          </div>
        </div>
      </div>
      
      {/* Image Upload Skeleton */}
      <div className="mt-6">
        <div className="h-4 bg-gray-200 rounded-lg w-28 mb-2"></div>
        <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
      </div>
      
      {/* Buttons Skeleton */}
      <div className="mt-8 flex gap-3">
        <div className="flex-1 h-12 bg-gray-200 rounded-lg"></div>
        <div className="flex-1 h-12 bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Success Message Animation */}
        {success && (
          <div className="fixed top-20 right-4 z-50 animate-slideInRight">
            <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3">
              <FaCheckCircle className="text-xl" />
              <span>Medicine added successfully! Redirecting...</span>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && !loadingCategories && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 animate-shake">
            <FaExclamationTriangle className="text-red-500" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Form Container with Animation */}
        <div className="animate-fadeInUp">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Simple Header Bar - No Text */}
            <div className="h-2 bg-gradient-to-r from-gray-900 to-black"></div>

            <div className="p-6">
              {/* Show Skeleton while loading */}
              {loadingCategories ? (
                <>
                  <div className="mb-4 text-center">
                    <div className="inline-flex items-center gap-2 text-gray-500">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-500 border-t-transparent"></div>
                      <span className="text-sm">Loading form...</span>
                    </div>
                  </div>
                  <SkeletonForm />
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column */}
                    <div className="space-y-5">
                      {/* Medicine Name */}
                      <div className="group">
                        <label className="block text-gray-700 font-medium mb-2 text-sm">
                          Medicine Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <FaPills className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter medicine name"
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200 group-hover:border-gray-400"
                            required
                          />
                        </div>
                      </div>

                      {/* Category */}
                      <div className="group">
                        <label className="block text-gray-700 font-medium mb-2 text-sm">
                          Category <span className="text-red-500">*</span>
                        </label>
                        {categories.length === 0 ? (
                          <div className="w-full px-4 py-2.5 border border-red-300 rounded-lg bg-red-50 text-red-600 text-sm">
                            No categories found. Please add categories first.
                          </div>
                        ) : (
                          <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                            required
                          >
                            <option value="">Select Category</option>
                            {categories.map(cat => (
                              <option key={cat._id} value={cat._id}>{cat.name}</option>
                            ))}
                          </select>
                        )}
                        
                        {/* Category Description Box with Animation */}
                        {selectedCategoryInfo && (
                          <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-lg animate-fadeIn">
                            <div className="flex items-start gap-2">
                              <FaInfoCircle className="text-blue-500 mt-0.5" />
                              <div className="flex-1">
                                <p className="text-sm text-blue-800 font-medium mb-1">
                                  Category Information:
                                </p>
                                <p className="text-sm text-blue-700">
                                  {selectedCategoryInfo.description || 'No description available'}
                                </p>
                                {selectedCategoryInfo.examples && (
                                  <p className="text-xs text-blue-600 mt-2">
                                    <span className="font-semibold">Examples:</span> {selectedCategoryInfo.examples}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Dosage Form */}
                      <div className="group">
                        <label className="block text-gray-700 font-medium mb-2 text-sm">
                          Dosage Form <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="dosageForm"
                          value={formData.dosageForm}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                          required
                        >
                          <option value="Tablet">💊 Tablet</option>
                          <option value="Capsule">💊 Capsule</option>
                          <option value="Syrup">🧪 Syrup</option>
                          <option value="Injection">💉 Injection</option>
                          <option value="Cream">🧴 Cream</option>
                          <option value="Drops">💧 Drops</option>
                          <option value="Inhaler">😮‍💨 Inhaler</option>
                        </select>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-5">
                      {/* Unit Price */}
                      <div className="group">
                        <label className="block text-gray-700 font-medium mb-2 text-sm">
                          Unit Price (FRW) <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold text-sm">
                            FRW
                          </span>
                          <input
                            type="number"
                            name="unitPrice"
                            value={formData.unitPrice}
                            onChange={handleChange}
                            placeholder="0"
                            min="0"
                            step="100"
                            className="w-full pl-16 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                            required
                          />
                        </div>
                      </div>

                      {/* Current Stock */}
                      <div className="group">
                        <label className="block text-gray-700 font-medium mb-2 text-sm">
                          Current Stock <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <FaBoxes className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="number"
                            name="currentStock"
                            value={formData.currentStock}
                            onChange={handleChange}
                            placeholder="Enter quantity"
                            min="0"
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                            required
                          />
                        </div>
                      </div>

                      {/* Expiry Date */}
                      <div className="group">
                        <label className="block text-gray-700 font-medium mb-2 text-sm">
                          Expiry Date <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="date"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleChange}
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all duration-200"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Image Upload */}
                  <div className="mt-6">
                    <label className="block text-gray-700 font-medium mb-2 text-sm">
                      Medicine Image
                    </label>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-all duration-200">
                        <FaUpload className="text-gray-500" />
                        <span className="text-gray-600 text-sm">Choose Image</span>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                      </label>
                      {imagePreview && (
                        <div className="relative animate-scaleIn">
                          <img src={imagePreview} alt="Preview" className="w-16 h-16 object-cover rounded-lg border-2 border-gray-200" />
                          <button
                            type="button"
                            onClick={() => { setImagePreview(null); setFormData(prev => ({ ...prev, image: null })); }}
                            className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700 transition-all"
                          >
                            <FaTimes size={10} />
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Supported formats: JPG, PNG, GIF (Max 5MB)</p>
                  </div>

                  {/* Submit Button */}
                  <div className="mt-8 flex gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('/medicines')}
                      className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all duration-200 font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading || categories.length === 0}
                      className="flex-1 px-4 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 transition-all duration-200 flex items-center justify-center gap-2 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <FaSave /> Save Medicine
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Animation Styles */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(100px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
          20%, 40%, 60%, 80% { transform: translateX(2px); }
        }
        
        .animate-fadeInUp {
          animation: fadeInUp 0.5s ease-out;
        }
        
        .animate-slideInRight {
          animation: slideInRight 0.3s ease-out;
        }
        
        .animate-scaleIn {
          animation: scaleIn 0.2s ease-out;
        }
        
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </Layout>
  );
}

export default AddMedicine;