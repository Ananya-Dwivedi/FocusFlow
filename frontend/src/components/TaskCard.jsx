function TaskCard({ task, onToggleTask, onDeleteTask, onEditTask }) {
  return (
    <article className="task-card">
      <div className="task-content">
        <div className="task-header">
          <h2 className="task-title">{task.title}</h2>
          <span className={`priority-badge priority-${task.priority}`}>
            {task.priority}
          </span>
        </div>

        {task.category && <p className="task-category">{task.category}</p>}

        <p className="task-date">
          Due: {task.dueDate || "No due date"}
        </p>

        <p
          className={`task-status ${task.completed ? "completed" : "incomplete"}`}
        >
          {task.completed
            ? "Completed"
            : task.status === "in-progress"
              ? "In progress"
              : "To do"}
        </p>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="complete-button"
          onClick={() => onToggleTask(task.id)}
        >
          {task.completed ? "Mark Incomplete" : "Mark Complete"}
        </button>
        <button
          type="button"
          className="edit-button"
          onClick={() => onEditTask(task)}
        >
          Edit
        </button>
        <button
          type="button"
          className="delete-button"
          onClick={() => onDeleteTask(task.id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default TaskCard;