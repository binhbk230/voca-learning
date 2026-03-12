require('dotenv').config();

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Config endpoint - exposes env vars to frontend (local use only)
app.get('/api/config', (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
        return res.status(404).json({ error: 'GEMINI_API_KEY chưa được cấu hình trong file .env' });
    }
    res.json({ apiKey });
});

// Init SQLite database
const db = new sqlite3.Database(path.join(__dirname, 'history.db'), (err) => {
    if (err) {
        console.error('Lỗi mở database:', err.message);
    } else {
        console.log('Kết nối SQLite thành công');
        db.run(`CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            word TEXT NOT NULL UNIQUE,
            pronunciation TEXT,
            result TEXT,
            preview TEXT,
            timestamp TEXT NOT NULL
        )`);
    }
});

// GET all history
app.get('/api/history', (req, res) => {
    db.all('SELECT * FROM history ORDER BY timestamp DESC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST save/update a word
app.post('/api/history', (req, res) => {
    const { word, pronunciation, result, preview, timestamp } = req.body;
    if (!word || !timestamp) return res.status(400).json({ error: 'Thiếu thông tin' });

    db.run(
        `INSERT OR REPLACE INTO history (word, pronunciation, result, preview, timestamp)
         VALUES (?, ?, ?, ?, ?)`,
        [word, pronunciation || '', result || '', preview || '', timestamp],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
});

// DELETE a specific word
app.delete('/api/history/:word', (req, res) => {
    const word = decodeURIComponent(req.params.word);
    db.run('DELETE FROM history WHERE word = ?', [word], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// DELETE all history
app.delete('/api/history', (req, res) => {
    db.run('DELETE FROM history', [], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.listen(PORT, () => {
    console.log(`\n✅ Voca Learning đang chạy tại: http://localhost:${PORT}\n`);
});
