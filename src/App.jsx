import { useEffect, useState } from 'react'
import logo from './assets/logo.png'
import './App.css'

const STORAGE_KEY = "tasks";
const FILTERS = {
  ALL: "all",
  TODO: "to-do",
  DONE: "done",
};

function readTasksFromStorage() {
  try {
    const storedTasks = localStorage.getItem(STORAGE_KEY);
    if (!storedTasks) {
      return [];
    }

    const parsedTasks = JSON.parse(storedTasks);
    return Array.isArray(parsedTasks) ? parsedTasks : [];
  } catch {
    return [];
  }
}

function useLocalStorageTasks() {
  const [tasks, setTasks] = useState(() => readTasksFromStorage());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  return [tasks, setTasks];
}

function useDebouncedValue(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [value, delay]);

  return debouncedValue;
}

function formatDate(dateValue) {
  if (!dateValue) {
    return "-";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString();
}

function getPriorityLabel(priority) {
  if (!priority) {
    return "-";
  }

  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

function getPriorityClass(priority) {
  if (priority === "medium") {
    return "mid";
  }

  if (priority === "low" || priority === "high") {
    return priority;
  }

  return "";
}

function CounterCard({ title, value, className }) {
  return (
    <div className={`counter ${className}`}>
      <p>{title}</p>
      <h4>{value}</h4>
    </div>
  );
}

function TaskItem({ task, onDelete, onToggle }) {
  const priorityClass = getPriorityClass(task.priority);
  const priorityLabel = getPriorityLabel(task.priority);
  const dueDateText = formatDate(task.dueDate);
  const statusLabel = task.completed ? "Done" : "To Do";
  const toggleButtonLabel = task.completed ? "Undo" : "Done";

  return (
    <div className="flex justify-between items-center p-5 bg-white rounded-[5px] shadow-[2px_2px_5px_rgba(0,0,0,0.1)] mt-5">
      <div className="task-info">
        <h4
          style={
            task.completed
              ? { textDecoration: "line-through", opacity: 0.7 }
              : undefined
          }
        >
          {task.title}
        </h4>
        <p>
          {dueDateText} | <span className={priorityClass}>{priorityLabel}</span> | {statusLabel}
        </p>
      </div>

      <div className="task-btns">
        <button
          className="task-btn delete-btn"
          type="button"
          onClick={() => onDelete(task.id)}
        >
          Delete
        </button>
        <button
          className="task-btn done-btn"
          type="button"
          onClick={() => onToggle(task.id)}
        >
          {toggleButtonLabel}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  
  const [tasks, setTasks] = useLocalStorageTasks();
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [showTitleError, setShowTitleError] = useState(false);
  const [currentFilter, setCurrentFilter] = useState(FILTERS.ALL);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebouncedValue(search, 500).trim().toLowerCase();
  const completedTasksCount = tasks.filter((task) => task.completed).length;
  const totalTasksCount = tasks.length;
  const todoTasksCount = totalTasksCount - completedTasksCount;

  const filteredTasks = tasks.filter((task) => {
    const matchesFilter =
      currentFilter === FILTERS.ALL ||
      (currentFilter === FILTERS.DONE && task.completed) ||
      (currentFilter === FILTERS.TODO && !task.completed);

    const matchesSearch = task.title.toLowerCase().includes(debouncedSearch);

    return matchesFilter && matchesSearch;
  });

  function resetForm() {
    setTitle("");
    setPriority("");
    setDueDate("");
    setShowTitleError(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setShowTitleError(true);
      return;
    }

    const newTask = {
      id: crypto.randomUUID(),
      title: trimmedTitle,
      priority,
      dueDate,
      completed: false,
    };

    setTasks((previousTasks) => [...previousTasks, newTask]);
    resetForm();
  }

  function handleDelete(taskId) {
    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== taskId)
    );
  }

  function handleToggle(taskId) {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function handleTitleChange(event) {
    const nextTitle = event.target.value;
    setTitle(nextTitle);

    if (nextTitle.trim()) {
      setShowTitleError(false);
    }
  }

  return (
    <>
      <header>
        <img src={logo} alt="Task Logo" className="logo" />
        <input
          type="search"
          placeholder="Search tasks..."
          className="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button className="dark" type="button">
          ☀️
        </button>
      </header>

      <main>
        <nav>
          <ul className="nav-links">
            <li>
              <a href="#" className="links">
                Dashboard
              </a>
            </li>
            <li>
              <a href="#" className="links">
                Tasks
              </a>
            </li>
            <li>
              <a href="#" className="links">
                Calendar
              </a>
            </li>
            <li>
              <a href="#" className="links">
                Settings
              </a>
            </li>
          </ul>
        </nav>

        <div className="content">
          <div className="counters">
            <CounterCard title="Total Tasks" value={totalTasksCount} className="blue" />
            <CounterCard title="To Do" value={todoTasksCount} className="yellow" />
            <CounterCard title="Done" value={completedTasksCount} className="green" />
          </div>

          <div className="add-task">
            <h3>Add Task</h3>
            <form className="task-form" onSubmit={handleSubmit}>
              <label htmlFor="title" className="required">
                Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                placeholder="Task title"
                value={title}
                onChange={handleTitleChange}
              />
              <small
                id="title-error"
                className={`input-error ${showTitleError ? "show" : ""}`}
                aria-live="polite"
              >
                Please add a title
              </small>

              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                name="priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
              >
                <option value="" disabled>
                  Select priority
                </option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>

              <label htmlFor="due-date">Due Date</label>
              <input
                type="date"
                id="due-date"
                name="due-date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />

              <button type="submit">Add Task</button>
            </form>
          </div>

          <div className="tasks">
            <div className="filters">
              <button
                className={`filter-btn ${currentFilter === FILTERS.ALL ? "active" : ""}`}
                type="button"
                onClick={() => setCurrentFilter(FILTERS.ALL)}
              >
                All
              </button>
              <button
                className={`filter-btn ${currentFilter === FILTERS.TODO ? "active" : ""}`}
                type="button"
                onClick={() => setCurrentFilter(FILTERS.TODO)}
              >
                To Do
              </button>
              <button
                className={`filter-btn ${currentFilter === FILTERS.DONE ? "active" : ""}`}
                type="button"
                onClick={() => setCurrentFilter(FILTERS.DONE)}
              >
                Done
              </button>
            </div>

            <h3>Tasks</h3>

            <div className="tasks-contaner">
              {filteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onDelete={handleDelete}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

