const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const Usuario = require('../models/Usuario');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.usuario = await Usuario.findById(decoded.id);

      if (!req.usuario || !req.usuario.activo) {
        res.status(401);
        throw new Error('No autorizado, usuario inactivo o inexistente');
      }
      return next();
    } catch (error) {
      res.status(401);
      throw new Error('No autorizado, token invalido');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('No autorizado, no se proporciono token');
  }
});

module.exports = { protect };
