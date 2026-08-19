import React, { useEffect, useState } from 'react';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4242';

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({}); // {id: qty}

  useEffect(() => {
    fetch(API_BASE + '/api/products')
      .then(r => r.json())
      .then(setProducts);
  }, []);

  function addToCart(id) {
    setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  }

  function removeFromCart(id) {
    setCart(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }

  function checkout() {
    const items = Object.entries(cart).map(([id, qty]) => ({ id, quantity: qty }));
    if (items.length === 0) return alert('Cart is empty');
    fetch(API_BASE + '/api/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items })
    })
      .then(r => r.json())
      .then(data => {
        if (data.url) window.location = data.url;
        else alert('Checkout error');
      })
      .catch(e => {
        console.error(e);
        alert('Checkout failed');
      });
  }

  const cartItems = Object.entries(cart).map(([id, qty]) => {
    const p = products.find(x => x.id === id);
    return { ...p, quantity: qty };
  }).filter(Boolean);

  return (
    <div className="container">
      <h1>Shoes Store</h1>
      <div className="layout">
        <div className="products">
          {products.map(p => (
            <div key={p.id} className="card">
              <img src={p.image} alt={p.name} />
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <div className="row">
                <strong>${(p.price_cents / 100).toFixed(2)}</strong>
                <button onClick={() => addToCart(p.id)}>Add</button>
              </div>
            </div>
          ))}
        </div>
        <div className="cart">
          <h2>Cart</h2>
          {cartItems.length === 0 && <p>No items</p>}
          {cartItems.map(ci => (
            <div key={ci.id} className="cart-item">
              <div>
                <strong>{ci.name}</strong>
                <div>Qty: {ci.quantity}</div>
              </div>
              <div>
                <div>${((ci.price_cents * ci.quantity) / 100).toFixed(2)}</div>
                <button onClick={() => removeFromCart(ci.id)}>Remove</button>
              </div>
            </div>
          ))}
          <button className="checkout" onClick={checkout}>Checkout with Card</button>
        </div>
      </div>
    </div>
  );
}

export default App;
