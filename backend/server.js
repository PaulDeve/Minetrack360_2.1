const path = require('path');
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const guardiaRoutes = require('./routes/guardiaRoutes');
const incidenciaRoutes = require('./routes/incidenciaRoutes');
const personalRoutes = require('./routes/personalRoutes');
const equipoRoutes = require('./routes/equipoRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const reporteRoutes = require('./routes/reporteRoutes');
const checklistRoutes = require('./routes/checklistRoutes');
const permisoTrabajoRoutes = require('./routes/permisoTrabajoRoutes');

connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ success: true, message: 'MineTrack 360 API activa' }));

app.use('/api/auth', authRoutes);
app.use('/api/guardias', guardiaRoutes);
app.use('/api/incidencias', incidenciaRoutes);
app.use('/api/personal', personalRoutes);
app.use('/api/equipos', equipoRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reportes', reporteRoutes);
app.use('/api/checklists', checklistRoutes);
app.use('/api/permisos-trabajo', permisoTrabajoRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 MineTrack 360 API corriendo en el puerto ${PORT}`));
