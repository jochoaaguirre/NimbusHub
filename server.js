const express = require('express');
const { Pool } = require('pg');
const path = require('path');
const app = express();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

app.use(express.json());
app.use(express.static('public'));

app.get('/api/registros', async (req, res) => {
  const result = await pool.query('SELECT * FROM registros ORDER BY id ASC');
  res.json(result.rows);
});

app.get('/api/registros/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM registros WHERE id = $1', [req.params.id]);
  res.json(result.rows[0]);
});

app.post('/api/registros', async (req, res) => {
  const { nombre, descripcion } = req.body;
  const result = await pool.query('INSERT INTO registros (nombre, descripcion) VALUES ($1, $2) RETURNING *', [nombre, descripcion]);
  res.json(result.rows[0]);
});

app.put('/api/registros/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;
  await pool.query('UPDATE registros SET nombre = $1, descripcion = $2 WHERE id = $3', [nombre, descripcion, id]);
  res.json({ message: "Actualizado" });
});

app.delete('/api/registros/:id', async (req, res) => {
  await pool.query('DELETE FROM registros WHERE id = $1', [req.params.id]);
  res.json({ message: "Eliminado" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Puerto: ${PORT}`));