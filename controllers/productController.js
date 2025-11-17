const Product = require("../models/Product");
const { validationResult } = require('express-validator');

// Helper function to handle errors
const handleError = (res, status, message, error = null) => {
  console.error(error || message);
  return res.status(status).json({
    success: false,
    message,
    ...(error && { error: error.message })
  });
};

// CREATE
exports.createProduct = async (req, res) => {
  try {
    // Input validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { title, price, category, stock, description } = req.body;
    
    // Check if product already exists
    const existingProduct = await Product.findOne({ title });
    if (existingProduct) {
      return handleError(res, 400, 'Product with this title already exists');
    }

    const product = new Product({
      title,
      price: Number(price),
      category,
      stock: Number(stock) || 0,
      description: description || ''
    });

    await product.save();
    
    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product
    });
  } catch (error) {
    handleError(res, 500, 'Failed to create product', error);
  }
};

// READ ALL with filtering + pagination
exports.getProducts = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));

    let filter = {};

    if (category) filter.category = category;
    
    // Handle price range filtering
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    res.json({
      success: true,
      data: products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    handleError(res, 500, 'Failed to fetch products', error);
  }
};

// READ ONE
exports.getProductById = async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return handleError(res, 400, 'Invalid product ID format');
    }

    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return handleError(res, 404, 'Product not found');
    }
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    handleError(res, 500, 'Failed to fetch product', error);
  }
};

// UPDATE
exports.updateProduct = async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return handleError(res, 400, 'Invalid product ID format');
    }

    const updates = {};
    const { title, price, category, stock, description } = req.body;
    
    // Only include fields that are provided in the request
    if (title) updates.title = title;
    if (price) updates.price = Number(price);
    if (category) updates.category = category;
    if (stock !== undefined) updates.stock = Number(stock);
    if (description !== undefined) updates.description = description;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!product) {
      return handleError(res, 404, 'Product not found');
    }

    res.json({
      success: true,
      message: "Product updated successfully",
      data: product
    });
  } catch (error) {
    handleError(res, 500, 'Failed to update product', error);
  }
};

// DELETE
exports.deleteProduct = async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return handleError(res, 400, 'Invalid product ID format');
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return handleError(res, 404, 'Product not found');
    }
    
    res.json({
      success: true,
      message: "Product deleted successfully"
    });
  } catch (error) {
    handleError(res, 500, 'Failed to delete product', error);
  }
};