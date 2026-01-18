import User from '../../models/User.js';

// @desc    Get All Users
// @route   GET /api/v1/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password'); 
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update User Role
// @route   PUT /api/v1/admin/users/:id/role
export const updateUserRole = async (req, res) => { 
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' }); 
  }

  try {
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete User
// @route   DELETE /api/v1/admin/users/:id
export const deleteUser = async (req, res) => { 
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};