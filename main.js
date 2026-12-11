const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskPrioritySelect = document.getElementById("task-priority");
const filterButtons = document.querySelectorAll(".filter-btn");
const columns = document.querySelectorAll(".column");

const STORAGE_KEY = "kanban_portfolio_tasks_v1";

const defaultTasks = [
  {
    id: "task-1",
    title: "Build Service Booking App with localStorage validation",
    priority: "high",
    status: "done",
  },
  {
    id: "task-2",
    title: "Integrate Open-Meteo REST API in Weather Dashboard",
    priority: "high",
    status: "done",
  },
  {
    id: "task-3",
    title: "Implement HTML5 Drag-and-Drop Kanban board",
    priority: "medium",
    status: "inprogress",
  },
  {
    id: "task-4",
    title: "Deploy main developer portfolio homepage on GitHub Pages",
    priority: "high",
    status: "todo",
  },
];

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultTasks;
let currentFilter = "all";
let draggedTaskId = null;

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function moveTask(id, direction) {
  const order = ["todo", "inprogress", "done"];
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  const currentIndex = order.indexOf(task.status);
  const nextIndex = currentIndex + direction;
  if (nextIndex >= 0 && nextIndex < order.length) {
    task.status = order[nextIndex];
    saveTasks();
    renderBoard();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderBoard();
}

function createTaskElement(task) {
  const card = document.createElement("article");
  card.className = "task-card";
  card.draggable = true;
  card.dataset.id = task.id;

  card.addEventListener("dragstart", () => {
    draggedTaskId = task.id;
    card.classList.add("dragging");
  });

  card.addEventListener("dragend", () => {
    draggedTaskId = null;
    card.classList.remove("dragging");
  });

  const cardTop = document.createElement("div");
  cardTop.className = "card-top";

  const badge = document.createElement("span");
  badge.className = "priority-badge priority-" + task.priority;
  badge.textContent = task.priority;

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "delete-btn";
  delBtn.title = "Delete task";
  delBtn.textContent = "×";
  delBtn.addEventListener("click", () => deleteTask(task.id));

  cardTop.appendChild(badge);
  cardTop.appendChild(delBtn);

  const titleEl = document.createElement("p");
  titleEl.className = "task-title";
  titleEl.textContent = task.title;

  const actions = document.createElement("div");
  actions.className = "card-actions";

  if (task.status !== "todo") {
    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "move-btn";
    backBtn.textContent = "← Back";
    backBtn.addEventListener("click", () => moveTask(task.id, -1));
    actions.appendChild(backBtn);
  }

  if (task.status !== "done") {
    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "move-btn";
    nextBtn.textContent = "Next →";
    nextBtn.addEventListener("click", () => moveTask(task.id, 1));
    actions.appendChild(nextBtn);
  }

  card.appendChild(cardTop);
  card.appendChild(titleEl);
  card.appendChild(actions);

  return card;
}

function renderBoard() {
  const lists = {
    todo: document.getElementById("list-todo"),
    inprogress: document.getElementById("list-inprogress"),
    done: document.getElementById("list-done"),
  };

  Object.values(lists).forEach((list) => {
    list.innerHTML = "";
  });

  const filteredTasks =
    currentFilter === "all"
      ? tasks
      : tasks.filter((t) => t.priority === currentFilter);

  const counts = { todo: 0, inprogress: 0, done: 0 };

  filteredTasks.forEach((task) => {
    if (lists[task.status]) {
      lists[task.status].appendChild(createTaskElement(task));
      counts[task.status]++;
    }
  });

  document.getElementById("count-todo").textContent = counts.todo;
  document.getElementById("count-inprogress").textContent = counts.inprogress;
  document.getElementById("count-done").textContent = counts.done;
}

columns.forEach((column) => {
  column.addEventListener("dragover", (e) => {
    e.preventDefault();
    column.classList.add("drag-over");
  });

  column.addEventListener("dragleave", () => {
    column.classList.remove("drag-over");
  });

  column.addEventListener("drop", () => {
    column.classList.remove("drag-over");
    const newStatus = column.dataset.status;
    if (draggedTaskId && newStatus) {
      const task = tasks.find((t) => t.id === draggedTaskId);
      if (task && task.status !== newStatus) {
        task.status = newStatus;
        saveTasks();
        renderBoard();
      }
    }
  });
});

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  if (!title) return;

  const newTask = {
    id: "task-" + Date.now(),
    title: title,
    priority: taskPrioritySelect.value,
    status: "todo",
  };

  tasks.unshift(newTask);
  saveTasks();
  renderBoard();
  taskTitleInput.value = "";
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderBoard();
  });
});

renderBoard();