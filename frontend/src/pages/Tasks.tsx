import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  CalendarDays,
  Building2,
  User,
  Briefcase,
  CheckCircle2,
  Circle
} from 'lucide-react';

import type {
  Task,
  TaskRequest,
  TaskStatus,
  TaskPriority
} from '../types/task';

import {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask
} from '../services/taskService';

import TaskForm from '../components/TaskForm';
import './Tasks.css';

const statusLabels: Record<TaskStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export default function Tasks() {
  const { canEdit } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [statusFilter, setStatusFilter] =
    useState<TaskStatus | 'ALL'>('ALL');

  const [priorityFilter, setPriorityFilter] =
    useState<TaskPriority | 'ALL'>('ALL');

  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;

    getTasks()
      .then((data) => {
        if (active) setTasks(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const pending = tasks.filter(
    (task) => task.status === 'PENDING'
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === 'IN_PROGRESS'
  ).length;

  const completed = tasks.filter(
    (task) => task.status === 'COMPLETED'
  ).length;

  const filteredTasks = tasks.filter((task) => {
    const content = [
      task.title,
      task.description,
      task.companyName,
      task.contactName,
      task.opportunityTitle,
    ].filter(Boolean).join(' ').toLowerCase();

    return (
      content.includes(search.trim().toLowerCase()) &&
      (statusFilter === 'ALL' || task.status === statusFilter) &&
      (priorityFilter === 'ALL' || task.priority === priorityFilter)
    );
  });

  function openCreate() {
    setEditingTask(undefined);
    setShowForm(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingTask(undefined);
  }

  async function handleSave(data: TaskRequest) {
    if (editingTask) {
      const updated = await updateTask(editingTask.id, data);

      setTasks((previous) =>
        previous.map((task) =>
          task.id === updated.id ? updated : task
        )
      );
    } else {
      const created = await createTask(data);

      setTasks((previous) => [...previous, created]);
    }

    closeForm();
  }

  async function changeStatus(
    task: Task,
    status: TaskStatus
  ) {
    if (busy || task.status === status) return;

    setBusy(true);
    setError('');

    try {
      const updated = await updateTaskStatus(task.id, status);

      setTasks((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update task'
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(task: Task) {
    if (busy) return;

    if (!window.confirm(`Delete "${task.title}"?`)) return;

    setBusy(true);
    setError('');

    try {
      await deleteTask(task.id);

      setTasks((previous) =>
        previous.filter((item) => item.id !== task.id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete task'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tasks-page">
      <div className="tasks-header">
        <div>
          <h1>Tasks</h1>
          <p>Manage your daily activities and follow-ups.</p>
        </div>

        <button
          className="tasks-add-button"
          onClick={openCreate}
          disabled={!canEdit || busy || loading}
        >
          <Plus size={18} /> Add Task
        </button>
      </div>

      <div className="tasks-stats">
        {[
          ['Total tasks', tasks.length, 'total'],
          ['Pending', pending, 'pending'],
          ['In progress', inProgress, 'progress'],
          ['Completed', completed, 'completed'],
        ].map(([label, value, style]) => (
          <div
            className={`tasks-stat ${style}`}
            key={label}
          >
            <span>{label}</span>
            <strong>{loading ? '—' : value}</strong>
          </div>
        ))}
      </div>

      <div className="tasks-filters">
        <div className="tasks-search">
          <Search size={18} />
          <input
            placeholder="Search tasks..."
            aria-label="Search tasks"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as TaskStatus | 'ALL')
          }
        >
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) =>
            setPriorityFilter(e.target.value as TaskPriority | 'ALL')
          }
        >
          <option value="ALL">All priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
      </div>

      {error && <div className="tasks-error">{error}</div>}

      {loading ? (
        <div className="tasks-empty">Loading tasks...</div>
      ) : filteredTasks.length === 0 ? (
        <div className="tasks-empty">
          {error ? 'Unable to display tasks.' : 'No tasks found.'}
        </div>
      ) : (
        <div className="tasks-list">
          {filteredTasks.map((task) => (
            <article
              key={task.id}
              className={`task-card ${task.status.toLowerCase()}`}
            >
              <div className="task-card-header">
                <button
                  className="task-complete-button"
                  disabled={!canEdit || busy || task.status === 'CANCELLED'}
                  title="Toggle completion"
                  aria-label={`Toggle completion: ${task.title}`}
                  onClick={() =>
                    changeStatus(
                      task,
                      task.status === 'COMPLETED'
                        ? 'PENDING'
                        : 'COMPLETED'
                    )
                  }
                >
                  {task.status === 'COMPLETED'
                    ? <CheckCircle2 size={24} />
                    : <Circle size={24} />}
                </button>

                <div className="task-card-title">
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                </div>

                <span
                  className={`task-priority ${task.priority.toLowerCase()}`}
                >
                  {task.priority}
                </span>

                <button
                  className="task-icon-button"
                  disabled={!canEdit || busy}
                  aria-label={`Edit ${task.title}`}
                  onClick={() => openEdit(task)}
                >
                  <Pencil size={17} />
                </button>

                <button
                  className="task-icon-button task-delete"
                  disabled={!canEdit || busy}
                  aria-label={`Delete ${task.title}`}
                  onClick={() => handleDelete(task)}
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="task-card-details">
                {task.companyName && (
                  <span><Building2 size={15} />{task.companyName}</span>
                )}

                {task.contactName && (
                  <span><User size={15} />{task.contactName}</span>
                )}

                {task.opportunityTitle && (
                  <span><Briefcase size={15} />{task.opportunityTitle}</span>
                )}

                {task.dueDate && (
                  <span><CalendarDays size={15} />{task.dueDate}</span>
                )}

                <select
                  aria-label={`Status of ${task.title}`}
                  value={task.status}
                  disabled={!canEdit || busy}
                  onChange={(e) =>
                    changeStatus(task, e.target.value as TaskStatus)
                  }
                >
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <TaskForm
          task={editingTask}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}
    </div>
  );
}
