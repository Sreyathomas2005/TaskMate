
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");
const overdueCount = document.getElementById("overdueCount");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

const themeBtn = document.getElementById("themeBtn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("taskmateTasks"));
    tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch {
    tasks = [];
}

let currentFilter = "all";

function saveTasks() {
    localStorage.setItem("taskmateTasks", JSON.stringify(tasks));
}

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function isOverdue(task) {
    return !task.completed && task.dueDate && task.dueDate < getToday();
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const overdue = tasks.filter(isOverdue).length;

    totalCount.textContent = total;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;
    overdueCount.textContent = overdue;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressBar.style.width = percentage + "%";
    progressText.textContent = percentage + "%";
}

function formatDate(dateString) {
    if (!dateString) return "";

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function createTaskElement(task) {
    const li = document.createElement("div");
    li.className = "task-item";

    if (task.completed) {
        li.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task as completed");
    checkbox.dataset.action = "toggle";
    checkbox.dataset.id = task.id;

    const info = document.createElement("div");
    info.className = "task-info";

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.text;

    const details = document.createElement("div");
    details.className = "task-details";

    const category = document.createElement("span");
    category.className = "tag";
    category.textContent = task.category;

    const priority = document.createElement("span");
    priority.className = `tag priority-${task.priority.toLowerCase()}`;
    priority.textContent = task.priority + " Priority";

    details.appendChild(category);
    details.appendChild(priority);

    if (task.dueDate) {
        const dueDate = document.createElement("span");
        dueDate.className = "due-date";

        if (isOverdue(task)) {
            dueDate.classList.add("overdue");
            dueDate.textContent = "Overdue: " + formatDate(task.dueDate);
        } else {
            dueDate.textContent = "Due: " + formatDate(task.dueDate);
        }

        details.appendChild(dueDate);
    }

    info.appendChild(title);
    info.appendChild(details);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "action-btn edit-btn";
    editBtn.textContent = "Edit";
    editBtn.dataset.action = "edit";
    editBtn.dataset.id = task.id;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-btn delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.dataset.id = task.id;

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(info);
    li.appendChild(actions);

    return li;
}

function displayTasks() {
    taskList.innerHTML = "";

    let filteredTasks = [...tasks];

    if (currentFilter === "pending") {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }

    const searchText = searchInput.value.trim().toLowerCase();

    if (searchText) {
        filteredTasks = filteredTasks.filter(task =>
            task.text.toLowerCase().includes(searchText) ||
            task.category.toLowerCase().includes(searchText)
        );
    }

    const sortType = sortSelect.value;

    if (sortType === "newest") {
        filteredTasks.sort((a, b) => b.createdAt - a.createdAt);
    }

    if (sortType === "oldest") {
        filteredTasks.sort((a, b) => a.createdAt - b.createdAt);
    }

    if (sortType === "dueDate") {
        filteredTasks.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return a.dueDate.localeCompare(b.dueDate);
        });
    }

    if (sortType === "priority") {
        const order = { High: 3, Medium: 2, Low: 1 };

        filteredTasks.sort((a, b) =>
            order[b.priority] - order[a.priority]
        );
    }

    if (filteredTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const heading = document.createElement("h3");
        heading.textContent = searchText
            ? "No matching tasks found"
            : "No tasks here yet!";

        const message = document.createElement("p");
        message.textContent = searchText
            ? "Try searching with another word."
            : "Add a new task to get started.";

        empty.appendChild(heading);
        empty.appendChild(message);
        taskList.appendChild(empty);
    } else {
        filteredTasks.forEach(task => {
            taskList.appendChild(createTaskElement(task));
        });
    }

    updateStats();
}

function addTask(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (!text) {
        alert("Please enter a task name.");
        return;
    }

    const task = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        text: text,
        category: categoryInput.value,
        priority: priorityInput.value,
        dueDate: dueDateInput.value,
        completed: false,
        createdAt: Date.now()
    };

    tasks.push(task);

    saveTasks();

    taskForm.reset();
    priorityInput.value = "Medium";

    displayTasks();
    taskInput.focus();
}

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const newText = prompt("Edit your task:", task.text);

    if (newText === null) return;

    if (newText.trim() === "") {
        alert("Task name cannot be empty.");
        return;
    }

    task.text = newText.trim();

    saveTasks();
    displayTasks();
}

function deleteTask(id) {
    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    displayTasks();
}

function toggleTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();
    displayTasks();
}

taskForm.addEventListener("submit", addTask);

taskList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        editTask(id);
    }

    if (action === "delete") {
        deleteTask(id);
    }
});

taskList.addEventListener("change", event => {
    if (event.target.dataset.action === "toggle") {
        toggleTask(event.target.dataset.id);
    }
});

searchInput.addEventListener("input", displayTasks);
sortSelect.addEventListener("change", displayTasks);

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        displayTasks();
    });
});

clearCompletedBtn.addEventListener("click", () => {
    const completedTasks = tasks.filter(task => task.completed).length;

    if (completedTasks === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmed = confirm(
        `Delete all ${completedTasks} completed tasks?`
    );

    if (!confirmed) return;

    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    displayTasks();
});

function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");

    themeBtn.textContent = theme === "dark"
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
}

let currentTheme = localStorage.getItem("taskmateTheme") || "light";

applyTheme(currentTheme);

themeBtn.addEventListener("click", () => {
    currentTheme = currentTheme === "light" ? "dark" : "light";

    localStorage.setItem("taskmateTheme", currentTheme);

    applyTheme(currentTheme);
});

dueDateInput.min = getToday();

displayTasks();
