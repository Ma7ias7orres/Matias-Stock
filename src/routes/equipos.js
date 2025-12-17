const express = require('express');
const { authMiddleware, requireRole } = require('../middleware/auth');
const {
  createEquipo,
  getEquipos,
  getEquipoById,
  updateEquipo,
  deleteEquipo,
} = require('../controllers/equiposController');

const router = express.Router();

router.use(authMiddleware);

router.post('/', requireRole(['admin']), createEquipo);
router.get('/', requireRole(['admin', 'tecnico']), getEquipos);
router.get('/:id', requireRole(['admin', 'tecnico']), getEquipoById);
router.put('/:id', requireRole(['admin']), updateEquipo);
router.delete('/:id', requireRole(['admin']), deleteEquipo);

module.exports = router;
