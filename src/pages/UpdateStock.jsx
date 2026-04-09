import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaArrowLeft, FaSave, FaPlus, FaMinus, FaBoxes, FaCalendarAlt, FaTag } from 'react-icons/fa';
import Layout from '../components/Layout';
import api from '../services/api';

function UpdateStock() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [medicine, setMedicine] = useState(null);
  const [newStock, setNewStock] = useState('');
  const [adjustment, setAdjustment] = useState('add');
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    fetchMedicine();
  }, [id]);

  const fetchMedicine = async () => {
    try {
      const response = await api.get(`/medicines/${id}`);
      setMedicine(response.data.data);
      setNewStock(response.data.data.currentStock);
    } catch (error) {
      console.error('Error fetching medicine:', error);
      alert('Failed to load medicine');
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalStock = medicine.currentStock;
      if (adjustment === 'add') {
        finalStock = medicine.currentStock + parseInt(newStock);
      } else {
        finalStock = medicine.currentStock - parseInt(newStock);
        if (finalStock < 0) finalStock = 0;
      }

      await api.put(`/medicines/${id}`, { currentStock: finalStock });
      alert('Stock updated successfully!');
      navigate('/medicines');
    } catch (error) {
      console.error('Error updating stock:', error);
      alert('Failed to update stock');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString('en-GB');

  if (loadingData) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto"></div>
        </div>
      </Layout>
    );
  }

  if (!medicine) return null;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate('/medicines')} className="flex items-center gap-2 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">
            <FaArrowLeft /> Back
          </button>
          <h1 className="text-3xl font-bold text-black">Update Stock</h1>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h2 className="text-xl font-bold text-black mb-2">{medicine.name}</h2>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2"><FaTag className="text-gray-500" /><span>{medicine.unitPrice.toLocaleString()} FRW</span></div>
              <div className="flex items-center gap-2"><FaBoxes className="text-gray-500" /><span>Current Stock: <strong>{medicine.currentStock}</strong></span></div>
              <div className="flex items-center gap-2"><FaCalendarAlt className="text-gray-500" /><span>Expires: {formatDate(medicine.expiryDate)}</span></div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-3">Adjustment Type</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 flex-1">
                  <input type="radio" name="adjustment" value="add" checked={adjustment === 'add'} onChange={(e) => setAdjustment(e.target.value)} className="w-4 h-4" />
                  <FaPlus className="text-green-600" /> <span>Add Stock (Incoming)</span>
                </label>
                <label className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 flex-1">
                  <input type="radio" name="adjustment" value="remove" checked={adjustment === 'remove'} onChange={(e) => setAdjustment(e.target.value)} className="w-4 h-4" />
                  <FaMinus className="text-red-600" /> <span>Remove Stock (Sold/Damaged)</span>
                </label>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">Quantity to {adjustment === 'add' ? 'Add' : 'Remove'} *</label>
              <input type="number" value={newStock} onChange={(e) => setNewStock(e.target.value)} min="1" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black text-lg" placeholder="Enter quantity" />
            </div>

            {adjustment === 'remove' && parseInt(newStock) > medicine.currentStock && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                Warning: You are removing more than available stock!
              </div>
            )}

            <div className="flex justify-end gap-4">
              <button type="button" onClick={() => navigate('/medicines')} className="px-6 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">Cancel</button>
              <button type="submit" disabled={loading} className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 flex items-center gap-2">
                <FaSave /> {loading ? 'Updating...' : 'Update Stock'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default UpdateStock;