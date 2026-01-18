import User from '../../models/User.js';
import jwt from 'jsonwebtoken';

const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '15m' }); 
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' }); 
};

// @desc    Register new user
// @route   POST /api/v1/auth/register
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ name, email, password });
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Login & Get Token
// @route   POST /api/v1/auth/login
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Store refresh token in DB  (Implied by need to invalidate/track)
    user.refreshToken = refreshToken;
    await user.save();

    // Send Refresh Token in HTTP-only cookie
    res.cookie('jwt', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV !== 'development',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken, user: { id: user._id, name: user.name, role: user.role } }); 
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};

// @desc    Refresh Access Token
// @route   POST /api/v1/auth/refresh 
export const refreshAccessToken = async (req, res) => {
  const cookies = req.cookies;
  if (!cookies?.jwt) return res.status(401).json({ message: 'No refresh token' });

  const refreshToken = cookies.jwt;
  const user = await User.findOne({ refreshToken });

  if (!user) return res.status(403).json({ message: 'Invalid refresh token' });

  jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, (err, decoded) => {
    if (err || user._id.toString() !== decoded.userId) return res.status(403).json({ message: 'Token expired or invalid' });
    const accessToken = generateAccessToken(user._id);
    res.json({ accessToken });
  });
};

// @desc    Logout User
// @route   POST /api/v1/auth/logout 
// @desc    Logout User
// @route   POST /api/v1/auth/logout
export const logoutUser = async (req, res) => {
  const cookies = req.cookies;

  // MODIFIED: If no cookie exists, just say success anyway (Idempotent)
  if (!cookies?.jwt) {
    return res.status(200).json({ message: 'Logged out successfully' });
  }

  const user = await User.findOne({ refreshToken: cookies.jwt });
  if (user) {
    user.refreshToken = '';
    await user.save();
  }

  // Clear the cookie
  res.clearCookie('jwt', { 
    httpOnly: true, 
    secure: process.env.NODE_ENV !== 'development', 
    sameSite: 'strict' 
  });
  
  res.status(200).json({ message: 'Logged out successfully' });
};