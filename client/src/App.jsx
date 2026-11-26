import { useState, useEffect } from 'react'
import './App.css'

const API = import.meta.env.VITE_API_URL
const TITLE = import.meta.env.VITE_TITLE || 'המשימות שלי'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')

  async function load() {
    const res = await fetch(`${API}/api/tasks`)
    setTasks(await res.json())
  }

  useEffect(() => {
    load()
  }, [])

  async function addTask(e) {
    e.preventDefault()
    if (!title.trim()) return
    await fetch(`${API}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    })
    setTitle('')
    load()
  }

  async function toggleTask(task) {
    await fetch(`${API}/api/tasks/${task._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: !task.done })
    })
    load()
  }

  async function deleteTask(id) {
    await fetch(`${API}/api/tasks/${id}`, {
      method: 'DELETE'
    })
    load()
  }

  async function clearDone() {
    const doneTasks = tasks.filter(t => t.done)
    await Promise.all(
      doneTasks.map(t =>
        fetch(`${API}/api/tasks/${t._id}`, { method: 'DELETE' })
      )
    )
    load()
  }

  const remaining = tasks.filter(t => !t.done).length
  const hasDone = tasks.some(t => t.done)

  return (
    <div className="container" dir="rtl">
      <h1>{TITLE}</h1>
      <p className="api-url">API: {API}</p>
      <p>נשארו לביצוע: <strong>{remaining}</strong> מתוך {tasks.length}</p>

      <form onSubmit={addTask}>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="משימה חדשה"
        />
        <button type="submit">הוספה</button>
      </form>

      {hasDone && (
        <button type="button" onClick={clearDone} style={{ marginBottom: '1rem' }}>
          מחיקת כל המשימות שבוצעו
        </button>
      )}

      <ul>
        {tasks.map(task => (
          <li key={task._id}>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => toggleTask(task)}
            />
            <span style={{ textDecoration: task.done ? 'line-through' : 'none' }}>
              {task.title}
            </span>
            <button onClick={() => deleteTask(task._id)}>מחיקה</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App