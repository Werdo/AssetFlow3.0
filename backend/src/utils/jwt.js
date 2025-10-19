const jwt = require('jsonwebtoken');

/**
 * Generar token JWT
 * @param {Object} payload - Datos a incluir en el token
 * @returns {String} - Token JWT
 */
const generateToken = (payload) => {
  return jwt.sign(
    payload,
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    }
  );
};

/**
 * Verificar token JWT
 * @param {String} token - Token a verificar
 * @returns {Object} - Payload del token
 * @throws {Error} - Si el token es inválido o expiró
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expired');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    } else {
      throw new Error('Token verification failed');
    }
  }
};

module.exports = {
  generateToken,
  verifyToken
};
