const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let useMemoryStore = false;
let Task = null;
let tasks = [];

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  completed: { type: Boolean, default: false },
  dueDate: { type: String },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
}, { timestamps: true });

async function connectDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tasktracker', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    Task = mongoose.model('Task', taskSchema);
    console.log('MongoDB connected');
  } catch (error) {
    useMemoryStore = true;
    console.warn('MongoDB unavailable, using in-memory store:', error.message);
  }
}

connectDatabase();

async function getTasks() {
  if (useMemoryStore) {
    return tasks.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }
  return Task.find().sort({ createdAt: -1 });
}

app.get('/', (req, res) => {
  res.json({ message: 'Task Tracker API is running' });
});

app.get('/api/tasks', async (req, res) => {
  try {
    res.json(await getTasks());
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
});

app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description, dueDate, priority } = req.body;
    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (useMemoryStore) {
      const task = {
        _id: Date.now().toString(),
        title,
        description,
        dueDate,
        priority,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      tasks = [task, ...tasks];
      return res.status(201).json(task);
    }

    const task = new Task({ title, description, dueDate, priority });
    await task.save();
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create task' });
  }
});

app.put('/api/tasks/:id', async (req, res) => {
  try {
    if (useMemoryStore) {
      const index = tasks.findIndex((task) => task._id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ message: 'Task not found' });
      }
      tasks[index] = { ...tasks[index], ...req.body };
      return res.json(tasks[index]);
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update task' });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    if (useMemoryStore) {
      const originalLength = tasks.length;
      tasks = tasks.filter((task) => task._id !== req.params.id);
      if (tasks.length === originalLength) {
        return res.status(404).json({ message: 'Task not found' });
      }
      return res.json({ message: 'Task deleted' });
    }

    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete task' });
  }
});

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
