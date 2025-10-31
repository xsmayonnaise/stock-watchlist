const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
require('dotenv').config();
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');

const app = express();

// Security Middleware
app.use(helmet());
app.use(
  helmet.contentSecurityPolicy({
    useDefaults: true,
    directives: {
      "script-src": ["'self'"], // Only allow external JS files from own domain
    },
  })
);

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(cors());

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// Stock schema/model
const stockSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    minlength: 1,
    maxlength: 5,
    match: /^[A-Z]{1,5}$/,
  },
});
const Stock = mongoose.model('Stock', stockSchema);

// Add stock
app.post(
  '/api/stocks',
  body('name')
    .matches(/^[A-Z]{1,5}$/)
    .withMessage('Stock name must be 1–5 uppercase letters only'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    try {
      const stock = new Stock({ name: req.body.name });
      await stock.save();
      res.status(201).json(stock);
    } catch (err) {
      if (err.code === 11000)
        return res.status(409).json({ error: 'Stock already exists' });
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// View watchlist
app.get('/api/stocks', async (req, res) => {
  try {
    const stocks = await Stock.find().sort({ name: 1 });
    res.json(stocks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete stock
app.delete('/api/stocks/:id', async (req, res) => {
  console.log('DELETE route hit:', req.params.id);
  try {
    await Stock.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
