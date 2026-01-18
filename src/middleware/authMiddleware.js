import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect Routes (Authentication) 
export const protect = async (req, res, next) => {
  let token;
  
  // Extract JWT from Authorization header 
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      
      // Verify token signature and expiry 
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Decode and attach user to request, exclude password 
      req.user = await User.findById(decoded.userId).select('-password');
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, invalid token' }); 
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Admin Middleware (Authorization) 
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as admin' }); 
  }
};