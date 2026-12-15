
const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

let tasks = [
  { id: 1, title: 'Setup Git Repository', completed: true },
  { id: 2, title: 'Build Express REST API', completed: false }
];

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', student_id: '6840207036' });
});

app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const newTask = {
    id: tasks.length > 0 ? tasks[tasks.length - 1].id + 1 : 1,
    title,
    completed: false
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});
// DELETE task by ID
app.delete('/api/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = tasks.findIndex(t => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const deleted = tasks.splice(index, 1);
  res.json({ message: 'Deleted successfully', task: deleted[0] });
});
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
