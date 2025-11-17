const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");

const app = express();

// Connect to MongoDB
connectDB();

// Middlewares
app.use(express.json());
const allowedOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(morgan("dev"));

// Custom Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// API Documentation Route
app.get("/", (req, res) => {
  res.redirect("/manual");
});

app.get("/manual", (req, res) => {
  res.send(`
    <h2>Product API Manual</h2>
    <ul>
      <li>GET /products - Get all products</li>
      <li>GET /products/:id - Get single product</li>
      <li>POST /products - Create new product</li>
      <li>PUT /products/:id - Update product</li>
      <li>DELETE /products/:id - Delete product</li>
    </ul>
    <p>Try the <a href="/products">/products</a> endpoint to see all products.</p>
  `);
});

// API Routes
app.use("/products", productRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Error Handler:", err.message);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start Server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
