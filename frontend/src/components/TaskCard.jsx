export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  return (
    <div className={`task-card priority-${task.priority.toLowerCase()}`}>
      <div className="task-info">
        <h4>{task.title}</h4>
        {task.description && <p>{task.description}</p>}
        <small>
          Priority: {task.priority} | Due:{" "}
          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}
        </small>
      </div>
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