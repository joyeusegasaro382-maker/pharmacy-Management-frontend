import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  FaArrowLeft, FaEdit, FaTrash, FaBoxes, FaCalendarAlt, 
  FaTag, FaPills, FaImage, FaInfoCircle, FaDollarSign
} from 'react-icons/fa';
import Layout from '../components/Layout';
import api from '../services/api';

function ViewMedicine() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedicine();
  }, [id]);

  const fetchMedicine = async () => {
    try {
      const response = await api.get(`/medicines/${id}`);
      setMedicine(response.data.data);
    } catch (error) {
      console.error('Error fetching medicine:', error);
      alert('Failed to load medicine details');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      try {
        await api.delete(`/medicines/${id}`);
        navigate('/medicines');
      } catch (error) {
        console.error('Error deleting medicine:', error);
        alert('Failed to delete medicine');
      }
    }
  };

  const formatDate = (date) => new Date(date).toLocaleDateString('en-GB');
  const isExpired = (expiryDate) => new Date(expiryDate) < new Date();

  if (loading) {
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
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button onClick={() => navigate('/medicines')} className="flex items-center gap-2 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300">
            <FaArrowLeft /> Back
          </button>
          <div className="flex gap-3">
            <button onClick={() => navigate(`/medicines/edit/${id}`)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <FaEdit /> Edit
            </button>
            <button onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
              <FaTrash /> Delete
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="md:flex">
            <div className="md:w-1/2 h-96 bg-gray-100">
              {medicine.imageUrl ? (
                <img src={`http://localhost:5000${medicine.imageUrl}`} alt={medicine.name} className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <FaImage className="text-6xl text-gray-300" />
                  <p className="text-gray-400 mt-2">No image available</p>
                </div>
              )}
            </div>
            <div className="md:w-1/2 p-6">
              <h1 className="text-3xl font-bold text-black mb-2">{medicine.name}</h1>
              <p className="text-gray-500 mb-4">{medicine.category?.name} | {medicine.dosageForm}</p>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <FaDollarSign className="text-green-600" />
                  <div><p className="text-sm text-gray-500">Unit Price</p><p className="text-xl font-bold text-black">{medicine.unitPrice.toLocaleString()} FRW</p></div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <FaBoxes className="text-blue-600" />
                  <div><p className="text-sm text-gray-500">Current Stock</p><p className="text-xl font-bold text-black">{medicine.currentStock} units</p></div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <FaCalendarAlt className="text-red-600" />
                  <div><p className="text-sm text-gray-500">Expiry Date</p><p className={`text-xl font-bold ${isExpired(medicine.expiryDate) ? 'text-red-600' : 'text-black'}`}>{formatDate(medicine.expiryDate)} {isExpired(medicine.expiryDate) && '(EXPIRED)'}</p></div>
                </div>
              </div>

              {(medicine.description || medicine.genericName) && (
                <div className="border-t pt-4">
                  <h3 className="font-semibold text-black mb-2">Additional Information</h3>
                  {medicine.genericName && <p className="text-sm text-gray-600"><span className="font-medium">Generic Name:</span> {medicine.genericName}</p>}
                  {medicine.description && <p className="text-sm text-gray-600 mt-1">{medicine.description}</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default ViewMedicine;