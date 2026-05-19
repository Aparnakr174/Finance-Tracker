const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Get all transactions
app.get('/api/transactions', (req, res) => {
    db.all('SELECT * FROM transactions ORDER BY id DESC', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            message: 'success',
            data: rows
        });
    });
});

// Add a transaction
app.post('/api/transactions', (req, res) => {
    const { text, amount, type } = req.body;
    if (!text || !amount || !type) {
        return res.status(400).json({ error: 'Please provide text, amount, and type' });
    }
    
    const date = new Date().toISOString();
    const sql = 'INSERT INTO transactions (text, amount, type, date) VALUES (?, ?, ?, ?)';
    
    db.run(sql, [text, amount, type, date], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            message: 'success',
            data: {
                id: this.lastID,
                text,
                amount,
                type,
                date
            }
        });
    });
});

// Delete a transaction
app.delete('/api/transactions/:id', (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM transactions WHERE id = ?', id, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'deleted', changes: this.changes });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
