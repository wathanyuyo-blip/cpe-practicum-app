
require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// สร้าง Connection Pool สำหรับเชื่อมต่อ MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  allowPublicKeyRetrieval: true
});

// สร้างตาราง tasks อัตโนมัติ
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      completed BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('Database initialized successfully');
}

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    student_id: process.env.STUDENT_ID
  });
});

// READ: ดึงรายการงานทั้งหมด
app.get('/api/tasks', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM tasks ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE: เพิ่มรายการงาน
app.post('/api/tasks', async (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO tasks (title) VALUES (?)',
      [title]
    );

    res.status(201).json({
      id: result.insertId,
      title,
      completed: 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE: สลับสถานะงาน
app.patch('/api/tasks/:id', async (req, res) => {
  try {
    const [result] = await pool.query(
      'UPDATE tasks SET completed = NOT completed WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE: ลบรายการงาน
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM tasks WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// เริ่มต้นฐานข้อมูลและเซิร์ฟเวอร์
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Database connection failed:', err.message);
});
