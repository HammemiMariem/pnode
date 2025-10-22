// server.js
// Main entry point for the Express server and MongoDB connection.

// 1. Load environment variables from the config folder
// This must be done first to access process.env.MONGO_URI and process.env.PORT
require('dotenv').config({ path: './config/.env' });

const express = require('express');
const mongoose = require('mongoose');

// Import the User model from the models directory
const User = require('./models/User');

// --- Server and Configuration Setup ---

// Initialize Express application
const app = express();

// Access environment variables for port and URI
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// Middleware to parse incoming JSON payloads (req.body)
app.use(express.json());

// --- Database Connection ---

// Define the function to connect to MongoDB
const connectDB = async () => {
  try {
    // 5. Connect your database using the MONGO_URI from the environment variables
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB Connected successfully!');
  } catch (err) {
    // Log error and exit the process if connection fails
    console.error('MongoDB Connection Error:', err.message);
    process.exit(1);
  }
};

// Initiate the database connection
connectDB();

// =======================================================================
//                       10. CRUD API ROUTES
// =======================================================================

// @route   GET /users
// @desc    RETURN ALL USERS (Read all)
app.get('/users', async (req, res) => {
  try {
    // Mongoose method: find() fetches all documents from the User collection
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

// @route   POST /users
// @desc    ADD A NEW USER TO THE DATABASE (Create)
app.post('/users', async (req, res) => {
  const { name, email, age } = req.body;
  
  try {
    // Create a new User document instance
    const newUser = new User({ name, email, age });
    
    // Mongoose method: save() inserts the document into the database
    const savedUser = await newUser.save();
    
    res.status(201).json(savedUser); // 201 Created status
  } catch (error) {
    // Handle validation or duplicate key errors (e.g., duplicate email)
    res.status(400).json({ message: 'Error creating user. Check fields like email uniqueness.', error: error.message });
  }
});

// @route   PUT /users/:id
// @desc    EDIT A USER BY ID (Update)
app.put('/users/:id', async (req, res) => {
  const { id } = req.params; // Get the user ID from the URL parameter
  
  try {
    // Mongoose method: findByIdAndUpdate() finds and updates the document
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: req.body }, // Use $set to update fields with the request body data
      { new: true, runValidators: true } // 'new: true' returns the updated document; 'runValidators' ensures schema validation runs
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: 'Error updating user', error: error.message });
  }
});

// @route   DELETE /users/:id
// @desc    REMOVE A USER BY ID (Delete)
app.delete('/users/:id', async (req, res) => {
  const { id } = req.params; // Get the user ID from the URL parameter
  
  try {
    // Mongoose method: findByIdAndDelete() finds and removes the document
    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Return a success message and the deleted document
    res.status(200).json({ message: 'User successfully deleted', deletedUser });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

// --- Server Listener ---

// Start the Express server and listen on the defined port
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});