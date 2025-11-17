const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  title: String,
  price: Number,
  category: String,
  stock: Number,
  description: String
});

module.exports = mongoose.model("Product", productSchema);
