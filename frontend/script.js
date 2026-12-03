
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");

const API = "/api/todos";

// READ TODOS
async function loadTodos() {
    const response = await fetch(API);
    const todos = await response.json();

    todoList.replaceChildren();

    todos.forEach(todo => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(todo.completed);

        const span = document.createElement("span");
        span.textContent = todo.title;

        if (todo.completed) {
            span.classList.add("completed");
        }

        // UPDATE COMPLETION
        checkbox.addEventListener("change", async () => {
            await fetch(`${API}/${todo.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: todo.title,
                    completed: checkbox.checked
                })
            });

            loadTodos();
        });

        // EDIT TODO
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit";

        editButton.addEventListener("click", async () => {
            const newTitle = prompt("Edit your todo:", todo.title);

            if (newTitle && newTitle.trim()) {
                await fetch(`${API}/${todo.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        title: newTitle.trim(),
                        completed: todo.completed
                    })
                });

                loadTodos();
            }
        });

        // DELETE TODO
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete";

        deleteButton.addEventListener("click", async () => {
            await fetch(`${API}/${todo.id}`, {
                method: "DELETE"
            });

            loadTodos();
        });

        li.append(checkbox, span, editButton, deleteButton);
        todoList.appendChild(li);
    });
}

// CREATE TODO
todoForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = todoInput.value.trim();

    if (!title) return;

    await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
    });

    todoInput.value = "";
    loadTodos();
});

// LOAD TODOS WHEN PAGE OPENS
loadTodos();
