const asyncHandler = require('express-async-handler');
const Usuario = require('../models/Usuario');
const generateToken = require('../utils/generateToken');
const Auditoria = require('../models/Auditoria');

// @desc    Login de usuario
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { correo, password } = req.body;

  if (!correo || !password) {
    res.status(400);
    throw new Error('Debe proporcionar correo y contraseña');
  }

  const usuario = await Usuario.findOne({ correo }).select('+password');

  if (!usuario || !(await usuario.compararPassword(password))) {
    res.status(401);
    throw new Error('Credenciales invalidas');
  }

  if (!usuario.activo) {
    res.status(403);
    throw new Error('Usuario inactivo. Contacte al administrador');
  }

  usuario.ultimoAcceso = new Date();
  await usuario.save();

  await Auditoria.create({
    usuario: usuario._id,
    accion: 'LOGIN',
    entidad: 'Usuario',
    entidadId: usuario._id,
    ip: req.ip,
  });

  res.json({
    success: true,
    usuario: usuario.toJSON(),
    token: generateToken(usuario._id, usuario.rol),
  });
});

// @desc    Registrar nuevo usuario (solo Administrador)
// @route   POST /api/auth/register
// @access  Private/Administrador
const register = asyncHandler(async (req, res) => {
  const { nombre, apellido, correo, password, rol, area, telefono } = req.body;

  const existe = await Usuario.findOne({ correo });
  if (existe) {
    res.status(400);
    throw new Error('Ya existe un usuario con ese correo');
  }

  const usuario = await Usuario.create({ nombre, apellido, correo, password, rol, area, telefono });

  res.status(201).json({ success: true, usuario: usuario.toJSON() });
});

// @desc    Obtener perfil propio
// @route   GET /api/auth/perfil
// @access  Private
const perfil = asyncHandler(async (req, res) => {
  res.json({ success: true, usuario: req.usuario });
});

// @desc    Listar roles disponibles
// @route   GET /api/auth/roles
// @access  Public
const listarRoles = asyncHandler(async (req, res) => {
  res.json({ success: true, roles: Usuario.ROLES });
});

module.exports = { login, register, perfil, listarRoles };
