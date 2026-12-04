// =============================================================
//  app.js - Servidor Express (BACKEND) de Rumbo Viajes
// =============================================================
// Responsabilidades del servidor:
//   1. Entregar las páginas del sitio (carpeta public/).
//   2. Exponer una API REST en /paquetes para el CRUD.
//   3. Validar los datos antes de guardarlos.
//   4. Consultar MySQL con consultas parametrizadas (?).
//   5. Responder con códigos HTTP adecuados (200, 201, 400, 404, 409, 500).

require('dotenv').config();
const express = require('express');
const path = require('path');
const { pool, probarConexion } = require('./conexion');

const app = express();
const PORT = process.env.PORT || 3000;

const CATEGORIAS = ['Playa', 'Pueblos mágicos y naturaleza', 'Internacional'];

// ---------- Middlewares ----------
// express.json() convierte el cuerpo JSON de la petición en un objeto (req.body)
app.use(express.json());
// Sirve las páginas del sitio: index.html, menu.html, administrar.html, css, js...
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Validación del lado del servidor ----------
// Aunque el navegador ya valida, NUNCA se confía solo en el cliente:
// alguien podría mandar datos directo con Postman o Thunder Client.
function validarPaquete(datos) {
  const errores = [];
  const { destino, categoria, descripcion, duracion_dias, precio, lugares, reservados, imagen } = datos;

  // Textos obligatorios que no pueden ser solo espacios
  const textos = { destino, descripcion };
  for (const [campo, valor] of Object.entries(textos)) {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      errores.push(`El campo "${campo}" es obligatorio y no puede contener solo espacios.`);
    }
  }
  if (destino && String(destino).trim().length > 100) errores.push('El destino no puede superar 100 caracteres.');
  if (descripcion && String(descripcion).trim().length > 255) errores.push('La descripción no puede superar 255 caracteres.');

  // Categoría: solo una de las tres secciones del sitio
  if (!CATEGORIAS.includes(categoria)) {
    errores.push('La categoría debe ser: Playa, Pueblos mágicos y naturaleza o Internacional.');
  }

  // Duración: entero entre 1 y 60 días
  if (duracion_dias === undefined || duracion_dias === '' || !Number.isInteger(Number(duracion_dias))) {
    errores.push('La duración debe ser un número entero de días.');
  } else if (Number(duracion_dias) < 1 || Number(duracion_dias) > 60) {
    errores.push('La duración debe estar entre 1 y 60 días.');
  }

  // Precio: número mayor que cero
  if (precio === undefined || precio === '' || isNaN(Number(precio))) {
    errores.push('El precio debe ser un número válido.');
  } else if (Number(precio) <= 0) {
    errores.push('El precio debe ser mayor que cero.');
  }

  // Lugares disponibles: entero >= 0
  if (lugares === undefined || lugares === '' || !Number.isInteger(Number(lugares))) {
    errores.push('Los lugares disponibles deben ser un número entero.');
  } else if (Number(lugares) < 0) {
    errores.push('Los lugares disponibles no pueden ser negativos.');
  }

  // Reservados (opcional, por defecto 0): entero >= 0
  if (reservados !== undefined && reservados !== '' &&
      (!Number.isInteger(Number(reservados)) || Number(reservados) < 0)) {
    errores.push('Los lugares reservados deben ser un entero mayor o igual a cero.');
  }

  // Imagen (opcional): si se escribe, debe ser una URL http(s)
  if (imagen && String(imagen).trim() !== '' && !/^https?:\/\/\S+$/i.test(String(imagen).trim())) {
    errores.push('La imagen debe ser una URL que empiece con http:// o https://');
  }

  return errores;
}

// Limpia y convierte los datos al tipo correcto, en el orden de las columnas
function normalizar(d) {
  return [
    String(d.destino).trim(),
    d.categoria,
    String(d.descripcion).trim(),
    Number(d.duracion_dias),
    Number(d.precio),
    Number(d.lugares),
    d.reservados === undefined || d.reservados === '' ? 0 : Number(d.reservados),
    d.imagen && String(d.imagen).trim() !== '' ? String(d.imagen).trim() : null
  ];
}

