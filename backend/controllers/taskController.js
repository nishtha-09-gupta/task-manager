import mongoose from 'mongoose';
import Task from '../models/Task.js';

export const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const query = { user: req.user._id };

    if (status && status !== 'All') {
      query.status = status;
    }

    if (priority && priority !== 'All') {
      query.priority = priority;
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    let tasks;

    if (sortBy === 'priority') {
      tasks = await Task.aggregate([
        {
          $match: {
            ...query,
            user: new mongoose.Types.ObjectId(req.user._id),
          },
        },
        {
          $addFields: {
            priorityWeight: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'High'] }, then: 3 },
                  { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'Low'] }, then: 1 },
                ],
                default: 0,
              },
            },
          },
        },
        {
          $sort: {
            priorityWeight: sortOrder === 'desc' ? -1 : 1,
            createdAt: -1,
          },
        },
      ]);
    } else {
      const sortOptions = {};
      sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
      tasks = await Task.find(query).sort(sortOptions);
    }

    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    if (task.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to view this task');
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  const { title, description, status, priority, dueDate } = req.body;

  try {
    if (!title || !dueDate) {
      res.status(400);
      throw new Error('Title and due date are required');
    }

    const task = new Task({
      user: req.user._id,
      title,
      description,
      status,
      priority,
      dueDate,
    });

    const createdTask = await task.save();
    res.status(201).json(createdTask);
  } catch (error) {
    if (error.name === 'ValidationError') {
      res.status(400);
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.json({ message: messages.join(', ') });
    }
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  const { title, description, status, priority, dueDate } = req.body;

  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    if (task.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this task');
    }

    task.title = title !== undefined ? title : task.title;
    task.description = description !== undefined ? description : task.description;
    task.status = status !== undefined ? status : task.status;
    task.priority = priority !== undefined ? priority : task.priority;
    task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;

    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (error) {
    if (error.name === 'ValidationError') {
      res.status(400);
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.json({ message: messages.join(', ') });
    }
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    if (task.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this task');
    }

    await Task.deleteOne({ _id: req.params.id });
    res.json({ message: 'Task removed successfully' });
  } catch (error) {
    next(error);
  }
};

export const syncTasks = async (req, res, next) => {
  const { tasks } = req.body;

  try {
    if (!tasks || !Array.isArray(tasks)) {
      res.status(400);
      throw new Error('Invalid tasks data. Expected an array of tasks.');
    }

    if (tasks.length === 0) {
      return res.json([]);
    }

    const tasksToInsert = tasks.map((task) => {
      if (!task.title) {
        throw new Error('Each task must have a title');
      }
      return {
        user: req.user._id,
        title: task.title.trim().substring(0, 100),
        description: task.description ? task.description.trim().substring(0, 500) : '',
        status: ['Pending', 'In Progress', 'Completed'].includes(task.status) ? task.status : 'Pending',
        priority: ['Low', 'Medium', 'High'].includes(task.priority) ? task.priority : 'Medium',
        dueDate: task.dueDate ? new Date(task.dueDate) : new Date(),
      };
    });

    const createdTasks = await Task.insertMany(tasksToInsert);
    res.status(201).json(createdTasks);
  } catch (error) {
    next(error);
  }
};
