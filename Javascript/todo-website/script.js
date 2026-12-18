
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const taskCount = document.getElementById("task-count");
const clearCompletedBtn = document.getElementById("clear-completed");

let todos = JSON.parse(localStorage.getItem("todos")) || [];

let currentFilter = "all";

function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

todoForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskText = todoInput.value.trim();

    if (taskText === "") {
        return;
    }

    const newTodo = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    todos.push(newTodo);

    saveTodos();
    renderTodos();

    todoInput.value = "";
});

function renderTodos() {

    todoList.innerHTML = "";

    let filteredTodos = todos;

    if (currentFilter === "active") {
        filteredTodos = todos.filter(todo => !todo.completed);
    }

    if (currentFilter === "completed") {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    filteredTodos.forEach(todo => {

        const li = document.createElement("li");

        li.className = `todo-item ${todo.completed ? "completed" : ""}`;

        const leftDiv = document.createElement("div");
        leftDiv.className = "flex items-center gap-3";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = todo.completed;

        checkbox.addEventListener("change", function () {
            toggleTodo(todo.id);
        });

        const span = document.createElement("span");
        span.className = "task-text text-slate-700";
        span.textContent = todo.text;

        leftDiv.append(checkbox, span);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function () {
            deleteTodo(todo.id);
        });

        li.append(leftDiv, deleteBtn);

        todoList.appendChild(li);
    });

    updateTaskCount();
}

function toggleTodo(id) {

    todos = todos.map(todo => {
        if (todo.id === id) {
            return {
                ...todo,
                completed: !todo.completed
            };
        }

        return todo;
    });

    saveTodos();
    renderTodos();
}

function deleteTodo(id) {

    todos = todos.filter(todo => todo.id !== id);

    saveTodos();
    renderTodos();
}

function updateTaskCount() {

    const remaining = todos.filter(todo => !todo.completed).length;

    taskCount.textContent = `${remaining} tasks left`;
}

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function () {

        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        renderTodos();
    });

});

clearCompletedBtn.addEventListener("click", function () {

    todos = todos.filter(todo => !todo.completed);

    saveTodos();
    renderTodos();

});

renderTodos();
