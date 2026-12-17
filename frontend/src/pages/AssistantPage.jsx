function AssistantPage() {
  return (
    <section className="page-content">
      <header className="page-header">
        <h1>AI Assistant</h1>
        <p>Get help planning and organizing your work.</p>
      </header>
      <div className="projects-empty-state" role="status">
        <h2>Assistant integration is not configured</h2>
        <p>
          FocusFlow does not currently have an AI provider connected. Your
          projects and tasks remain available from the rest of the workspace.
        </p>
      </div>
    </section>
  );
}

export default AssistantPage;
