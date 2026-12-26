
const express = require('express')
const cors = require('cors')
const { DatabaseSync } = require('node:sqlite')
const path = require('path')

const app = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Connect to SQLite database
const db = new DatabaseSync(
  path.join(__dirname, 'dashboard.db')
)

// Create users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    location TEXT,
    phone TEXT,
    color TEXT,
    initials TEXT,
    image TEXT
  )
`)

// Insert initial contacts only if database is empty
const count = db.prepare(
  'SELECT COUNT(*) AS total FROM users'
).get()

if (count.total === 0) {
  const insert = db.prepare(`
    INSERT INTO users
    (id, name, email, location, phone, color, initials)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)

  const initialUsers = [
    [1, 'Hannah J. James', 'hannah@gmail.com', 'New York, USA', '+1 234 567 890', '#e8c5b5', 'HJ'],
    [2, 'Michael Anderson', 'michael@gmail.com', 'London, UK', '+44 234 567 890', '#c5d8ed', 'MA'],
    [3, 'Sophia Williams', 'sophia@gmail.com', 'Toronto, Canada', '+1 345 678 901', '#e9d1ec', 'SW'],
    [4, 'James Robert', 'james@gmail.com', 'Paris, France', '+33 456 789 012', '#d6e9d5', 'JR'],
    [5, 'Olivia Brown', 'olivia@gmail.com', 'Dubai, UAE', '+971 567 890 123', '#f1dfbb', 'OB'],
    [6, 'William Smith', 'william@gmail.com', 'Sydney, Australia', '+61 678 901 234', '#d4d8ef', 'WS']
  ]

  for (const user of initialUsers) {
    insert.run(...user)
  }
}

// READ
app.get('/users', (req, res) => {
  const users = db.prepare(
    'SELECT * FROM users ORDER BY id'
  ).all()

  res.json(users)
})

// CREATE
app.post('/users', (req, res) => {
  const { name, email, location, phone, color, initials, image } = req.body

  if (!name || !email) {
    return res.status(400).json({
      message: 'Name and email are required'
    })
  }

  const result = db.prepare(`
    INSERT INTO users
    (name, email, location, phone, color, initials, image)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    name, email, location || '', phone || '',
    color || '#dce8fa', initials || '', image || ''
  )

  const newUser = db.prepare(
    'SELECT * FROM users WHERE id = ?'
  ).get(Number(result.lastInsertRowid))

  res.status(201).json(newUser)
})

// UPDATE
app.put('/users/:id', (req, res) => {
  const id = Number(req.params.id)
  const { name, email, location, phone, color, initials, image } = req.body

  const result = db.prepare(`
    UPDATE users
    SET name = ?, email = ?, location = ?,
        phone = ?, color = ?, initials = ?, image = ?
    WHERE id = ?
  `).run(
    name, email, location || '', phone || '',
    color || '#dce8fa', initials || '', image || '', id
  )

  if (result.changes === 0) {
    return res.status(404).json({ message: 'User not found' })
  }

  const updatedUser = db.prepare(
    'SELECT * FROM users WHERE id = ?'
  ).get(id)

  res.json(updatedUser)
})

// DELETE
app.delete('/users/:id', (req, res) => {
  const id = Number(req.params.id)

  const result = db.prepare(
    'DELETE FROM users WHERE id = ?'
  ).run(id)

  if (result.changes === 0) {
    return res.status(404).json({ message: 'User not found' })
  }

  res.json({ message: 'User deleted successfully' })
})

// HOME
app.get('/', (req, res) => {
  res.send('Backend and SQLite Database are running!')
})

app.listen(5000, () => {
  console.log('Server running on port 5000')
  console.log('SQLite Database connected successfully!')
})
