import Task from '../../models/Task.js';

// @desc    Create Task
// @route   POST /api/v1/tasks
export const createTask = async (req, res) => {
  const { title, description, status, priority, dueDate, assignee } = req.body; 
  try {
    const task = await Task.create({
      title, description, status, priority, dueDate, assignee,
      createdBy: req.user._id 
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get All Tasks (with filters)
// @route   GET /api/v1/tasks
export const getTasks = async (req, res) => {
  const { status, priority, search } = req.query; 
  let query = {};

  // Authorization: Users see own tasks, Admin sees all 
  if (req.user.role !== 'admin') {
    query = { $or: [{ createdBy: req.user._id }, { assignee: req.user._id }] };
  }

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (search) query.title = { $regex: search, $options: 'i' };

  try {
    const tasks = await Task.find(query).populate('createdBy', 'name').populate('assignee', 'name');
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Task
// @route   PUT /api/v1/tasks/:id
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const isCreator = task.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isAssignee = task.assignee && task.assignee.toString() === req.user._id.toString();

    // Logic: Creator/Admin updates all; Assignee updates status only 
    if (isCreator || isAdmin) {
      Object.assign(task, req.body);
    } else if (isAssignee) {
      if (Object.keys(req.body).some(key => key !== 'status')) {
        return res.status(403).json({ message: 'Assignees can only update status' });
      }
      task.status = req.body.status;
    } else {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    const updatedTask = await task.save();
    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete Task
// @route   DELETE /api/v1/tasks/:id
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Authorization: Creator or Admin only 
    if (task.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await task.deleteOne();
    res.status(200).json({ message: 'Task removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Task Statistics
// @route   GET /api/v1/tasks/stats 
export const getTaskStats = async (req, res) => {
  let matchStage = {};
  
  // Different stats for users vs admins 
  if (req.user.role !== 'admin') {
    matchStage = { createdBy: req.user._id };
  }

  const stats = await Task.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalTasks: { $sum: 1 },
        completed: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
        pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
        highPriority: { $sum: { $cond: [{ $eq: ["$priority", "high"] }, 1, 0] } }
      }
    }
  ]);
  
  res.status(200).json(stats[0] || { totalTasks: 0, completed: 0, pending: 0, highPriority: 0 }); 
};