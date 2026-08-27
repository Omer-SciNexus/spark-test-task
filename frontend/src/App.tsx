import { useCallback, useEffect, useState } from "react";
import {
  createTask,
  deleteTask,
  fetchTasks,
  fetchTeamMembers,
  updateTask,
} from "./api";
import type { Task, TaskFilters, TaskInput, TeamMember } from "./api";
import { EditModal } from "./components/EditModal";
import { FilterBar } from "./components/FilterBar";
import { TaskForm } from "./components/TaskForm";
import { TaskItem } from "./components/TaskItem";

const SEARCH_DEBOUNCE_MS = 300;

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [filters, setFilters] = useState<TaskFilters>({});
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Debounce typing into the search box before it becomes an API filter.
  useEffect(() => {
    const handle = setTimeout(() => {
      setFilters((current) => ({
        ...current,
        search: searchText.trim() || undefined,
      }));
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [searchText]);

  const loadTasks = useCallback(async () => {
    setError(null);
    try {
      setTasks(await fetchTasks(filters));
    } catch {
      setError("Could not load tasks. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    fetchTeamMembers()
      .then(setMembers)
      .catch(() => {
        // Task loading reports connectivity problems; keep this silent.
      });
  }, []);

  async function handleCreate(input: TaskInput) {
    await createTask(input);
    await loadTasks();
  }

  async function handleEditSave(input: TaskInput) {
    if (!editingTask) return;
    await updateTask(editingTask.id, input);
    setEditingTask(null);
    await loadTasks();
  }

  async function handleToggle(task: Task) {
    // Update the checkbox immediately; reconcile with the server after.
    setTasks((current) =>
      current.map((t) =>
        t.id === task.id ? { ...t, is_complete: !t.is_complete } : t,
      ),
    );
    try {
      await updateTask(task.id, { is_complete: !task.is_complete });
      await loadTasks();
    } catch {
      setError("Could not update the task.");
      await loadTasks();
    }
  }

  async function handleDelete(task: Task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await deleteTask(task.id);
      await loadTasks();
    } catch {
      setError("Could not delete the task.");
    }
  }

  const hasActiveFilters =
    Boolean(searchText) ||
    filters.status !== undefined ||
    filters.assignee !== undefined ||
    filters.priority !== undefined;

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          Spark <span className="accent">Task Tracker</span>
        </h1>
      </header>

      <main>
        <section className="card">
          <h2>Add a task</h2>
          <TaskForm members={members} submitLabel="Add task" onSubmit={handleCreate} />
        </section>

        <section className="card">
          <FilterBar
            members={members}
            searchText={searchText}
            onSearchChange={setSearchText}
            filters={filters}
            onFiltersChange={setFilters}
          />

          {error && (
            <div className="error-banner">
              {error}{" "}
              <button className="btn-secondary" onClick={loadTasks}>
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <p className="state-message">Loading tasks…</p>
          ) : tasks.length === 0 && !error ? (
            <p className="state-message">
              {hasActiveFilters
                ? "No tasks match your filters."
                : "No tasks yet — add one above."}
            </p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={handleToggle}
                  onEdit={setEditingTask}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      {editingTask && (
        <EditModal
          task={editingTask}
          members={members}
          onSave={handleEditSave}
          onClose={() => setEditingTask(null)}
        />
      )}
    </div>
  );
}
