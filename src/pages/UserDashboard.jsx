import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaSearch, FaShoppingCart, FaPills, FaSignOutAlt, 
  FaUser, FaTimes, FaBoxes, FaTag, FaCreditCard,
  FaMoneyBillWave, FaMobileAlt, FaCheckCircle, FaQuestionCircle
} from 'react-icons/fa';
import api from '../services/api';

function UserDashboard() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [processing, setProcessing] = useState(false);
  const [saleSuccess, setSaleSuccess] = useState(false);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  
  const userData = JSON.parse(localStorage.getItem('user') || '{}');
  const userName = userData?.data?.name || userData?.name || 'User';
  const userId = userData?.data?._id || userData?._id;

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchMedicines();
  }, [search]);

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

  const addToCart = (medicine) => {
    if (medicine.currentStock === 0) return;
    
    const existingItem = cart.find(item => item._id === medicine._id);
    if (existingItem) {
      if (existingItem.quantity + 1 > medicine.currentStock) {
        alert(`Only ${medicine.currentStock} items available in stock`);
        return;
      }
      setCart(cart.map(item => 
        item._id === medicine._id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...medicine, quantity: 1 }]);
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item._id !== id));
  };

  const updateQuantity = (id, quantity) => {
    const item = cart.find(i => i._id === id);
    if (quantity > item.currentStock) {
      alert(`Only ${item.currentStock} items available in stock`);
      return;
    }
    if (quantity <= 0) {
      removeFromCart(id);
    } else {
      setCart(cart.map(item => 
        item._id === id ? { ...item, quantity } : item
      ));
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Your cart is empty');
      return;
    }
    setShowConfirmModal(true);
  };

  const processPayment = async () => {
    const total = getTotalPrice();
    
    setProcessing(true);
    setShowConfirmModal(false);
    
    try {
      const items = cart.map(item => ({
        medicineId: item._id,
        quantity: item.quantity
      }));
      
      const response = await api.post('/sales', {
        items,
        totalAmount: total,
        amountPaid: total,
        change: 0,
        paymentMethod: paymentMethod,
        customerName: userName,
        customerPhone: ''
      });
      
      if (response.data.success) {
        setSaleSuccess(true);
        setCart([]);
        setShowCart(false);
        setPaymentMethod('cash');
        
        // Refresh medicines to update stock
        fetchMedicines();
        
        setTimeout(() => {
          setSaleSuccess(false);
        }, 3000);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert(error.response?.data?.message || 'Failed to process order');
    } finally {
      setProcessing(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const openSearch = () => setIsSearchOpen(true);
  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearch('');
  };

  const total = getTotalPrice();

  return (
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* Success Message */}
      {saleSuccess && (
        <div className="fixed top-20 right-4 z-50 animate-slideInRight">
          <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3">
            <FaCheckCircle className="text-xl" />
            <span>Payment successful! Order placed successfully!</span>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="bg-white shadow-md flex-shrink-0">
        <div className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FaPills className="text-2xl text-black" />
            <h1 className="text-xl font-bold text-black">PharmaStore</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-gray-600">
              <FaUser />
              <span className="hidden sm:inline">{userName}</span>
            </div>
            
            <div className="relative">
              {isSearchOpen ? (
                <div className="absolute right-0 top-0 animate-slideInLeft">
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search medicines..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-64 pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                    />
                    <button onClick={closeSearch} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      <FaTimes />
                    </button>
                  </div>
                </div>
              ) : (
                <button onClick={openSearch} className="p-2 rounded-lg hover:bg-gray-100 transition-all">
                  <FaSearch className="text-xl text-black" />
                </button>
              )}
            </div>

            <button onClick={() => setShowCart(!showCart)} className="relative p-2 rounded-lg hover:bg-gray-100">
              <FaShoppingCart className="text-xl text-black" />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>
            <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
              <FaSignOutAlt /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {search && !loading && (
            <div className="mb-4 flex items-center justify-between animate-fadeIn">
              <p className="text-sm text-gray-500">Found {medicines.length} result(s) for "{search}"</p>
              <button onClick={() => setSearch('')} className="text-xs text-gray-500 hover:text-gray-700">Clear search</button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <div key={i} className="bg-white rounded-xl shadow-md p-4 animate-pulse"><div className="h-40 bg-gray-200 rounded-lg mb-3"></div><div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div><div className="h-3 bg-gray-200 rounded w-1/2"></div></div>)}
            </div>
          ) : medicines.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl shadow-md">
              <FaPills className="text-6xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No medicines found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {medicines.map((medicine) => (
                <div key={medicine._id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-all">
                  <div className="h-40 bg-gray-100 relative">
                    {medicine.imageUrl ? (
                      <img src={`http://localhost:5000${medicine.imageUrl}`} alt={medicine.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex items-center justify-center h-full"><FaPills className="text-5xl text-gray-300" /></div>
                    )}
                    {medicine.currentStock <= 10 && medicine.currentStock > 0 && <span className="absolute top-2 right-2 px-2 py-1 bg-yellow-500 text-white text-xs rounded-full">Low Stock</span>}
                    {medicine.currentStock === 0 && <span className="absolute top-2 right-2 px-2 py-1 bg-red-600 text-white text-xs rounded-full">Out of Stock</span>}
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-black mb-1">{medicine.name}</h3>
                    <p className="text-gray-500 text-xs mb-2">{medicine.category?.name} | {medicine.dosageForm}</p>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xl font-bold text-black">{medicine.unitPrice.toLocaleString()} FRW</span>
                      <span className={`text-sm ${medicine.currentStock <= 10 ? 'text-red-600' : 'text-green-600'}`}>Stock: {medicine.currentStock}</span>
                    </div>
                    <button onClick={() => addToCart(medicine)} disabled={medicine.currentStock === 0} className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 flex items-center justify-center gap-2 disabled:bg-gray-400">
                      <FaShoppingCart /> Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart Sidebar */}
        {showCart && (
          <>
            <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setShowCart(false)}></div>
            <div className="w-96 bg-white shadow-xl p-6 overflow-y-auto fixed right-0 top-0 h-full z-50 animate-slideInRight">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-black">Your Cart ({cart.length} items)</h2>
                <button onClick={() => setShowCart(false)} className="text-gray-500 hover:text-gray-700"><FaTimes /></button>
              </div>
              {cart.length === 0 ? (
                <div className="text-center py-12"><FaShoppingCart className="text-5xl text-gray-300 mx-auto mb-4" /><p className="text-gray-500">Your cart is empty</p></div>
              ) : (
                <>
                  <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
                    {cart.map(item => (
                      <div key={item._id} className="flex gap-3 p-3 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-semibold text-black">{item.name}</h4>
                          <p className="text-sm text-gray-600">{item.unitPrice.toLocaleString()} FRW</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300">-</button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300">+</button>
                          <button onClick={() => removeFromCart(item._id)} className="text-red-600 ml-2">✕</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between mb-4">
                      <span className="font-bold text-lg">Total:</span>
                      <span className="font-bold text-xl text-black">{total.toLocaleString()} FRW</span>
                    </div>
                    
                    {/* Payment Method Selection */}
                    <div className="mb-4">
                      <label className="block text-gray-700 font-medium mb-2 text-sm">Payment Method</label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('cash')}
                          className={`p-2 rounded-lg border flex flex-col items-center gap-1 text-sm transition-all ${paymentMethod === 'cash' ? 'border-black bg-black text-white' : 'border-gray-300 hover:border-gray-400'}`}
                        >
                          <FaMoneyBillWave /> Cash
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('mobile_money')}
                          className={`p-2 rounded-lg border flex flex-col items-center gap-1 text-sm transition-all ${paymentMethod === 'mobile_money' ? 'border-black bg-black text-white' : 'border-gray-300 hover:border-gray-400'}`}
                        >
                          <FaMobileAlt /> Mobile Money
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('card')}
                          className={`p-2 rounded-lg border flex flex-col items-center gap-1 text-sm transition-all ${paymentMethod === 'card' ? 'border-black bg-black text-white' : 'border-gray-300 hover:border-gray-400'}`}
                        >
                          <FaCreditCard /> Card
                        </button>
                      </div>
                    </div>
                    
                    <button
                      onClick={handleCheckout}
                      className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-semibold transition-all"
                    >
                      Pay {total.toLocaleString()} FRW
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* Confirmation Popup */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fadeIn">
              <div className="p-6">
                <div className="text-center mb-4">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaCheckCircle className="text-4xl text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-black mb-2">Confirm Payment</h2>
                  <p className="text-gray-600">Please confirm your purchase</p>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Customer:</span>
                    <span className="font-semibold text-black">{userName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Amount:</span>
                    <span className="font-bold text-black">{total.toLocaleString()} FRW</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="font-semibold capitalize">{paymentMethod.replace('_', ' ')}</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Items:</span>
                      <span className="font-medium">{cart.length} item(s)</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowConfirmModal(false)}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={processPayment}
                    disabled={processing}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium flex items-center justify-center gap-2 transition-all"
                  >
                    {processing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <FaCheckCircle /> Confirm & Pay
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideInLeft { from { opacity: 0; transform: translateX(50px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes slideInRight { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slideInLeft { animation: slideInLeft 0.3s ease-out; }
        .animate-slideInRight { animation: slideInRight 0.3s ease-out; }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
      `}</style>
    </div>
  );
}

export default UserDashboard;