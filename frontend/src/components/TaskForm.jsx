import { useState } from "react";

function TaskFormContent({
  onAddTask,
  editingTask,
  onUpdateTask,
  onCancelEdit,
  projects = [],
}) {
  const [title, setTitle] = useState(editingTask?.title || "");
  const [projectId, setProjectId] = useState(editingTask?.projectId || "");
  const [category, setCategory] = useState(editingTask?.category || "");
  const [priority, setPriority] = useState(editingTask?.priority || "medium");
  const [dueDate, setDueDate] = useState(editingTask?.dueDate || "");
  const [titleError, setTitleError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function resetForm() {
    setTitle("");
    setProjectId("");
    setCategory("");
    setPriority("medium");
    setDueDate("");
    setTitleError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setTitleError("Task title cannot be empty.");
      return;
    }

    setTitleError("");

    setIsSaving(true);
    try {
      if (editingTask) {
        await onUpdateTask({
          ...editingTask,
          title: trimmedTitle,
          projectId: projectId || null,
          category,
          priority,
          dueDate,
        });
        return;
      }

      const saved = await onAddTask({
        title: trimmedTitle,
        projectId: projectId || null,
        category,
        priority,
        dueDate,
      });

      if (saved !== false) resetForm();
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="task-form-section">
      <h2 className="form-title">{editingTask ? "Edit Task" : "Add Task"}</h2>

      <form className="task-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="task-title">Task title</label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What do you need to do?"
            disabled={isSaving}
          />
          {titleError && (
            <p className="form-error" role="alert">
              {titleError}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="task-project">Project</label>
          <select
            id="task-project"
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
            disabled={isSaving}
          >
            <option value="">No project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="task-category">Category</label>
            <input
              id="task-category"
              type="text"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g. React"
              maxLength={255}
              disabled={isSaving}
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              disabled={isSaving}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="task-due-date">Due date</label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              disabled={isSaving}
            />
          </div>
        </div>

        <button className="primary-button" type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : editingTask ? "Save Changes" : "Add Task"}
        </button>

        {editingTask && (
          <button
            type="button"
            className="cancel-button"
            onClick={onCancelEdit}
            disabled={isSaving}
          >
            Cancel
          </button>
        )}
      </form>
    </section>
  );
}

function TaskForm(props) {
  return <TaskFormContent key={props.editingTask?.id || "new"} {...props} />;
}

export default TaskForm;
