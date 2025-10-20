import { useState, useEffect } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, Package } from 'lucide-react';

export default function GroceryStore() {
  const [products, setProducts] = useState([]);
  const [order, setOrder] = useState(null);
  const [view, setView] = useState('products');
  const [customerData, setCustomerData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    delivery_address: '',
    delivery_notes: ''
  });

  const API_URL = 'http://localhost:8000/api';

  useEffect(() => {
    fetchProducts();
    createOrGetOrder();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products/`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Errore:', error);
    }
  };

  const createOrGetOrder = async () => {
    const orderId = localStorage.getItem('orderId');
    
    if (orderId) {
      try {
        const response = await fetch(`${API_URL}/orders/${orderId}/`);
        const data = await response.json();
        setOrder(data);
        return;
      } catch (error) {
        console.error('Ordine non trovato, ne creo uno nuovo');
      }
    }
    
    try {
      const response = await fetch(`${API_URL}/orders/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: 'Cliente',
          customer_email: 'cliente@email.com',
          customer_phone: '',
          delivery_address: '',
          status: 'cart'
        }),
      });
      const data = await response.json();
      localStorage.setItem('orderId', data.id);
      setOrder(data);
    } catch (error) {
      console.error('Errore:', error);
    }
  };

  const addToCart = async (productId) => {
    if (!order) return;
    
    try {
      const response = await fetch(`${API_URL}/orders/${order.id}/add_item/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      });
      const data = await response.json();
      setOrder(data);
    } catch (error) {
      console.error('Errore:', error);
    }
  };

  const updateQuantity = async (itemId, newQuantity) => {
    try {
      const response = await fetch(`${API_URL}/orders/${order.id}/update_quantity/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_id: itemId, quantity: newQuantity }),
      });
      const data = await response.json();
      setOrder(data);
    } catch (error) {
      console.error('Errore:', error);
    }
  };

  const removeItem = async (itemId) => {
    try {
      const response = await fetch(`${API_URL}/orders/${order.id}/remove_item/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_id: itemId }),
      });
      const data = await response.json();
      setOrder(data);
    } catch (error) {
      console.error('Errore:', error);
    }
  };

  const handleCheckout = async () => {
    try {
      const response = await fetch(`${API_URL}/orders/${order.id}/checkout/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerData),
      });
      const data = await response.json();
      alert('🎉 ' + data.message);
      localStorage.removeItem('orderId');
      setView('success');
    } catch (error) {
      console.error('Errore:', error);
      alert('Errore durante il pagamento');
    }
  };

  const cartItemCount = order?.items?.length || 0;

  if (view === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={40} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Ordine Confermato!</h2>
          <p className="text-gray-600 mb-6">
            Grazie per il tuo acquisto! Riceverai una email di conferma a breve.
            La spesa arriverà entro 2-3 giorni lavorativi.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            Nuovo Ordine
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100">
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-green-700">🛒 FreshMarket</h1>
          <div className="flex gap-4">
            <button
              onClick={() => setView('products')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                view === 'products' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Prodotti
            </button>
            <button
              onClick={() => setView('cart')}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                view === 'cart' ? 'bg-green-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <ShoppingCart size={20} />
              Carrello ({cartItemCount})
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {view === 'products' && (
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">I Nostri Prodotti</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-gray-800">{product.name}</h3>
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                        {product.category}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">{product.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-green-600">
                        €{parseFloat(product.price).toFixed(2)}
                        <span className="text-sm text-gray-500">/{product.unit}</span>
                      </span>
                      <button
                        onClick={() => addToCart(product.id)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                      >
                        <Plus size={16} />
                        Aggiungi
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'cart' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Il Tuo Carrello</h2>
            
            {(!order?.items || order.items.length === 0) ? (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <ShoppingCart size={64} className="mx-auto text-gray-300 mb-4" />
                <p className="text-xl text-gray-600">Il carrello è vuoto</p>
                <button
                  onClick={() => setView('products')}
                  className="mt-6 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Vai ai Prodotti
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg p-6">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 py-4 border-b last:border-b-0">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800">{item.product_name}</h3>
                        <p className="text-sm text-gray-600">€{parseFloat(item.price).toFixed(2)} cad.</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, parseFloat(item.quantity) - 1)}
                          className="bg-gray-200 p-2 rounded hover:bg-gray-300 transition-colors"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-12 text-center font-bold">{parseFloat(item.quantity)}</span>
                        <button
                          onClick={() => updateQuantity(item.id, parseFloat(item.quantity) + 1)}
                          className="bg-gray-200 p-2 rounded hover:bg-gray-300 transition-colors"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <div className="w-24 text-right font-bold text-green-600">
                        €{parseFloat(item.subtotal).toFixed(2)}
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-700 transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-4 text-2xl font-bold">
                    <span>Totale:</span>
                    <span className="text-green-600">€{parseFloat(order.total).toFixed(2)}</span>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold mb-4">Dati di Consegna</h3>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Nome e Cognome"
                      value={customerData.customer_name}
                      onChange={(e) => setCustomerData({...customerData, customer_name: e.target.value})}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={customerData.customer_email}
                      onChange={(e) => setCustomerData({...customerData, customer_email: e.target.value})}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <input
                      type="tel"
                      placeholder="Telefono"
                      value={customerData.customer_phone}
                      onChange={(e) => setCustomerData({...customerData, customer_phone: e.target.value})}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <textarea
                      placeholder="Indirizzo di consegna completo"
                      value={customerData.delivery_address}
                      onChange={(e) => setCustomerData({...customerData, delivery_address: e.target.value})}
                      rows={3}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <textarea
                      placeholder="Note per la consegna (opzionale)"
                      value={customerData.delivery_notes}
                      onChange={(e) => setCustomerData({...customerData, delivery_notes: e.target.value})}
                      rows={2}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={!customerData.customer_name || !customerData.customer_email || !customerData.customer_phone || !customerData.delivery_address}
                  className="w-full bg-green-600 text-white py-4 rounded-xl hover:bg-green-700 transition-colors font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <CreditCard size={24} />
                  Procedi al Pagamento - €{order ? parseFloat(order.total).toFixed(2) : '0.00'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
