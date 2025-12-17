const {
  insertEquipo,
  getAllEquipos,
  findEquipoById,
  updateEquipoRecord,
  deleteEquipoById,
} = require('../models/equiposModel');

const createEquipo = async (req, res) => {
  try {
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
    } = req.body;

    if (!nombre || !marca || !modelo) {
      return res.status(400).json({ error: 'nombre, marca y modelo son obligatorios' });
    }

    const id = await insertEquipo({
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
    });

    res.status(201).json({
      message: 'Equipo creado',
      id,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear equipo' });
  }
};

const getEquipos = async (req, res) => {
  try {
    const equipos = await getAllEquipos();
    res.json(equipos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al listar equipos' });
  }
};

const getEquipoById = async (req, res) => {
  try {
    const { id } = req.params;
    const equipo = await findEquipoById(id);

    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    res.json(equipo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener equipo' });
  }
};

const updateEquipo = async (req, res) => {
  try {
    const { id } = req.params;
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
    } = req.body;

    const existing = await findEquipoById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }
    const merged = {
      nombre: nombre ?? existing.nombre,
      marca: marca ?? existing.marca,
      modelo: modelo ?? existing.modelo,
      iae_title: iae_title ?? existing.iae_title,
      worklist_ris: worklist_ris ?? existing.worklist_ris,
      modalidad: modalidad ?? existing.modalidad,
      descripcion: descripcion ?? existing.descripcion,
      lugar_ubicado: lugar_ubicado ?? existing.lugar_ubicado,
      stock: stock ?? existing.stock,
      especialidad: especialidad ?? existing.especialidad,
      ip: ip ?? existing.ip,
      puerto: puerto ?? existing.puerto,
      mac: mac ?? existing.mac,
      serie: serie ?? existing.serie,
      protocolo: protocolo ?? existing.protocolo,
    };

    await updateEquipoRecord(id, merged);

    res.json({ message: 'Equipo actualizado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar equipo' });
  }
};

const deleteEquipo = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await findEquipoById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    await deleteEquipoById(id);
    res.json({ message: 'Equipo eliminado' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar equipo' });
  }
};

module.exports = {
  createEquipo,
  getEquipos,
  getEquipoById,
  updateEquipo,
  deleteEquipo,
};
