// Middleware de autorizacion por rol.
// Uso: authorize('Administrador', 'Jefe de Operaciones')
const authorize = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      res.status(401);
      throw new Error('No autorizado');
    }
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      res.status(403);
      throw new Error(`El rol '${req.usuario.rol}' no tiene permisos para esta accion`);
    }
    next();
  };
};

module.exports = authorize;
