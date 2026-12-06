const express = require('express');
const cors = require('cors');
const connectToMongo = require('./db');

connectToMongo();

const app = express();
const port = process.env.PORT || 5000;

// Allow requests from your React frontend (Vite uses 5173, CRA uses 3000)
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] }));

// Parse incoming JSON request bodies
app.use(express.json());

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'iNotebook backend is running' });
});

// Available routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/notes', require('./routes/notes'));

app.listen(port, () => {
  console.log(`iNotebook backend listening on http://localhost:${port}`);
});