import express from 'express';
import { registerUser, loginUser, refreshAccessToken, logoutUser } from '../../controllers/v1/authController.js';
import { protect } from '../../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.post('/refresh', refreshAccessToken); 
router.get('/profile', protect, (req, res) => res.json(req.user)); 

export default router;