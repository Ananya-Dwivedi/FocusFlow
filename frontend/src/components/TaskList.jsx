import TaskCard from "./TaskCard.jsx";

function TaskList({
  tasks,
  totalTasks,
  loading = false,
  loadError = "",
  onToggleTask,
  onDeleteTask,
  onEditTask,
  onRetry,
}) {
  if (loading) {
    return (
      <div className="empty-state" aria-busy="true">
        <h3>Loading tasks...</h3>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="empty-state" role="alert">
        <h3>Tasks could not be loaded</h3>
        <p>{loadError}</p>
        <button type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        {totalTasks === 0 ? (
          <>
            <div className="empty-state-icon" aria-hidden="true">
              📝
            </div>
            <h3>Your workspace is clear!</h3>
            <p>Add your first task and start making progress.</p>
          </>
        ) : (
          <>
            <h3>No matching tasks found</h3>
            <p>Try changing your search or filter.</p>
          </>
        )}
      </div>
    );
  }

  return (
    <section>
      <h1>Tasks</h1>
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onToggleTask={onToggleTask}
          onDeleteTask={onDeleteTask}
          onEditTask={onEditTask}
        />
      ))}
    </section>
  );
}

export default TaskList;
