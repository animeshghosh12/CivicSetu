import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import issueRouter from './routes/issueRoutes.js'; 
import authRoutes from './routes/authRoutes.js'; // 👈 THE FIX: Imported the new auth routes

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('🚀 Connected to MongoDB Atlas successfully!'))
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Link Routes
app.use('/api/issues', issueRouter); 
app.use('/api/auth', authRoutes); // 👈 Now this knows exactly what authRoutes is!

// Test Route
app.get('/', (req, res) => {
  res.send('CivicConnect Backend API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`📡 Server running on port ${PORT}`);
});