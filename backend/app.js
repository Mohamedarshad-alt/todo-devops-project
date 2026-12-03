
const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./database");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// Health check endpoint (Application + Database)
app.get("/health", (req, res) => {
    db.get("SELECT 1 AS database_status", [], (err, row) => {
        if (err || !row) {
            return res.status(503).json({
                status: "unhealthy",
                application: "Todo Application",
                database: "disconnected"
            });
        }

        res.status(200).json({
            status: "healthy",
            application: "Todo Application",
            database: "connected",
            timestamp: new Date().toISOString()
        });
    });
});

// GET - Fetch all todos
app.get("/api/todos", (req, res) => {
    db.all("SELECT * FROM todos", [], (err, rows) => {
        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        res.json(rows);
    });
});

// POST - Create a new todo
app.post("/api/todos", (req, res) => {
    const { title } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            error: "Todo title is required"
        });
    }

    db.run(
        "INSERT INTO todos (title, completed) VALUES (?, ?)",
        [title.trim(), 0],
        function (err) {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            res.status(201).json({
                id: this.lastID,
                title: title.trim(),
                completed: 0
            });
        }
    );
});

// PUT - Update a todo
app.put("/api/todos/:id", (req, res) => {
    const { title, completed } = req.body;
    const { id } = req.params;

    db.run(
        "UPDATE todos SET title = ?, completed = ? WHERE id = ?",
        [title, completed ? 1 : 0, id],
        function (err) {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: "Todo not found"
                });
            }

            res.json({
                message: "Todo updated successfully"
            });
        }
    );
});

// DELETE - Delete a todo
app.delete("/api/todos/:id", (req, res) => {
    const { id } = req.params;

    db.run(
        "DELETE FROM todos WHERE id = ?",
        [id],
        function (err) {
            if (err) {
                return res.status(500).json({
                    error: err.message
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: "Todo not found"
                });
            }

            res.json({
                message: "Todo deleted successfully"
            });
        }
    );
});

// Export Express application for testing
module.exports = app;
