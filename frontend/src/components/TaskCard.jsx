export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const overdue =
    task.status !== "Completed" &&
    task.dueDate &&
    new Date(task.dueDate) < today;

  return (
    <div className={`task-card priority-${task.priority.toLowerCase()}`}>
      <div className="card-top">
        <h4>{task.title}</h4>
        <span className={`pill pill-${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
      </div>

      {task.description && <p>{task.description}</p>}

      <small>
        Due:{" "}
        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}
        {overdue && <span className="overdue-tag">Overdue</span>}
      </small>

      <div className="task-actions">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value)}
        >
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
        <button onClick={() => onEdit(task)}>Edit</button>
        <button className="danger" onClick={() => onDelete(task._id)}>
          Delete
        </button>
      </div>
    </div>
  );
}