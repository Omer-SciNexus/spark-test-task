import type { Priority, TaskFilters, TeamMember } from "../api";

interface FilterBarProps {
  members: TeamMember[];
  searchText: string;
  onSearchChange: (text: string) => void;
  filters: TaskFilters;
  onFiltersChange: (filters: TaskFilters) => void;
}

export function FilterBar({
  members,
  searchText,
  onSearchChange,
  filters,
  onFiltersChange,
}: FilterBarProps) {
  const hasActiveFilters =
    Boolean(searchText) ||
    filters.status !== undefined ||
    filters.assignee !== undefined ||
    filters.priority !== undefined;

  return (
    <div className="filter-bar">
      <input
        type="search"
        className="filter-search"
        placeholder="Search tasks…"
        value={searchText}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Search tasks"
      />
      <select
        className={filters.status ? "filter-active" : ""}
        value={filters.status ?? ""}
        onChange={(e) =>
          onFiltersChange({
            ...filters,
            status: e.target.value
              ? (e.target.value as "complete" | "incomplete")
              : undefined,
          })
        }
        aria-label="Filter by status"
      >
        <option value="">All statuses</option>
        <option value="incomplete">To do</option>
        <option value="complete">Done</option>
      </select>
      <select
        className={filters.assignee !== undefined ? "filter-active" : ""}
        value={filters.assignee ?? ""}
        onChange={(e) =>
          onFiltersChange({
            ...filters,
            assignee: e.target.value ? Number(e.target.value) : undefined,
          })
        }
        aria-label="Filter by assignee"
      >
        <option value="">All assignees</option>
        {members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
      <select
        className={filters.priority ? "filter-active" : ""}
        value={filters.priority ?? ""}
        onChange={(e) =>
          onFiltersChange({
            ...filters,
            priority: e.target.value ? (e.target.value as Priority) : undefined,
          })
        }
        aria-label="Filter by priority"
      >
        <option value="">All priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      {hasActiveFilters && (
        <button
          className="btn-secondary"
          onClick={() => {
            onSearchChange("");
            onFiltersChange({});
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
}
