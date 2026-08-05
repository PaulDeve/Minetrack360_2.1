const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const ROLES = [
  'Administrador',
  'Jefe de Operaciones',
  'Supervisor',
  'Seguridad',
  'Voladura',
  'Sostenimiento',
  'Explotacion',
  'Acarreo',
  'Mantenimiento',
];

const usuarioSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    apellido: { type: String, required: true, trim: true },
    correo: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    rol: { type: String, enum: ROLES, required: true, default: 'Supervisor' },
    area: { type: String, trim: true },
    telefono: { type: String, trim: true },
    fotografia: { type: String, default: '' },
    activo: { type: Boolean, default: true },
    ultimoAcceso: { type: Date },
  },
  { timestamps: true }
);

usuarioSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

usuarioSchema.methods.compararPassword = async function (passwordIngresada) {
  return bcrypt.compare(passwordIngresada, this.password);
};

usuarioSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

usuarioSchema.statics.ROLES = ROLES;

module.exports = mongoose.model('Usuario', usuarioSchema);
