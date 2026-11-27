import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api.js";
import TaskForm from "../components/TaskForm.jsx";
import TaskCard from "../components/TaskCard.jsx";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    sort: "",
  });
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const loadTasks = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      Object.keys(filters).forEach((key) => {
        if (filters[key]) params[key] = filters[key];
      });

      const [listRes, allRes] = await Promise.all([
        api.get("/tasks", { params }),
        api.get("/tasks"),
      ]);

      setTasks(listRes.data);
      const all = allRes.data;
      setSummary({
        total: all.length,
        pending: all.filter((t) => t.status === "Pending").length,
        inProgress: all.filter((t) => t.status === "In Progress").length,
        completed: all.filter((t) => t.status === "Completed").length,
      });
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
  }, [filters]);

  const handleSave = async (data) => {
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, data);
        setEditingTask(null);
      } else {
        await api.post("/tasks", data);
      }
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

  return (
    <div className="container">
      <div className="topbar">
        <h2>Welcome, {user.name}</h2>
        <button className="danger" onClick={logout}>
          Logout
        </button>
      </div>

      <div className="summary">
        <div className="summary-box">
          <h3>{summary.total}</h3>
          <p>Total</p>
        </div>
        <div className="summary-box">
          <h3>{summary.pending}</h3>
          <p>Pending</p>
        </div>
        <div className="summary-box">
          <h3>{summary.inProgress}</h3>
          <p>In Progress</p>
        </div>
        <div className="summary-box">
          <h3>{summary.completed}</h3>
          <p>Completed</p>
        </div>
      </div>

      <TaskForm
        onSave={handleSave}
        editingTask={editingTask}
        onCancel={() => setEditingTask(null)}
      />

      <div className="filters">
        <input
          name="search"
          placeholder="Search by title"
          value={filters.search}
          onChange={handleFilterChange}
        />
        <select name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">All Status</option>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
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

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading tasks...</p>}
      {!loading && tasks.length === 0 && <p>No tasks found.</p>}

      {tasks.map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          onEdit={setEditingTask}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      ))}
    </div>
  );
}