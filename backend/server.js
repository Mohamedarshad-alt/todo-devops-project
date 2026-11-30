
const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./database");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// CREATE TODO
app.post("/api/todos", (req, res) => {
    const { title } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({ error: "Title is required" });
    }

    db.run(
        "INSERT INTO todos (title) VALUES (?)",
        [title.trim()],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                id: this.lastID,
                title: title.trim(),
                completed: 0
            });
        }
    );
});

// READ ALL TODOS
app.get("/api/todos", (req, res) => {
    db.all("SELECT * FROM todos ORDER BY id DESC", [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(rows);
    });
});

// UPDATE TODO
app.put("/api/todos/:id", (req, res) => {
    const { title, completed } = req.body;

    db.run(
        "UPDATE todos SET title = ?, completed = ? WHERE id = ?",
        [title, completed ? 1 : 0, req.params.id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ message: "Todo updated successfully" });
        }
    );
});

// DELETE TODO
app.delete("/api/todos/:id", (req, res) => {
    db.run(
        "DELETE FROM todos WHERE id = ?",
        [req.params.id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ message: "Todo deleted successfully" });
        }
    );
});

// START SERVER
app.listen(PORT, () => {
    console.log(`Todo application running on port ${PORT}`);
});
