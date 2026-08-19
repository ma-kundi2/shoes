require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const Stripe = require('stripe');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 4242;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

app.use(cors({
  origin: CLIENT_URL
}));

// Load products (in production replace this with DB)
const products = JSON.parse(fs.readFileSync('./products.json'));

// GET /api/products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// POST /api/create-checkout-session
// Expects { items: [{ id, quantity }] }
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const items = req.body.items || [];
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'No items' });
    }

    // Map incoming items to Stripe line_items
    const line_items = items.map(it => {
      const product = products.find(p => p.id === it.id);
      if (!product) throw new Error('Invalid product ' + it.id);
      return {
        price_data: {
          currency: product.currency,
          product_data: {
            name: product.name,
            description: product.description,
            images: [product.image]
          },
          unit_amount: product.price_cents
        },
        quantity: it.quantity || 1
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${CLIENT_URL}/cart`
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Optional: health check
app.get('/', (req, res) => res.send('Shoes store server running'));

app.listen(PORT, () => console.log('Server listening on', PORT));
