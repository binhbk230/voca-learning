require('dotenv').config();

const express = require('express');
const { neon } = require('@neondatabase/serverless');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Init Neon serverless client (connects over HTTPS, no port 5432 needed)
const sql = neon(process.env.DATABASE_URL);

// Create table if not exists
(async () => {
    try {
        await sql`
            CREATE TABLE IF NOT EXISTS history (
                id SERIAL PRIMARY KEY,
                word TEXT NOT NULL UNIQUE,
                pronunciation TEXT,
                result TEXT,
                preview TEXT,
                timestamp TEXT NOT NULL
            )
        `;
        console.log('Kết nối Neon PostgreSQL thành công');
    } catch (err) {
        console.error('Lỗi khởi tạo database:', err.message);
    }
})();

// Config endpoint
app.get('/api/config', (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_api_key_here') {
        return res.status(404).json({ error: 'GEMINI_API_KEY chưa được cấu hình trong file .env' });
    }
    res.json({ apiKey });
});

// GET all history
app.get('/api/history', async (req, res) => {
    try {
        const rows = await sql`SELECT * FROM history ORDER BY timestamp DESC`;
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST save/update a word
app.post('/api/history', async (req, res) => {
    const { word, pronunciation, result, preview, timestamp } = req.body;
    if (!word || !timestamp) return res.status(400).json({ error: 'Thiếu thông tin' });

    try {
        await sql`
            INSERT INTO history (word, pronunciation, result, preview, timestamp)
            VALUES (${word}, ${pronunciation || ''}, ${result || ''}, ${preview || ''}, ${timestamp})
            ON CONFLICT (word) DO UPDATE SET
                pronunciation = EXCLUDED.pronunciation,
                result = EXCLUDED.result,
                preview = EXCLUDED.preview,
                timestamp = EXCLUDED.timestamp
        `;
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE a specific word
app.delete('/api/history/:word', async (req, res) => {
    const word = decodeURIComponent(req.params.word);
    try {
        await sql`DELETE FROM history WHERE word = ${word}`;
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE all history
app.delete('/api/history', async (req, res) => {
    try {
        await sql`DELETE FROM history`;
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`\n✅ Voca Learning đang chạy tại: http://localhost:${PORT}\n`);
});
