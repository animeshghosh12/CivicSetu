import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'civicsetu_super_secret_key_2026';

// 1. STANDARD REGISTRATION (With Hashing)
router.post('/register', async (req, res) => {
  try {
    const { fullName, identifier, password } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ email: identifier });
    if (existingUser) return res.status(400).json({ message: "User already exists." });

    // Hash the password securely
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      fullName,
      email: identifier,
      password: hashedPassword,
      authProvider: 'local'
    });

    await newUser.save();
    res.status(201).json({ success: true, message: "User registered securely." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 2. STANDARD LOGIN (Compare Hash)
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    
    const user = await User.findOne({ email: identifier });
    if (!user) return res.status(404).json({ message: "User not found." });
    if (user.authProvider === 'google') return res.status(400).json({ message: "Please use Google Login." });

    // Compare input password with hashed database password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials." });

    // Generate token
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(200).json({ success: true, token, user: { fullName: user.fullName, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 3. GOOGLE LOGIN
router.post('/google', async (req, res) => {
  try {
    const { email, name } = req.body; // Sent from frontend after Google verifies

    let user = await User.findOne({ email });
    
    if (!user) {
      // If user doesn't exist, create them automatically
      user = new User({
        fullName: name,
        email: email,
        authProvider: 'google'
      });
      await user.save();
    }

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.status(200).json({ success: true, token, user: { fullName: user.fullName, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: "Google Auth Failed", error: error.message });
  }
});

// 4. USER DIRECTORY (Fetch Total Users & Emails)
router.get('/all-users', async (req, res) => {
  try {
    // Count total documents in the User collection
    const totalUsers = await User.countDocuments();

    // Fetch specific user data (email, name, login method, and registration date)
    const usersList = await User.find({}, 'email fullName authProvider createdAt');

    res.status(200).json({ 
      success: true, 
      total: totalUsers, 
      data: usersList 
    });
  } catch (error) {
    res.status(500).json({ message: "Server error fetching user directory.", error: error.message });
  }
});

export default router;