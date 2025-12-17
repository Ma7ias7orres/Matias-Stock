const pool = require('../db');

const findUserByEmail = async (email) => {
  const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
  return rows[0] || null;
};

const createUser = async ({ nombre, email, passwordHash, role }) => {
  const [result] = await pool.query(
    'INSERT INTO usuarios (nombre, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [nombre, email, passwordHash, role]
  );
  return result.insertId;
};

module.exports = {
  findUserByEmail,
  createUser,
};
