// models/User.js

const mongoose = require('mongoose');

// 8. In User.js you must define a mongoose Schema and export the model
const userSchema = new mongoose.Schema({
  // Name field: required string
  name: {
    type: String,
    required: true,
  },
  // Email field: required, unique string
  email: {
    type: String,
    required: true,
    unique: true, // Ensures no two users can have the same email
  },
  // Age field: optional number
  age: {
    type: Number,
  },
  // Timestamp for creation
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Export the Mongoose Model, which will be used in server.js
module.exports = mongoose.model('User', userSchema);