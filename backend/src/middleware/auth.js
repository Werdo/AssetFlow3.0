const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');

/**
 * Middleware de autenticación
 * Verifica el token JWT y adjunta el usuario al request
 */
async function authenticate(req, res, next) {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const token = authHeader.substring(7); // Remover 'Bearer ' prefix

    // Verificar token
    const decoded = verifyToken(token);

    // Obtener usuario de la base de datos
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.active) {
      return res.status(401).json({
        success: false,
        message: 'User account is disabled'
      });
    }

    // Adjuntar usuario al request
    req.user = user;
    req.userId = user._id;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      error: error.message
    });
  }
}

/**
 * Middleware de autorización por roles
 * Verifica que el usuario tenga uno de los roles permitidos
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        required: allowedRoles,
        current: req.user.role
      });
    }

    next();
  };
}

/**
 * Middleware de autenticación opcional
 * Adjunta el usuario si el token existe, pero no requiere autenticación
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.userId);

      if (user && user.active) {
        req.user = user;
        req.userId = user._id;
      }
    }

    next();
  } catch (error) {
    // Continuar sin usuario si el token es inválido
    next();
  }
}

module.exports = {
  authenticate,
  protect: authenticate, // Alias para authenticate
  authorize,
  optionalAuth
};
