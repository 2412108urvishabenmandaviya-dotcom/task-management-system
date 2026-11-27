import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api.js";
import TaskForm from "../components/TaskForm.jsx";
import TaskCard from "../components/TaskCard.jsx";

const COLUMNS = ["Pending", "In Progress", "Completed"];

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({ search: "", priority: "", sort: "" });
  const [editingTask, setEditingTask] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const loadTasks = async () => {
    setError("");
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }
      setError(err.response?.data?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleSave = async (data) => {
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, data);
      } else {
        await api.post("/tasks", data);
      }
      setEditingTask(null);
      setShowForm(false);
      loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save task");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task");
    }
  };

  const handleStatusChange = async (task, status) => {
    try {
      await api.put(`/tasks/${task._id}`, { status });
      loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleFilterChange = (e) =>
    setFilters({ ...filters, [e.target.name]: e.target.value });

  const count = (status) => tasks.filter((t) => t.status === status).length;
  const completed = count("Completed");
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const visibleTasks = tasks
    .filter((t) => t.title.toLowerCase().includes(filters.search.toLowerCase()))
    .filter((t) => !filters.priority || t.priority === filters.priority)
    .sort((a, b) =>
      filters.sort === "dueDate"
        ? new Date(a.dueDate || 8.64e15) - new Date(b.dueDate || 8.64e15)
        : 0
    );

  return (
    <div className="container">
      <div className="hero">
        <div>
          <h1>Hello, {user.name}</h1>
          <p>
            You have completed {completed} of {tasks.length} tasks.
          </p>
        </div>
        <div className="hero-actions">
          <button
            className="btn-light"
            onClick={() => {
              setEditingTask(null);
              setShowForm(!showForm);
            }}
          >
            + New Task
          </button>
          <button className="btn-ghost" onClick={logout}>
            Logout
          </button>
        </div>
        <div className="hero-bar">
          <div className="hero-fill" style={{ width: `${percent}%` }} />
        </div>
        <span className="hero-percent">{percent}% done</span>
      </div>

      <div className="tiles">
        <div className="tile t-total">
          <h3>{tasks.length}</h3>
          <p>Total</p>
        </div>
        <div className="tile t-pending">
          <h3>{count("Pending")}</h3>
          <p>Pending</p>
        </div>
        <div className="tile t-progress">
          <h3>{count("In Progress")}</h3>
          <p>In Progress</p>
        </div>
        <div className="tile t-done">
          <h3>{completed}</h3>
          <p>Completed</p>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {(showForm || editingTask) && (
        <TaskForm
          onSave={handleSave}
          editingTask={editingTask}
          onCancel={() => {
            setEditingTask(null);
            setShowForm(false);
          }}
        />
      )}

      <div className="toolbar">
        <input
          name="search"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={handleFilterChange}
        />
        <select
          name="priority"
          value={filters.priority}
          onChange={handleFilterChange}
        >
          <option value="">All Priority</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <select name="sort" value={filters.sort} onChange={handleFilterChange}>
          <option value="">Newest first</option>
          <option value="dueDate">Due date</option>
        </select>
      </div>

      {loading && <p>Loading tasks...</p>}

      <div className="board">
        {COLUMNS.map((status) => {
          const columnTasks = visibleTasks.filter((t) => t.status === status);
          return (
            <div className="column" key={status}>
              <div className="column-head">
                <h3>{status}</h3>
                <span className="badge">{columnTasks.length}</span>
              </div>
              {columnTasks.length === 0 && (
                <p className="column-empty">No tasks here</p>
              )}
              {columnTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={(t) => {
                    setEditingTask(t);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}