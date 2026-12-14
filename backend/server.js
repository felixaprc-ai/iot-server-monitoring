
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Halaman utama
app.get("/", (req, res) => {
    res.json({
        message: "IoT Server Monitoring API",
        status: "Online"
    });
});

// GET: Menampilkan semua server
app.get("/api/servers", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM servers ORDER BY id DESC"
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST: Menambahkan server
app.post("/api/servers", async (req, res) => {
    try {
        const { name, description, status } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Nama server wajib diisi"
            });
        }

        const result = await pool.query(
            `INSERT INTO servers (name, description, status)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [
                name.trim(),
                description || "",
                status || "Running"
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT: Mengedit server
app.put("/api/servers/:id", async (req, res) => {
    try {
        const { name, description, status } = req.body;

        const result = await pool.query(
            `UPDATE servers
             SET name = $1,
                 description = $2,
                 status = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4
             RETURNING *`,
            [name, description || "", status, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Server tidak ditemukan"
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE: Menghapus server
app.delete("/api/servers/:id", async (req, res) => {
    try {
        const result = await pool.query(
            "DELETE FROM servers WHERE id = $1 RETURNING *",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Server tidak ditemukan"
            });
        }

        res.json({
            message: "Server berhasil dihapus"
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Menjalankan server
app.listen(PORT, () => {
    console.log(`Server berjalan pada port ${PORT}`);
});

