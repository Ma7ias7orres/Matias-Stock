const pool = require('../db');

const insertEquipo = async (data) => {
  const {
    nombre,
    marca,
    modelo,
    iae_title,
    worklist_ris,
    modalidad,
    descripcion,
    lugar_ubicado,
    stock,
    especialidad,
    ip,
    puerto,
    mac,
    serie,
    protocolo,
  } = data;

  const [result] = await pool.query(
    `INSERT INTO equipos (
      nombre, marca, modelo, iae_title, worklist_ris, modalidad, descripcion, lugar_ubicado, stock, especialidad, ip, puerto, mac, serie, protocolo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)` ,
    [
      nombre,
      marca,
      modelo,
      iae_title || null,
      worklist_ris || null,
      modalidad || null,
      descripcion || null,
      lugar_ubicado || null,
      stock ?? 0,
      especialidad || null,
      ip || null,
      puerto || null,
      mac || null,
      serie || null,
      protocolo || null,
    ]
  );

  return result.insertId;
};

const getAllEquipos = async () => {
  const [rows] = await pool.query('SELECT * FROM equipos ORDER BY id DESC');
  return rows;
};

const findEquipoById = async (id) => {
  const [rows] = await pool.query('SELECT * FROM equipos WHERE id = ?', [id]);
  return rows[0] || null;
};

const updateEquipoRecord = async (id, data) => {
  const {
    nombre,
    marca,
    modelo,
    iae_title,
    worklist_ris,
    descripcion,
    lugar_ubicado,
    stock,
    especialidad,
    ip,
    puerto,
    mac,
    serie,
    protocolo,
  } = data;

  await pool.query(
    `UPDATE equipos SET
      nombre = ?,
      marca = ?,
      modelo = ?,
      iae_title = ?,
      worklist_ris = ?,
      modalidad = ?,
      descripcion = ?,
      lugar_ubicado = ?,
      stock = ?,
      especialidad = ?,
      ip = ?,
      puerto = ?,
      mac = ?,
      serie = ?,
      protocolo = ?
    WHERE id = ?`,
    [
      nombre,
      marca,
      modelo,
      iae_title,
      worklist_ris,
      modalidad,
      descripcion,
      lugar_ubicado,
      stock,
      especialidad,
      ip,
      puerto,
      mac,
      serie,
      protocolo,
      id,
    ]
  );
};

const deleteEquipoById = async (id) => {
  await pool.query('DELETE FROM equipos WHERE id = ?', [id]);
};

module.exports = {
  insertEquipo,
  getAllEquipos,
  findEquipoById,
  updateEquipoRecord,
  deleteEquipoById,
};
