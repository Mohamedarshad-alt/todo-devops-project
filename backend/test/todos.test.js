
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const path = require("node:path");
const os = require("node:os");
const fs = require("node:fs");
const { randomUUID } = require("node:crypto");

// Create an isolated database for testing
const testDbPath = path.join(
    os.tmpdir(),
    `todo-test-${randomUUID()}.db`
);

// Set this BEFORE importing the application
process.env.DB_PATH = testDbPath;

const app = require("../app");
const db = require("../database");

let todoId;

before(async () => {
    // Wait until the test database table is ready
    await new Promise((resolve, reject) => {
        db.get("SELECT 1", [], (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
});

test("Health check should return healthy status", async () => {
    const response = await request(app).get("/health");

    assert.equal(response.status, 200);
    assert.equal(response.body.status, "healthy");
    assert.equal(response.body.database, "connected");
});

test("GET /api/todos should return an array", async () => {
    const response = await request(app).get("/api/todos");

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(response.body));
});

test("POST /api/todos should create a todo", async () => {
    const response = await request(app)
        .post("/api/todos")
        .send({ title: "Test Todo" });

    assert.equal(response.status, 201);
    assert.equal(response.body.title, "Test Todo");
    assert.equal(response.body.completed, 0);

    todoId = response.body.id;
});

test("POST should reject an empty todo title", async () => {
    const response = await request(app)
        .post("/api/todos")
        .send({ title: "" });

    assert.equal(response.status, 400);
});

test("PUT /api/todos/:id should update a todo", async () => {
    const response = await request(app)
        .put(`/api/todos/${todoId}`)
        .send({
            title: "Updated Test Todo",
            completed: true
        });

    assert.equal(response.status, 200);
    assert.equal(
        response.body.message,
        "Todo updated successfully"
    );

    const updated = await request(app).get("/api/todos");

    const todo = updated.body.find(item => item.id === todoId);

    assert.equal(todo.title, "Updated Test Todo");
    assert.equal(todo.completed, 1);
});

test("DELETE /api/todos/:id should delete a todo", async () => {
    const response = await request(app)
        .delete(`/api/todos/${todoId}`);

    assert.equal(response.status, 200);

    const todos = await request(app).get("/api/todos");

    assert.equal(
        todos.body.some(item => item.id === todoId),
        false
    );
});

test("DELETE should return 404 for a nonexistent todo", async () => {
    const response = await request(app).delete("/api/todos/999999");

    assert.equal(response.status, 404);
});

after(async () => {
    // Close the database and remove the temporary test file
    await new Promise((resolve, reject) => {
        db.close(err => {
            if (err) reject(err);
            else resolve();
        });
    });

    fs.rmSync(testDbPath, { force: true });
});
