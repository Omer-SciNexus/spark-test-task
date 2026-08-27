import { useState } from "react";
import type { FormEvent } from "react";
import type { Priority, Task, TaskInput, TeamMember } from "../api";

interface TaskFormProps {
  members: TeamMember[];
  initial?: Task;
  submitLabel: string;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancel?: () => void;
}

/** Shared form for both "add task" and the edit modal. */
export function TaskForm({
  members,
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [assignee, setAssignee] = useState<string>(
    initial?.assignee != null ? String(initial.assignee) : "",
  );
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "medium");
  const [dueDate, setDueDate] = useState(initial?.due_date ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description,
        assignee: assignee ? Number(assignee) : null,
        priority,
        due_date: dueDate || null,
      });
      if (!initial) {
        setTitle("");
        setDescription("");
        setAssignee("");
        setPriority("medium");
        setDueDate("");
      }
    } catch {
      setError("Could not save the task. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="task-form-row">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          maxLength={200}
          aria-label="Task title"
        />
      </div>
      <div className="task-form-row">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          rows={2}
          aria-label="Task description"
        />
      </div>
      <div className="task-form-row task-form-controls">
        <select
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          aria-label="Assignee"
        >
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} — {m.role}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          aria-label="Priority"
        >
          <option value="low">Low priority</option>
          <option value="medium">Medium priority</option>
          <option value="high">High priority</option>
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          aria-label="Due date"
        />
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      {error && <p className="form-error">{error}</p>}
    </form>
  );
}
