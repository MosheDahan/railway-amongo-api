import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'

const app = express()
app.use(cors())
app.use(express.json())

await mongoose.connect(process.env.MONGO_URL, { dbName: 'tasksdb' })

// תרגיל 2: הוספת שדה priority ל-Schema
const Task = mongoose.model('Task', new mongoose.Schema({
  title: { type: String, required: true },
  done: { type: Boolean, default: false },
  priority: { type: Number, default: 1 }
}))

app.get('/', (req, res) => {
  res.json({ message: 'MongoDB API is running on Railway' })
})

app.get('/api/tasks', async (req, res) => {
  res.json(await Task.find())
})

// אתגר: נתיב שמחזיר רק משימות שבוצעו (חשוב למקם לפני :id!)
app.get('/api/tasks/done', async (req, res) => {
  res.json(await Task.find({ done: true }))
})

// עדכון ה-POST כדי שיקבל גם priority אם נשלח
app.post('/api/tasks', async (req, res) => {
  const { title, priority } = req.body
  if (!title) return res.status(400).json({ error: 'title is required' })
  res.status(201).json(await Task.create({ title, priority }))
})

app.put('/api/tasks/:id', async (req, res) => {
  const task = await Task.findByIdAndUpdate(
    req.params.id, { done: Boolean(req.body.done) }, { new: true }
  )
  res.json(task)
})

app.delete('/api/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id)
  res.json({ message: 'Task deleted' })
})

const port = process.env.PORT || 3000
app.listen(port, () => console.log(`Server running on port ${port}`))