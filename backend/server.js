const express = require("express");
const cors = require("cors");
const path = require("path");
const client = require("prom-client");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// PROMETHEUS METRICS CONFIGURATION
// ==========================================

const register = new client.Registry();

client.collectDefaultMetrics({
    register,
    prefix: "todo_"
});

// Total HTTP requests
const httpRequestsTotal = new client.Counter({
    name: "todo_http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code"],
    registers: [register]
});

// HTTP request duration
const httpRequestDuration = new client.Histogram({
    name: "todo_http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status_code"],
    buckets: [0.1, 0.3, 0.5, 1, 2, 5],
    registers: [register]
});

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());

// Track HTTP requests
app.use((req, res, next) => {
    if (req.path === "/metrics") {
        return next();
    }

    const start = process.hrtime.bigint();

    res.on("finish", () => {
        const duration =
            Number(process.hrtime.bigint() - start) / 1e9;

        const route = req.route
            ? req.baseUrl + req.route.path
            : "unmatched";

        const labels = {
            method: req.method,
            route,
            status_code: String(res.statusCode)
        };

        httpRequestsTotal.inc(labels);
        httpRequestDuration.observe(labels, duration);
    });

    next();
});

// Serve frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// ==========================================
// HEALTH CHECK
// ==========================================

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

// ==========================================
// PROMETHEUS METRICS ENDPOINT
// ==========================================

app.get("/metrics", async (req, res) => {
    try {
        res.set("Content-Type", register.contentType);
        res.end(await register.metrics());
    } catch (error) {
        res.status(500).end(error.message);
    }
});

// ==========================================
// TODO CRUD OPERATIONS
// ==========================================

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

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Todo application running on port ${PORT}`);
    console.log("Prometheus metrics available at /metrics");
});