// El :id de la URL debe ser un entero positivo
function idValido(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

// =============================================================
//  RUTAS DE LA API (CRUD)
// =============================================================

// 1) CONSULTAR TODOS  ->  GET /paquetes
//    Reto: ?buscar=texto (destino o descripción)  |  ?disponibles=1 (lugares > 0)
app.get('/paquetes', async (req, res) => {
  try {
    let sql = 'SELECT * FROM paquetes WHERE 1 = 1';
    const params = [];

    if (req.query.buscar) {
      sql += ' AND (destino LIKE ? OR descripcion LIKE ?)';
      params.push(`%${req.query.buscar}%`, `%${req.query.buscar}%`);
    }
    if (req.query.disponibles === '1') {
      sql += ' AND lugares > 0';
    }
    sql += ' ORDER BY id';

    const [filas] = await pool.query(sql, params);
    res.status(200).json(filas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar los paquetes.' });
  }
});

// 2) CONSULTAR UNO  ->  GET /paquetes/:id
app.get('/paquetes/:id', async (req, res) => {
  const { id } = req.params;
  if (!idValido(id)) {
    return res.status(400).json({ mensaje: 'El identificador debe ser un número entero positivo.' });
  }
  try {
    const [filas] = await pool.query('SELECT * FROM paquetes WHERE id = ?', [id]);
    if (filas.length === 0) {
      return res.status(404).json({ mensaje: `No existe un paquete con id ${id}.` });
    }
    res.status(200).json(filas[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al buscar el paquete.' });
  }
});

// 3) REGISTRAR  ->  POST /paquetes
app.post('/paquetes', async (req, res) => {
  const errores = validarPaquete(req.body);
  if (errores.length > 0) {
    return res.status(400).json({ mensaje: 'Datos inválidos.', errores });
  }
  try {
    const [resultado] = await pool.query(
      `INSERT INTO paquetes (destino, categoria, descripcion, duracion_dias, precio, lugares, reservados, imagen)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      normalizar(req.body)
    );
    res.status(201).json({ mensaje: 'Paquete registrado correctamente.', id: resultado.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al registrar el paquete.' });
  }
});

// 4) ACTUALIZAR  ->  PUT /paquetes/:id
app.put('/paquetes/:id', async (req, res) => {
  const { id } = req.params;
  if (!idValido(id)) {
    return res.status(400).json({ mensaje: 'El identificador debe ser un número entero positivo.' });
  }
  const errores = validarPaquete(req.body);
  if (errores.length > 0) {
    return res.status(400).json({ mensaje: 'Datos inválidos.', errores });
  }
  try {
    const [resultado] = await pool.query(
      `UPDATE paquetes
          SET destino = ?, categoria = ?, descripcion = ?, duracion_dias = ?,
              precio = ?, lugares = ?, reservados = ?, imagen = ?
        WHERE id = ?`,
      [...normalizar(req.body), id]
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: `No existe un paquete con id ${id}.` });
    }
    res.status(200).json({ mensaje: 'Paquete actualizado correctamente.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar el paquete.' });
  }
});

// 5) ELIMINAR  ->  DELETE /paquetes/:id
//    Reto: no se elimina un paquete que tenga lugares reservados.
app.delete('/paquetes/:id', async (req, res) => {
  const { id } = req.params;
  if (!idValido(id)) {
    return res.status(400).json({ mensaje: 'El identificador debe ser un número entero positivo.' });
  }
  try {
    const [filas] = await pool.query('SELECT reservados FROM paquetes WHERE id = ?', [id]);
    if (filas.length === 0) {
      return res.status(404).json({ mensaje: `No existe un paquete con id ${id}.` });
    }
    if (filas[0].reservados > 0) {
      return res.status(409).json({
        mensaje: `No se puede eliminar: el paquete tiene ${filas[0].reservados} lugar(es) reservado(s).`
      });
    }
    await pool.query('DELETE FROM paquetes WHERE id = ?', [id]);
    res.status(200).json({ mensaje: 'Paquete eliminado correctamente.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar el paquete.' });
  }
});

// Cualquier ruta que no exista -> 404 en JSON
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada.' });
});

// ---------- Arranque ----------
app.listen(PORT, async () => {
  console.log(`Rumbo Viajes corriendo en http://localhost:${PORT}`);
  await probarConexion();
});
