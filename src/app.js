const STORAGE_KEY = "focus-todo-items-v1";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const itemsLeft = document.getElementById("items-left");
const itemsTotal = document.getElementById("items-total");
const clearCompletedButton = document.getElementById("clear-completed");
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
const itemTemplate = document.getElementById("todo-item-template");

let todos = loadTodos();
let activeFilter = "all";

render();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  todos.unshift({
    id: crypto.randomUUID(),
    text,
    completed: false,
    createdAt: Date.now(),
  });

  input.value = "";
  persistAndRender();
});

clearCompletedButton.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);
  persistAndRender();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    render();
  });
});

function persistAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  render();
}

function render() {
  const visibleItems = todos.filter((todo) => {
    if (activeFilter === "active") return !todo.completed;
    if (activeFilter === "completed") return todo.completed;
    return true;
  });

  list.innerHTML = "";

  if (!visibleItems.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No tasks here yet. Add one above.";
    list.appendChild(empty);
  } else {
    visibleItems.forEach((todo) => {
      const node = itemTemplate.content.cloneNode(true);
      const item = node.querySelector(".todo-item");
      const toggle = node.querySelector(".todo-toggle");
      const text = node.querySelector(".todo-text");
      const editButton = node.querySelector(".edit-btn");
      const deleteButton = node.querySelector(".delete-btn");

      text.textContent = todo.text;
      toggle.checked = todo.completed;
      if (todo.completed) item.classList.add("completed");

      toggle.addEventListener("change", () => {
        updateTodo(todo.id, { completed: toggle.checked });
      });

      editButton.addEventListener("click", () => {
        const updatedText = prompt("Edit task", todo.text);
        if (updatedText === null) return;
        const safeText = updatedText.trim();
        if (!safeText) return;
        updateTodo(todo.id, { text: safeText });
      });

      deleteButton.addEventListener("click", () => {
        todos = todos.filter((itemTodo) => itemTodo.id !== todo.id);
        persistAndRender();
      });

      list.appendChild(node);
    });
  }

  const pendingCount = todos.filter((todo) => !todo.completed).length;
  itemsLeft.textContent = `${pendingCount} item${pendingCount === 1 ? "" : "s"} left`;
  itemsTotal.textContent = `${todos.length} total`;
}

function updateTodo(id, updates) {
  todos = todos.map((todo) => (todo.id === id ? { ...todo, ...updates } : todo));
  persistAndRender();
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTodo);
  } catch {
    return [];
  }
}

function isValidTodo(value) {
  return (
    value &&
    typeof value.id === "string" &&
    typeof value.text === "string" &&
    typeof value.completed === "boolean"
  );
}
