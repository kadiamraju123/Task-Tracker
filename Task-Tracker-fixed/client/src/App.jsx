import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', priority: 'Medium' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const fetchTasks = async () => {
    try {
      const res = await axios.get(API_URL);
      setTasks(res.data);
    } catch (err) {
      setError('Unable to fetch tasks');
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, form);
      } else {
        await axios.post(API_URL, form);
      }
      resetForm();
      fetchTasks();
    } catch (err) {
      setError('Unable to save task');
    }
  };

  const resetForm = () => {
    setForm({ title: '', description: '', dueDate: '', priority: 'Medium' });
    setEditingId(null);
    setError('');
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchTasks();
    } catch (err) {
      setError('Unable to delete task');
    }
  };

  const toggleComplete = async (task) => {
    try {
      await axios.put(`${API_URL}/${task._id}`, { ...task, completed: !task.completed });
      fetchTasks();
    } catch (err) {
      setError('Unable to update task');
    }
  };

  const handleEdit = (task) => {
    setForm({
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate || '',
      priority: task.priority,
    });
    setEditingId(task._id);
    setError('');
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Task Tracker</h1>
            <p style={styles.subtitle}>Organize your work with a simple, responsive planner.</p>
          </div>
          <div style={styles.stats}>
            {completedCount}/{tasks.length} done
          </div>
        </div>

        <form onSubmit={handleSubmit} style={styles.card}>
          <h2 style={styles.cardTitle}>{editingId ? '✏️ Edit Task' : '➕ Create Task'}</h2>
          {error && <div style={styles.error}>{error}</div>}
          <input
            style={styles.input}
            placeholder="Task title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            style={{ ...styles.input, resize: 'vertical', minHeight: '80px' }}
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div style={styles.row}>
            <input
              style={styles.input}
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
            <select
              style={styles.input}
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
          <div style={styles.row}>
            <button style={styles.button} type="submit">
              {editingId ? 'Update Task' : 'Add Task'}
            </button>
            {editingId && (
              <button style={styles.cancelButton} type="button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div style={styles.card}>
          <div style={styles.toolbar}>
            <h2 style={styles.cardTitle}>Your Tasks</h2>
            <select style={{ ...styles.input, marginBottom: 0, width: 'auto' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All ({tasks.length})</option>
              <option value="pending">Pending ({tasks.length - completedCount})</option>
              <option value="completed">Completed ({completedCount})</option>
            </select>
          </div>

          {filteredTasks.length === 0 && (
            <p style={{ color: '#9ca3af', textAlign: 'center', padding: '20px 0' }}>
              No tasks found.
            </p>
          )}

          {filteredTasks.map((task) => (
            <div key={task._id} style={{ ...styles.taskCard, opacity: task.completed ? 0.7 : 1 }}>
              <div style={{ flex: 1 }}>
                <div style={styles.taskHeader}>
                  <strong style={{ textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? '#9ca3af' : '#111827' }}>
                    {task.title}
                  </strong>
                  <span style={{ ...styles.badge, ...priorityColor(task.priority) }}>{task.priority}</span>
                </div>
                {task.description && (
                  <p style={styles.description}>{task.description}</p>
                )}
                <small style={{ color: '#9ca3af' }}>
                  📅 {task.dueDate || 'No due date'} &nbsp;|&nbsp; {task.completed ? '✅ Completed' : '🕐 Pending'}
                </small>
              </div>
              <div style={styles.actions}>
                <button style={styles.secondaryButton} onClick={() => handleEdit(task)}>Edit</button>
                <button style={styles.secondaryButton} onClick={() => toggleComplete(task)}>
                  {task.completed ? 'Undo' : 'Done'}
                </button>
                <button style={styles.deleteButton} onClick={() => handleDelete(task._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function priorityColor(priority) {
  if (priority === 'High') return { background: '#fee2e2', color: '#b91c1c' };
  if (priority === 'Low') return { background: '#dcfce7', color: '#15803d' };
  return { background: '#dbeafe', color: '#1d4ed8' };
}

const styles = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a, #1d4ed8)', padding: '24px', fontFamily: 'Arial, sans-serif' },
  container: { maxWidth: '900px', margin: '0 auto', display: 'grid', gap: '20px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' },
  title: { margin: 0, fontSize: '2rem' },
  subtitle: { margin: '4px 0 0', opacity: 0.9 },
  stats: { background: 'rgba(255,255,255,0.2)', padding: '10px 16px', borderRadius: '999px', color: 'white', fontWeight: 'bold' },
  card: { background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 12px 40px rgba(0,0,0,0.15)' },
  cardTitle: { marginTop: 0 },
  input: { width: '100%', padding: '10px 12px', marginBottom: '12px', borderRadius: '10px', border: '1px solid #d1d5db', boxSizing: 'border-box', fontSize: '14px' },
  row: { display: 'flex', gap: '12px' },
  button: { background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  cancelButton: { background: '#e5e7eb', color: '#374151', border: 'none', padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  secondaryButton: { background: '#e5e7eb', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  deleteButton: { background: '#ef4444', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  error: { background: '#fee2e2', color: '#b91c1c', padding: '10px', borderRadius: '8px', marginBottom: '12px', fontSize: '14px' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  taskCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', border: '1px solid #e5e7eb', padding: '14px', borderRadius: '12px', marginTop: '10px' },
  taskHeader: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' },
  badge: { padding: '3px 8px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 'bold' },
  description: { margin: '0 0 6px', color: '#4b5563', fontSize: '14px' },
  actions: { display: 'flex', gap: '8px', flexWrap: 'wrap', flexShrink: 0 },
};

export default App;
