import type { Task, TaskInput, TeamMember } from "../api";
import { TaskForm } from "./TaskForm";

interface EditModalProps {
  task: Task;
  members: TeamMember[];
  onSave: (input: TaskInput) => Promise<void>;
  onClose: () => void;
}

export function EditModal({ task, members, onSave, onClose }: EditModalProps) {
  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-label="Edit task">
        <h2>Edit task</h2>
        <TaskForm
          members={members}
          initial={task}
          submitLabel="Save changes"
          onSubmit={onSave}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}
