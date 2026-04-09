import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  FaArrowLeft, FaTimes, FaSave, FaUpload, FaCalendarAlt, 
  FaInfoCircle, FaTrash, FaBoxes, FaTag, FaPills
} from 'react-icons/fa';
import Layout from '../components/Layout';
import api from '../services/api';

function EditMedicine() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedCategoryInfo, setSelectedCategoryInfo] = useState(null);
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
    fetchCategories();
    fetchMedicine();
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchMedicine = async () => {
    try {
      const response = await api.get(`/medicines/${id}`);
      const medicine = response.data.data;
      setFormData({
        name: medicine.name,
        category: medicine.category._id,
        dosageForm: medicine.dosageForm,
        unitPrice: medicine.unitPrice,
        currentStock: medicine.currentStock,
        expiryDate: medicine.expiryDate.split('T')[0],
        image: null
      });
      if (medicine.imageUrl) {
        setImagePreview(`http://localhost:5000${medicine.imageUrl}`);
      }
      const selectedCat = categories.find(cat => cat._id === medicine.category._id);
      setSelectedCategoryInfo(selectedCat);
    } catch (error) {
      console.error('Error fetching medicine:', error);
      alert('Failed to load medicine data');
    } finally {
      setLoadingData(false);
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
    if (file && file.size <= 5 * 1024 * 1024) {
      setFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    } else if (file) {
      alert('File is too large! Maximum size is 5MB.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('category', formData.category);
      submitData.append('dosageForm', formData.dosageForm);
      submitData.append('unitPrice', formData.unitPrice);
      submitData.append('currentStock', formData.currentStock);
      submitData.append('expiryDate', formData.expiryDate);
      submitData.append('strength', 'N/A');
      submitData.append('genericName', '');
      submitData.append('description', '');
      
      if (formData.image) {
        submitData.append('image', formData.image);
      }

      const response = await api.put(`/medicines/${id}`, submitData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        alert('Medicine updated successfully!');
        navigate('/medicines');
      }
    } catch (error) {
      console.error('Error updating medicine:', error);
      alert(error.response?.data?.message || 'Failed to update medicine');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate('/medicines')} className="flex items-center gap-2 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">
            <FaArrowLeft /> Back
          </button>
          <h1 className="text-3xl font-bold text-black">Edit Medicine</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Medicine Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black" required />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Category *</label>
                <select name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black" required>
                  <option value="">Select Category</option>
                  {categories.map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                </select>
                {selectedCategoryInfo && (
                  <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <FaInfoCircle className="text-blue-500 mt-0.5" />
                      <div>
                        <p className="text-sm text-blue-800 font-medium">Category Information:</p>
                        <p className="text-sm text-blue-700">{selectedCategoryInfo.description}</p>
                        {selectedCategoryInfo.examples && (
                          <p className="text-xs text-blue-600 mt-2"><span className="font-semibold">Examples:</span> {selectedCategoryInfo.examples}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Dosage Form *</label>
                <select name="dosageForm" value={formData.dosageForm} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black">
                  <option value="Tablet">Tablet</option>
                  <option value="Capsule">Capsule</option>
                  <option value="Syrup">Syrup</option>
                  <option value="Injection">Injection</option>
                  <option value="Cream">Cream</option>
                  <option value="Drops">Drops</option>
                  <option value="Inhaler">Inhaler</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Unit Price (FRW) *</label>
                <input type="number" name="unitPrice" value={formData.unitPrice} onChange={handleChange} step="100" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black" required />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Current Stock *</label>
                <input type="number" name="currentStock" value={formData.currentStock} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black" required />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Expiry Date *</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input type="date" name="expiryDate" value={formData.expiryDate} onChange={handleChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black" required />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-gray-700 font-medium mb-2">Medicine Image</label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                <FaUpload /> <span>Choose Image</span>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
              {imagePreview && (
                <div className="relative">
                  <img src={imagePreview} alt="Preview" className="w-20 h-20 object-cover rounded-lg" />
                  <button type="button" onClick={() => { setImagePreview(null); setFormData(prev => ({ ...prev, image: null })); }} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1">
                    <FaTimes size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-4">
            <button type="button" onClick={() => navigate('/medicines')} className="px-6 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">Cancel</button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 flex items-center gap-2">
              <FaSave /> {loading ? 'Saving...' : 'Update Medicine'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

export default EditMedicine;