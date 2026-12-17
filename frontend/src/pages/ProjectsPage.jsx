import { useState } from "react";
import { useAuth } from "../context/useAuth.js";
import { API_URL } from "../api/config.js";

function ProjectsPage({
  projects = [],
  setProjects,
  loading = false,
  loadError = "",
  onProjectsChanged,
  onRetryLoad,
}) {
  const { token } = useAuth();
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [editingProject, setEditingProject] = useState(null);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingProjectId, setDeletingProjectId] = useState(null);

  const displayedError = error || (projects.length > 0 ? loadError : "");

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = projectName.trim();
    if (!trimmedName) {
      setError("Project name is required.");
      return;
    }

    const isEditing = Boolean(editingProject);
    const url = isEditing
      ? `${API_URL}/projects/${editingProject.id}`
      : `${API_URL}/projects`;

    try {
      setIsSaving(true);
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: trimmedName,
          description: description.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not save project");
      }

      if (isEditing) {
        setProjects((current) =>
          current.map((project) =>
            project.id === data.project.id ? data.project : project,
          ),
        );
      } else {
        setProjects((current) => [data.project, ...current]);
      }

      resetForm();
      setError("");
      await onProjectsChanged?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  }

  function startEditing(project) {
    setEditingProject(project);
    setProjectName(project.name || "");
    setDescription(project.description || "");
  }

  function resetForm() {
    setEditingProject(null);
    setProjectName("");
    setDescription("");
  }

  async function handleDeleteProject(projectId) {
    const confirmed = window.confirm(
      "Delete this project? Tasks linked to it will remain, but become unassigned.",
    );
    if (!confirmed) return;

    try {
      setDeletingProjectId(projectId);
      const response = await fetch(`${API_URL}/projects/${projectId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete project");
      }

      setProjects((current) =>
        current.filter((project) => project.id !== projectId),
      );
      setError("");
      await onProjectsChanged?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingProjectId(null);
    }
  }

  return (
    <section className="page-content">
      <header className="page-header">
        <h1>My Projects</h1>
        <p>Organize and track your projects in one place.</p>
      </header>

      <form onSubmit={handleSubmit}>
        <label htmlFor="project-name">Project name</label>
        <input
          id="project-name"
          value={projectName}
          onChange={(event) => setProjectName(event.target.value)}
          placeholder="e.g. Portfolio Website"
          required
          maxLength={255}
          disabled={isSaving}
        />

        <label htmlFor="project-description">Description</label>
        <textarea
          id="project-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="What do you want to accomplish?"
          disabled={isSaving}
        />

        <button type="submit" disabled={isSaving}>
          {isSaving
            ? "Saving..."
            : editingProject
              ? "Save changes"
              : "Create project"}
        </button>

        {editingProject && (
          <button type="button" onClick={resetForm} disabled={isSaving}>
            Cancel edit
          </button>
        )}
      </form>

      {displayedError && (
        <p className="app-error" role="alert">
          {displayedError}
        </p>
      )}

      <div className="projects-list" aria-busy={loading}>
        {loading ? (
          <p>Loading projects...</p>
        ) : loadError && projects.length === 0 ? (
          <div className="projects-empty-state" role="alert">
            <h2>Projects could not be loaded</h2>
            <p>{loadError}</p>
            <button type="button" onClick={onRetryLoad}>
              Try again
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="projects-empty-state">
            <h2>No projects yet</h2>
            <p>Create your first project using the form above.</p>
          </div>
        ) : (
          projects.map((project) => (
            <article className="project-card" key={project.id}>
              <h2>{project.name}</h2>
              <p>{project.description || "No description added."}</p>

              <button
                type="button"
                onClick={() => startEditing(project)}
                disabled={isSaving || Boolean(deletingProjectId)}
              >
                Edit project
              </button>
              <button
                type="button"
                onClick={() => handleDeleteProject(project.id)}
                disabled={isSaving || Boolean(deletingProjectId)}
              >
                {deletingProjectId === project.id ? "Deleting..." : "Delete project"}
              </button>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default ProjectsPage;
