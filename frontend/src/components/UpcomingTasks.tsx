import { useAuth } from '../context/AuthContext'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck } from 'lucide-react'

import type { UpcomingTask } from '../types/dashboard'

interface UpcomingTasksProps {
  tasks: UpcomingTask[]
  completed: number
  total: number
  onComplete: (id: number) => Promise<void>
}

export default function UpcomingTasks({
  tasks,
  completed,
  total,
  onComplete,
}: UpcomingTasksProps) {
  const { canEdit } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function completeTask(id: number) {
    if (busy || !canEdit) return

    setBusy(true)
    setError('')

    try {
      await onComplete(id)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete task'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="dashboard-panel">
      <h2>Upcoming Tasks</h2>

      <p className="panel-subtitle">
        {completed} of {total} tasks completed
      </p>

      {error && <p role="alert">{error}</p>}

      {tasks.length === 0 && (
        <div className="task-empty">
          <CircleCheck size={32} color="#16a34a" />
          <p>No open tasks with a due date.</p>
        </div>
      )}

      <div className="task-list">
        {tasks.map((task) => (
          <label className="task-row" key={task.id}>
            <input
              type="checkbox"
              checked={false}
              disabled={busy || !canEdit}
              onChange={() => completeTask(task.id)}
            />

            <span>{task.title}</span>

            <small className="task-due">
              {task.dueDate}
            </small>
          </label>
        ))}
      </div>

      <Link to="/tasks">View all tasks</Link>
    </section>
  )
}
