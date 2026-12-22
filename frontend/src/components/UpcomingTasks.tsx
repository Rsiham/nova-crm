import { useState } from 'react'

const initialTasks = [
  { id: 1, title: 'Follow up with Acme', due: 'Today', done: false },
  { id: 2, title: 'Send sales proposal', due: 'Tomorrow', done: false },
  { id: 3, title: 'Prepare client meeting', due: 'Dec 23', done: false },
  { id: 4, title: 'Update contact records', due: 'Dec 24', done: false },
]

export default function UpcomingTasks() {
  const [tasks, setTasks] = useState(initialTasks)

  function toggleTask(id: number) {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === id
          ? { ...task, done: !task.done }
          : task
      )
    )
  }

  const completed = tasks.filter((task) => task.done).length

  return (
    <section className="dashboard-panel">
      <h2>Upcoming Tasks</h2>
      <p className="panel-subtitle">
        {completed} of {tasks.length} tasks completed
      </p>

      <div className="task-list">
        {tasks.map((task) => (
          <label className="task-row" key={task.id}>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => toggleTask(task.id)}
            />

            <span className={task.done ? 'task-done' : ''}>
              {task.title}
            </span>

            <small className="task-due">{task.due}</small>
          </label>
        ))}
      </div>
    </section>
  )
}
