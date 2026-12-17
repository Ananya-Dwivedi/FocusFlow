import Header from "../components/Header.jsx";
import Statistics from "../components/Stats.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskList from "../components/TaskList.jsx";
import SearchBar from "../components/SearchBar.jsx";
import FilterBar from "../components/FilterBar.jsx";
import SortBar from "../components/SortBar.jsx";

function DashboardPage({
  tasks,
  tasksLoading,
  tasksLoadError,
  projects,
  dashboardStats,
  editingTask,
  searchTerm,
  setSearchTerm,
  filter,
  setFilter,
  sortOption,
  setSortOption,
  sortedTasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onEditTask,
  onUpdateTask,
  onCancelEdit,
  onRefreshTasks,
}) {
  return (
    <>
      <Header />
      <Statistics stats={dashboardStats} />

      <TaskForm
        projects={projects}
        onAddTask={onAddTask}
        editingTask={editingTask}
        onUpdateTask={onUpdateTask}
        onCancelEdit={onCancelEdit}
      />

      <SearchBar searchTerm={searchTerm} onSearch={setSearchTerm} />
      <FilterBar filter={filter} onFilter={setFilter} />
      <SortBar sortOption={sortOption} onSort={setSortOption} />

      <TaskList
        tasks={sortedTasks}
        totalTasks={tasks.length}
        loading={tasksLoading}
        loadError={tasksLoadError}
        onRetry={onRefreshTasks}
        onToggleTask={onToggleTask}
        onDeleteTask={onDeleteTask}
        onEditTask={onEditTask}
      />
    </>
  );
}

export default DashboardPage;
