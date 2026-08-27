import type { Task } from "../api";

interface TaskItemProps {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function formatDueDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function isOverdue(task: Task): boolean {
  if (!task.due_date || task.is_complete) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${task.due_date}T00:00:00`) < today;
}

export function TaskItem({ task, onToggle, onEdit, onDelete }: TaskItemProps) {
  const overdue = isOverdue(task);
  return (
    <li className={`task-item${task.is_complete ? " task-item-complete" : ""}`}>
      <input
        type="checkbox"
        className="task-checkbox"
        checked={task.is_complete}
        onChange={() => onToggle(task)}
        aria-label={`Mark "${task.title}" ${task.is_complete ? "incomplete" : "complete"}`}
      />
      <div className="task-body">
        <div className="task-title-row">
          <span className="task-title">{task.title}</span>
          <span className={`priority-badge priority-${task.priority}`}>
            {task.priority}
          </span>
        </div>
        {task.description && (
          <p className="task-description">{task.description}</p>
        )}
        <div className="task-meta">
          {task.assignee_detail ? (
            <span className="task-assignee">
              <span
                className="avatar-dot"
                style={{ backgroundColor: task.assignee_detail.avatar_color }}
              />
              {task.assignee_detail.name}
              <span className="assignee-role">{task.assignee_detail.role}</span>
            </span>
          ) : (
            <span className="task-assignee unassigned">Unassigned</span>
          )}
          {task.due_date && (
            <span className={`task-due${overdue ? " overdue" : ""}`}>
              {overdue ? "Overdue · " : "Due "}
              {formatDueDate(task.due_date)}
            </span>
          )}
        </div>
      </div>
      <div className="task-actions">
        <button className="btn-icon" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button className="btn-icon btn-danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </li>
  );
}
