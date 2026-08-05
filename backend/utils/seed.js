// Script de siembra de datos iniciales, con información derivada directamente del
// "Caso de Estudio 2 - MINSUR S.A." (Unidad Minera San Rafael, área de Explotación Mina):
// los 3 turnos reales, las 6 guardias registradas entre el 03 y el 05 de abril, y las
// incidencias mencionadas en el libro físico de reportes (tiro fallado, desprendimiento
// de roca, fallas de equipos, observaciones de seguridad, etc.).
// Ejecutar con: npm run seed
const dotenv = require('dotenv');
dotenv.config();
const connectDB = require('../config/db');
const Usuario = require('../models/Usuario');
const Personal = require('../models/Personal');
const Equipo = require('../models/Equipo');
const Guardia = require('../models/Guardia');
const Incidencia = require('../models/Incidencia');
const ChecklistEquipo = require('../models/ChecklistEquipo');
const PermisoTrabajo = require('../models/PermisoTrabajo');

const T1 = 'Turno 1 (06:00 - 14:00)';
const T2 = 'Turno 2 (14:00 - 22:00)';
const T3 = 'Turno 3 (22:00 - 06:00)';

// Genera una fecha relativa a HOY (usada para certificaciones/vencimientos, ya que
// deben verse como "próximas a vencer" sin importar cuándo se ejecute el seed).
const diasDesdeHoy = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
};

const seed = async () => {
  await connectDB();

  await Promise.all([
    Usuario.deleteMany(),
    Personal.deleteMany(),
    Equipo.deleteMany(),
    Guardia.deleteMany(),
    Incidencia.deleteMany(),
    ChecklistEquipo.deleteMany(),
    PermisoTrabajo.deleteMany(),
  ]);

  // ------------------------------------------------------------------
  // USUARIOS DEL SISTEMA
  // ------------------------------------------------------------------
  await Usuario.create([
    { nombre: 'Carlos', apellido: 'Ramirez', correo: 'admin@minetrack360.com', password: 'admin123', rol: 'Administrador' },
    { nombre: 'Lucia', apellido: 'Fernandez', correo: 'jefe@minetrack360.com', password: 'jefe12345', rol: 'Jefe de Operaciones' },
    { nombre: 'Miguel', apellido: 'Torres', correo: 'supervisor@minetrack360.com', password: 'super1234', rol: 'Supervisor' },
    { nombre: 'Ana', apellido: 'Quispe', correo: 'seguridad@minetrack360.com', password: 'seguridad1', rol: 'Seguridad' },
  ]);

  // ------------------------------------------------------------------
  // PERSONAL (por área, según el caso de estudio: Voladura, Sostenimiento,
  // Explotación/operación de equipos, Acarreo de mineral, Mantenimiento,
  // Seguridad y Jefes de Guardia)
  // ------------------------------------------------------------------
  const personalData = [
    { codigo: 'MIN-001', nombre: 'Jorge', apellido: 'Salas', area: 'Voladura', cargo: 'Especialista en Voladura', turno: 'Rotativo', correo: 'jorge.salas@minsur.com',
      certificaciones: [
        { nombre: 'Licencia de Blaster (SUCAMEC)', entidadEmisora: 'SUCAMEC', fechaEmision: diasDesdeHoy(-350), fechaVencimiento: diasDesdeHoy(15) },
        { nombre: 'Examen Médico Ocupacional', entidadEmisora: 'Clínica San Rafael', fechaEmision: diasDesdeHoy(-300), fechaVencimiento: diasDesdeHoy(200) },
      ] },
    { codigo: 'MIN-002', nombre: 'Rosa', apellido: 'Mamani', area: 'Sostenimiento', cargo: 'Técnico de Sostenimiento', turno: 'Rotativo', correo: 'rosa.mamani@minsur.com',
      certificaciones: [
        { nombre: 'Curso de Geomecánica Básica', entidadEmisora: 'MINSUR - Capacitación Interna', fechaEmision: diasDesdeHoy(-200), fechaVencimiento: diasDesdeHoy(180) },
      ] },
    { codigo: 'MIN-003', nombre: 'Pedro', apellido: 'Choque', area: 'Acarreo', cargo: 'Operador de Volquete', turno: 'Rotativo', correo: 'pedro.choque@minsur.com',
      certificaciones: [
        { nombre: 'Licencia de Conducir Interna (Volquete)', entidadEmisora: 'MINSUR - Seguridad', fechaEmision: diasDesdeHoy(-360), fechaVencimiento: diasDesdeHoy(5) },
      ] },
    { codigo: 'MIN-004', nombre: 'Luis', apellido: 'Apaza', area: 'Explotacion', cargo: 'Operador de Equipo Pesado (Jumbo)', turno: 'Rotativo', correo: 'luis.apaza@minsur.com',
      certificaciones: [
        { nombre: 'Examen Médico Ocupacional', entidadEmisora: 'Clínica San Rafael', fechaEmision: diasDesdeHoy(-330), fechaVencimiento: diasDesdeHoy(-3) },
      ] },
    { codigo: 'MIN-005', nombre: 'Elena', apellido: 'Vilca', area: 'Mantenimiento', cargo: 'Técnico Mecánico', turno: 'Rotativo', correo: 'elena.vilca@minsur.com',
      certificaciones: [
        { nombre: 'Curso de Trabajos en Altura', entidadEmisora: 'MINSUR - Capacitación Interna', fechaEmision: diasDesdeHoy(-100), fechaVencimiento: diasDesdeHoy(265) },
      ] },
    { codigo: 'MIN-006', nombre: 'Ana', apellido: 'Quispe', area: 'Seguridad', cargo: 'Inspector de Seguridad', turno: 'Rotativo', correo: 'ana.quispe.op@minsur.com',
      certificaciones: [
        { nombre: 'Curso IPERC / PETAR', entidadEmisora: 'MINSUR - Capacitación Interna', fechaEmision: diasDesdeHoy(-355), fechaVencimiento: diasDesdeHoy(10) },
      ] },
    { codigo: 'MIN-007', nombre: 'Marco', apellido: 'Huanca', area: 'Operaciones', cargo: 'Jefe de Guardia', turno: 'Rotativo', correo: 'marco.huanca@minsur.com' },
    { codigo: 'MIN-008', nombre: 'Silvia', apellido: 'Condori', area: 'Operaciones', cargo: 'Jefe de Guardia', turno: 'Rotativo', correo: 'silvia.condori@minsur.com' },
    { codigo: 'MIN-009', nombre: 'Raúl', apellido: 'Ticona', area: 'Acarreo', cargo: 'Operador de Scooptram', turno: 'Rotativo', correo: 'raul.ticona@minsur.com' },
    { codigo: 'MIN-010', nombre: 'Fiorella', apellido: 'Paredes', area: 'Explotacion', cargo: 'Perforista', turno: 'Rotativo', correo: 'fiorella.paredes@minsur.com' },
  ];
  const personal = await Personal.insertMany(personalData);
  const P = Object.fromEntries(personal.map((p) => [p.codigo, p]));

  // ------------------------------------------------------------------
  // EQUIPOS mencionados en el libro de reportes
  // ------------------------------------------------------------------
  const equiposData = [
    { codigo: 'EQ-JUMBO-01', nombre: 'Jumbo de Perforación Atlas Copco', tipo: 'Jumbo', modelo: 'Boomer 282', serie: 'BM282-001', horasTrabajadas: 1250, estado: 'Operativo' },
    { codigo: 'EQ-SCOOP-01', nombre: 'Scooptram Cat N.º 1', tipo: 'Scooptram', modelo: 'R1700', serie: 'R1700-045', horasTrabajadas: 3400, estado: 'Operativo' },
    { codigo: 'EQ-SCOOP-02', nombre: 'Scooptram Cat N.º 2', tipo: 'Scooptram', modelo: 'R1700', serie: 'R1700-046', horasTrabajadas: 2870, estado: 'En mantenimiento' },
    { codigo: 'EQ-VOLQ-01', nombre: 'Volquete Volvo', tipo: 'Volquete', modelo: 'FMX 440', serie: 'FMX-118', horasTrabajadas: 5200, estado: 'Operativo' },
    { codigo: 'EQ-COMP-01', nombre: 'Compresor Principal', tipo: 'Compresor', modelo: 'Atlas Copco XAS 400', serie: 'XAS400-07', horasTrabajadas: 6100, estado: 'Operativo' },
    { codigo: 'EQ-PERF-01', nombre: 'Perforadora Auxiliar', tipo: 'Perforadora', modelo: 'ITH-450', serie: 'ITH450-12', horasTrabajadas: 980, estado: 'Operativo' },
  ];
  const equipos = await Equipo.insertMany(equiposData);
  const E = Object.fromEntries(equipos.map((e) => [e.codigo, e]));

  // ------------------------------------------------------------------
  // GUARDIAS + REPORTES POR ÁREA (transcritos del libro físico del caso
  // de estudio: LUNES 03-04-2004, LUNES/MARTES 04-04-2004, MIÉRCOLES 05-04-2004)
  // ------------------------------------------------------------------
  const guardiasData = [
    {
      fecha: new Date('2004-04-03'),
      turno: T1,
      jefeGuardia: P['MIN-007']._id,
      reportesPorArea: [
        { area: 'Voladura', personalACargo: P['MIN-001']._id, descripcion: 'Durante la guardia se realizó la inspección de los frentes programados para voladura, verificándose las condiciones de seguridad antes del carguío de explosivos. Se efectuó el carguío y conexión de los taladros conforme al diseño establecido, sin presentarse incidentes. Se evacuó oportunamente al personal de las zonas de influencia y se ejecutó la voladura en el horario programado con resultados satisfactorios. Finalizada la detonación, se respetó el tiempo de ventilación antes del ingreso para la inspección correspondiente. Se detectó un tiro fallado, el cual fue debidamente señalizado y reportado para su tratamiento. No se registraron accidentes ni daños a equipos.' },
        { area: 'Sostenimiento', personalACargo: P['MIN-002']._id, descripcion: 'El personal ejecutó la instalación de pernos Split Set y malla electrosoldada en los frentes previamente disparados. Durante la inspección geomecánica se identificaron pequeños bloques fracturados en el techo, procediéndose al desatado manual antes del ingreso del resto del personal. Se reforzaron dos zonas críticas mediante la instalación de cuadros metálicos. No se reportaron incidentes personales ni daños en herramientas.' },
        { area: 'Explotacion', personalACargo: P['MIN-004']._id, descripcion: 'Se realizaron labores de perforación y limpieza en los tajos asignados, alcanzando el avance previsto para la jornada. Durante la operación se detectó desgaste en una broca de perforación, procediéndose a su reemplazo sin afectar significativamente la producción. No se registraron accidentes personales. El frente quedó listo para la siguiente etapa de carguío de explosivos.' },
        { area: 'Acarreo', personalACargo: P['MIN-003']._id, descripcion: 'El acarreo de mineral se efectuó mediante equipos Scooptram y volquetes hacia la tolva principal. Durante el turno se presentó una congestión temporal en el crucero principal debido al cruce de equipos, resolviéndose mediante la coordinación entre operadores. No se registraron incidentes de tránsito interno.' },
        { area: 'Mantenimiento', personalACargo: P['MIN-005']._id, descripcion: 'Se ejecutó mantenimiento preventivo a un Scooptram y revisión del sistema hidráulico de un jumbo de perforación. Durante la inspección se detectó una fuga menor de aceite en una manguera hidráulica, la cual fue reemplazada inmediatamente. No se presentaron accidentes durante los trabajos.' },
        { area: 'Seguridad', personalACargo: P['MIN-006']._id, descripcion: 'Se realizaron inspecciones en las diferentes labores verificando el uso correcto de los equipos de protección personal. Se identificó a un trabajador sin lentes de seguridad, corrigiéndose la observación en el acto mediante charla preventiva. No se registraron accidentes incapacitantes.' },
      ],
      observacionesGenerales: 'Guardia sin novedades mayores. Pendiente seguimiento al tiro fallado reportado por el área de Voladura.',
      estado: 'Cerrada',
      incidencias: [
        { tipo: 'Condicion insegura', area: 'Voladura', prioridad: 'Alta', estado: 'Resuelto', hora: '10:45', responsableCodigo: 'MIN-001', descripcion: 'Se detectó un tiro fallado tras la voladura programada. Fue señalizado y aislado de inmediato.', accionCorrectiva: 'Se coordinó con personal especializado la neutralización del explosivo remanente en el siguiente turno.' },
        { tipo: 'Condicion insegura', area: 'Seguridad', prioridad: 'Baja', estado: 'Resuelto', hora: '12:10', responsableCodigo: 'MIN-006', descripcion: 'Trabajador identificado sin lentes de seguridad durante labores en el frente de trabajo.', accionCorrectiva: 'Se corrigió la observación en el acto mediante charla preventiva de EPP.' },
      ],
    },
    {
      fecha: new Date('2004-04-03'),
      turno: T2,
      jefeGuardia: P['MIN-008']._id,
      reportesPorArea: [
        { area: 'Voladura', personalACargo: P['MIN-001']._id, descripcion: 'Durante el turno se efectuó el retiro de material remanente posterior a la ventilación de los disparos ejecutados en la mañana. Se inspeccionaron los frentes verificando ausencia de tiros fallados antes del reinicio de las actividades. Se registró retraso de veinte minutos debido a la revisión de gases en un nivel inferior, normalizándose posteriormente las operaciones.' },
        { area: 'Sostenimiento', personalACargo: P['MIN-002']._id, descripcion: 'Se continuó con el reforzamiento del sostenimiento en galerías principales utilizando pernos helicoidales y malla metálica. Durante la inspección se detectó una pequeña filtración de agua proveniente del techo, la cual fue señalizada y comunicada a geomecánica para su evaluación.' },
        { area: 'Explotacion', personalACargo: P['MIN-010']._id, descripcion: 'El personal desarrolló perforación en dos frentes simultáneamente, logrando el metraje previsto. Se registró una breve interrupción por baja presión de aire comprimido ocasionada por mantenimiento en la línea principal. No se presentaron lesiones ni daños materiales.' },
        { area: 'Acarreo', personalACargo: P['MIN-009']._id, descripcion: 'Se transportó mineral desde los tajos hacia la tolva principal manteniendo el flujo continuo de producción. Uno de los Scooptram presentó una alarma de temperatura elevada, motivo por el cual fue retirado preventivamente para revisión mecánica.' },
        { area: 'Mantenimiento', personalACargo: P['MIN-005']._id, descripcion: 'Se atendió la alarma reportada por el equipo Scooptram, detectándose obstrucción parcial en el sistema de enfriamiento. Luego de la limpieza correspondiente, el equipo volvió a operar normalmente.' },
        { area: 'Seguridad', personalACargo: P['MIN-006']._id, descripcion: 'Se efectuaron inspecciones rutinarias verificando ventilación, señalización y tránsito seguro de equipos móviles. No se registraron incidentes incapacitantes ni actos inseguros de consideración.' },
      ],
      observacionesGenerales: 'Retiro preventivo del Scooptram N.º 2 por alarma de temperatura, en revisión con Mantenimiento.',
      estado: 'Cerrada',
      incidencias: [
        { tipo: 'Equipo averiado', area: 'Acarreo', prioridad: 'Media', estado: 'Resuelto', hora: '17:20', responsableCodigo: 'MIN-009', equipoCodigo: 'EQ-SCOOP-02', descripcion: 'El Scooptram N.º 2 presentó una alarma de temperatura elevada por obstrucción parcial en el sistema de enfriamiento.', accionCorrectiva: 'Se retiró preventivamente el equipo y se realizó limpieza del sistema de enfriamiento, quedando operativo.' },
      ],
    },
    {
      fecha: new Date('2004-04-04'),
      turno: T3,
      jefeGuardia: P['MIN-007']._id,
      reportesPorArea: [
        { area: 'Voladura', personalACargo: P['MIN-001']._id, descripcion: 'Durante el turno nocturno se prepararon los frentes correspondientes para la voladura programada del día siguiente. Debido a condiciones de ventilación temporalmente reducidas, se suspendió el ingreso a un frente hasta restablecer los parámetros permitidos. No se registraron incidentes ni accidentes.' },
        { area: 'Sostenimiento', personalACargo: P['MIN-002']._id, descripcion: 'El personal ejecutó inspecciones preventivas en galerías de mayor tránsito detectando sectores con roca fracturada. Se realizó el desatado de material inestable e instalación de pernos adicionales. No se presentaron desprendimientos durante la intervención.' },
        { area: 'Explotacion', personalACargo: P['MIN-004']._id, descripcion: 'Se efectuaron trabajos de limpieza y preparación de los frentes. Durante la jornada se produjo una interrupción de quince minutos por falla eléctrica en una luminaria principal, siendo solucionada por mantenimiento.' },
        { area: 'Acarreo', personalACargo: P['MIN-003']._id, descripcion: 'Se culminó el transporte del mineral acumulado durante la jornada manteniendo operativas las rutas principales. Se registró presencia de material fino sobre una rampa, efectuándose limpieza inmediata para evitar pérdida de adherencia de los equipos.' },
        { area: 'Mantenimiento', personalACargo: P['MIN-005']._id, descripcion: 'Se ejecutó mantenimiento mayor programado a un compresor principal aprovechando la menor demanda operativa. Todas las pruebas finales resultaron satisfactorias.' },
        { area: 'Seguridad', personalACargo: P['MIN-006']._id, descripcion: 'Se efectuó monitoreo continuo de gases, ventilación y condiciones de trabajo en todos los niveles activos. Durante la ronda se identificó una vía parcialmente obstruida por material suelto, procediéndose a su limpieza inmediata.' },
      ],
      observacionesGenerales: 'Guardia sin accidentes ni incidentes incapacitantes.',
      estado: 'Cerrada',
      incidencias: [
        { tipo: 'Condicion insegura', area: 'Seguridad', prioridad: 'Baja', estado: 'Resuelto', hora: '23:40', responsableCodigo: 'MIN-006', descripcion: 'Vía principal parcialmente obstruida por material suelto, detectada durante ronda de inspección nocturna.', accionCorrectiva: 'Se realizó la limpieza y señalización preventiva de la zona de forma inmediata.' },
      ],
    },
    {
      fecha: new Date('2004-04-04'),
      turno: T1,
      jefeGuardia: P['MIN-008']._id,
      reportesPorArea: [
        { area: 'Voladura', personalACargo: P['MIN-001']._id, descripcion: 'Durante la inspección previa al carguío de explosivos se detectó la presencia de un taladro parcialmente colapsado por desprendimiento de roca, motivo por el cual se suspendió temporalmente el carguío en ese frente. Luego del saneamiento realizado por el personal de sostenimiento se reanudaron las labores con normalidad. No se registraron lesiones personales.' },
        { area: 'Sostenimiento', personalACargo: P['MIN-002']._id, descripcion: 'Durante el desatado de roca se produjo el desprendimiento de un bloque de aproximadamente 40 kg que impactó sobre la plataforma de trabajo sin comprometer la integridad del personal. Se paralizaron las labores por treinta minutos para realizar una evaluación geomecánica completa.' },
        { area: 'Explotacion', personalACargo: P['MIN-010']._id, descripcion: 'Mientras se realizaban trabajos de perforación, uno de los equipos Jumbo presentó una falla en el sistema hidráulico que ocasionó la detención de las operaciones durante cuarenta minutos. El avance diario alcanzó el 90 % de lo programado.' },
        { area: 'Acarreo', personalACargo: P['MIN-009']._id, descripcion: 'Durante el transporte de mineral, un Scooptram sufrió un pinchazo en el neumático delantero izquierdo debido al contacto con roca afilada en la rampa principal. La producción presentó un retraso aproximado de veinte minutos sin afectar el despacho final.' },
        { area: 'Mantenimiento', personalACargo: P['MIN-005']._id, descripcion: 'Se atendieron las fallas reportadas por el equipo Jumbo y el Scooptram, ejecutando mantenimiento correctivo de manera segura. Durante la inspección eléctrica se detectó una luminaria con cableado deteriorado, procediéndose a su reemplazo inmediato.' },
        { area: 'Seguridad', personalACargo: P['MIN-006']._id, descripcion: 'Durante la inspección rutinaria se detectó que un trabajador ingresó al frente sin portar protección auditiva completa. La actividad fue detenida inmediatamente y se realizó la corrección correspondiente.' },
      ],
      observacionesGenerales: 'Guardia con varios eventos operativos menores; ninguno con lesiones a personal. Reportado al área de planeamiento.',
      estado: 'Cerrada',
      incidencias: [
        { tipo: 'Condicion insegura', area: 'Voladura', prioridad: 'Media', estado: 'Resuelto', hora: '07:15', responsableCodigo: 'MIN-001', descripcion: 'Taladro parcialmente colapsado por desprendimiento de roca, detectado antes del carguío de explosivos.', accionCorrectiva: 'Se suspendió el carguío en el frente afectado hasta el saneamiento realizado por el área de Sostenimiento.' },
        { tipo: 'Incidente', area: 'Sostenimiento', prioridad: 'Alta', estado: 'Resuelto', hora: '08:30', responsableCodigo: 'MIN-002', descripcion: 'Desprendimiento de un bloque de roca de aproximadamente 40 kg durante labores de desatado; impactó sobre la plataforma de trabajo sin afectar al personal.', accionCorrectiva: 'Se paralizaron las labores para evaluación geomecánica y se instalaron pernos y malla de refuerzo adicionales.' },
        { tipo: 'Equipo averiado', area: 'Explotacion', prioridad: 'Media', estado: 'Resuelto', hora: '09:10', responsableCodigo: 'MIN-010', equipoCodigo: 'EQ-JUMBO-01', descripcion: 'Falla en el sistema hidráulico del Jumbo de perforación, con detención de operaciones por 40 minutos.', accionCorrectiva: 'Mantenimiento reemplazó la manguera hidráulica deteriorada, restableciendo el funcionamiento del equipo.' },
        { tipo: 'Equipo averiado', area: 'Acarreo', prioridad: 'Baja', estado: 'Resuelto', hora: '11:00', responsableCodigo: 'MIN-009', equipoCodigo: 'EQ-SCOOP-01', descripcion: 'Pinchazo en el neumático delantero izquierdo de un Scooptram por contacto con roca afilada en la rampa principal.', accionCorrectiva: 'Se habilitó una ruta alterna mientras Mantenimiento efectuaba el reemplazo del neumático.' },
        { tipo: 'Condicion insegura', area: 'Seguridad', prioridad: 'Baja', estado: 'Resuelto', hora: '12:45', responsableCodigo: 'MIN-006', descripcion: 'Trabajador ingresó al frente sin portar protección auditiva completa.', accionCorrectiva: 'Se detuvo la actividad y se realizó retroalimentación inmediata y registro de observación preventiva.' },
      ],
    },
    {
      fecha: new Date('2004-04-04'),
      turno: T2,
      jefeGuardia: P['MIN-007']._id,
      reportesPorArea: [
        { area: 'Voladura', personalACargo: P['MIN-001']._id, descripcion: 'Durante el reconocimiento del frente se detectó un tiro fallado correspondiente a la voladura del turno anterior. El área fue aislada inmediatamente y señalizada. Personal especializado realizó la neutralización del explosivo remanente bajo supervisión del jefe de guardia.' },
        { area: 'Sostenimiento', personalACargo: P['MIN-002']._id, descripcion: 'Mientras se realizaban labores de fortificación se observó deformación en un cuadro metálico instalado días anteriores. Se suspendieron las labores en la zona y se procedió al reemplazo inmediato del elemento estructural.' },
        { area: 'Explotacion', personalACargo: P['MIN-004']._id, descripcion: 'Durante la perforación se produjo una caída de presión del sistema de aire comprimido debido a una fuga en la línea principal. Las labores permanecieron suspendidas durante treinta minutos hasta culminar la reparación.' },
        { area: 'Acarreo', personalACargo: P['MIN-003']._id, descripcion: 'Uno de los operadores reportó baja visibilidad por acumulación de polvo en la vía principal ocasionada por insuficiente riego. Se suspendió momentáneamente el tránsito de equipos mientras se realizaba el humedecimiento de la vía.' },
        { area: 'Mantenimiento', personalACargo: P['MIN-005']._id, descripcion: 'Se atendió la reparación de la tubería de aire comprimido afectada, logrando restablecer el servicio en el tiempo previsto. Adicionalmente se efectuó mantenimiento preventivo al sistema de bombeo principal.' },
        { area: 'Seguridad', personalACargo: P['MIN-006']._id, descripcion: 'Se efectuó una inspección especial por la incidencia del tiro fallado y se verificó el cumplimiento del procedimiento de aislamiento del área. Se emitieron recomendaciones para fortalecer la comunicación durante actividades de voladura.' },
      ],
      observacionesGenerales: 'Se recomienda reforzar la comunicación entre turnos de Voladura para evitar tiros fallados sin reportar.',
      estado: 'Cerrada',
      incidencias: [
        { tipo: 'Condicion insegura', area: 'Voladura', prioridad: 'Alta', estado: 'Resuelto', hora: '14:20', responsableCodigo: 'MIN-001', descripcion: 'Tiro fallado correspondiente a la voladura del turno anterior, detectado durante el reconocimiento del frente.', accionCorrectiva: 'Personal especializado neutralizó el explosivo remanente bajo supervisión del jefe de guardia.' },
        { tipo: 'Condicion insegura', area: 'Sostenimiento', prioridad: 'Media', estado: 'Resuelto', hora: '16:05', responsableCodigo: 'MIN-002', descripcion: 'Deformación detectada en un cuadro metálico instalado días anteriores durante labores de fortificación.', accionCorrectiva: 'Se suspendieron las labores en la zona y se reemplazó el elemento estructural de forma inmediata.' },
      ],
    },
    {
      fecha: new Date('2004-04-05'),
      turno: T3,
      jefeGuardia: P['MIN-008']._id,
      reportesPorArea: [
        { area: 'Voladura', personalACargo: P['MIN-001']._id, descripcion: 'Durante la preparación del frente para el siguiente ciclo se detectó humedad excesiva en varios taladros debido a filtraciones de agua subterránea. Se suspendió el carguío de explosivos hasta implementar medidas de drenaje y utilizar explosivos resistentes al agua.' },
        { area: 'Sostenimiento', personalACargo: P['MIN-002']._id, descripcion: 'Durante la ronda nocturna se registró un pequeño desprendimiento de roca en una labor secundaria que no se encontraba ocupada por personal. El acceso fue restringido inmediatamente y se ejecutó el saneamiento correspondiente.' },
        { area: 'Explotacion', personalACargo: P['MIN-010']._id, descripcion: 'Mientras se efectuaban labores de limpieza del frente, un operador detectó olor a cable recalentado en el tablero eléctrico del equipo de perforación. El equipo fue detenido preventivamente y se solicitó la intervención de mantenimiento.' },
        { area: 'Acarreo', personalACargo: P['MIN-009']._id, descripcion: 'Durante el descenso por la rampa principal un operador reportó pérdida momentánea de tracción debido a acumulación de lodo producto de filtraciones de agua. El equipo fue detenido de forma segura y se procedió a limpiar y señalizar el sector.' },
        { area: 'Mantenimiento', personalACargo: P['MIN-005']._id, descripcion: 'Se ejecutó mantenimiento correctivo al tablero eléctrico reportado por Explotación y se reemplazó un interruptor termomagnético con signos de sobrecalentamiento. Los sistemas quedaron operativos.' },
        { area: 'Seguridad', personalACargo: P['MIN-006']._id, descripcion: 'Durante la inspección de rutina se identificó una obstrucción parcial en una ruta de evacuación ocasionada por material acumulado después del saneamiento de roca. Se ordenó la limpieza inmediata y la ruta quedó habilitada antes de finalizar el turno.' },
      ],
      observacionesGenerales: 'Se recomienda dar seguimiento al sistema eléctrico del equipo de perforación por riesgo de recalentamiento recurrente.',
      estado: 'Abierta',
      incidencias: [
        { tipo: 'Condicion insegura', area: 'Explotacion', prioridad: 'Critica', estado: 'En proceso', hora: '01:20', responsableCodigo: 'MIN-010', equipoCodigo: 'EQ-JUMBO-01', descripcion: 'Olor a cable recalentado detectado en el tablero eléctrico del equipo de perforación, riesgo de incendio/falla eléctrica.', accionCorrectiva: 'Se detuvo preventivamente el equipo; Mantenimiento reemplazó el interruptor termomagnético defectuoso. Pendiente monitoreo en los próximos turnos.' },
        { tipo: 'Condicion insegura', area: 'Sostenimiento', prioridad: 'Media', estado: 'Resuelto', hora: '23:15', responsableCodigo: 'MIN-002', descripcion: 'Desprendimiento de roca en labor secundaria no ocupada por personal, detectado durante ronda nocturna.', accionCorrectiva: 'Se restringió el acceso y se ejecutó saneamiento mediante desatado y refuerzo con pernos adicionales.' },
        { tipo: 'Condicion insegura', area: 'Seguridad', prioridad: 'Media', estado: 'Resuelto', hora: '05:10', responsableCodigo: 'MIN-006', descripcion: 'Obstrucción parcial en una ruta de evacuación por material acumulado tras el saneamiento de roca de Sostenimiento.', accionCorrectiva: 'Se ordenó la limpieza inmediata; la ruta quedó habilitada antes de finalizar el turno.' },
        { tipo: 'Observacion preventiva', area: 'Voladura', prioridad: 'Baja', estado: 'Pendiente', hora: '22:40', responsableCodigo: 'MIN-001', descripcion: 'Humedad excesiva en varios taladros por filtraciones de agua subterránea, riesgo de fallas en la voladura programada.', accionCorrectiva: 'Se suspendió el carguío hasta implementar medidas de drenaje y evaluar el uso de explosivos resistentes al agua.' },
        { tipo: 'Condicion insegura', area: 'Acarreo', prioridad: 'Baja', estado: 'Resuelto', hora: '03:50', responsableCodigo: 'MIN-009', descripcion: 'Pérdida momentánea de tracción de un Scooptram en rampa principal por acumulación de lodo.', accionCorrectiva: 'Se limpió y señalizó el sector, aplicando material granular para mejorar la adherencia antes de reiniciar el tránsito.' },
      ],
    },
    {
      // NOTA: este registro NO pertenece al libro físico transcrito del caso de estudio;
      // se agrega como dato ilustrativo adicional para poder demostrar el cálculo de los
      // índices de seguridad minera (Frecuencia, Severidad, Accidentabilidad), ya que en
      // los 6 turnos documentados no se registró ningún accidente.
      fecha: new Date('2004-04-06'),
      turno: T1,
      jefeGuardia: P['MIN-007']._id,
      reportesPorArea: [
        { area: 'Acarreo', personalACargo: P['MIN-003']._id, descripcion: 'Durante la maniobra de retroceso de un volquete en la cancha de acopio, el operador realizó un giro brusco para evitar un desnivel del terreno, generando una pérdida de equilibrio y una caída al bajar de la cabina. El trabajador resultó con un esguince de tobillo y fue evacuado al tópico para su atención, con descanso médico de 3 días.' },
        { area: 'Seguridad', personalACargo: P['MIN-006']._id, descripcion: 'Se investigó el accidente ocurrido en la cancha de acopio, identificándose como causa raíz la ausencia de señalización del desnivel del terreno. Se dispuso la nivelación inmediata de la zona y se reforzó la charla de las 5 reglas de oro para el descenso seguro de cabina.' },
      ],
      observacionesGenerales: 'Accidente incapacitante leve reportado en el área de Acarreo. Investigación cerrada por Seguridad.',
      estado: 'Cerrada',
      incidencias: [
        { tipo: 'Accidente', area: 'Acarreo', prioridad: 'Alta', estado: 'Resuelto', hora: '09:40', responsableCodigo: 'MIN-003', descripcion: 'Esguince de tobillo por caída al descender de la cabina de un volquete tras una maniobra brusca de retroceso en la cancha de acopio.', accionCorrectiva: 'Se evacuó al trabajador al tópico, se niveló la zona del desnivel y se reforzó la charla de descenso seguro de cabina.', incapacitante: true, diasPerdidos: 3 },
      ],
    },
  ];

  // ------------------------------------------------------------------
  // INSERCIÓN: primero la guardia (sin incidencias aún), luego las
  // incidencias asociadas, y finalmente se enlaza el arreglo de vuelta.
  // ------------------------------------------------------------------
  const guardiasCreadas = [];
  for (const g of guardiasData) {
    const { incidencias: incidenciasDelTurno, ...datosGuardia } = g;

    // Horas-hombre trabajadas en el turno: 6 áreas reportando x ~4 trabajadores
    // promedio x 8 horas del turno (estimación estándar usada para los índices de
    // seguridad, ya que el caso de estudio no detalla la dotación exacta por turno).
    datosGuardia.horasHombreTrabajadas = datosGuardia.reportesPorArea.length * 4 * 8;

    const guardiaCreada = await Guardia.create(datosGuardia);

    const incidenciasCreadas = await Incidencia.insertMany(
      incidenciasDelTurno.map((inc) => ({
        guardia: guardiaCreada._id,
        tipo: inc.tipo,
        descripcion: inc.descripcion,
        area: inc.area,
        prioridad: inc.prioridad,
        estado: inc.estado,
        hora: inc.hora,
        responsable: P[inc.responsableCodigo]._id,
        equipoInvolucrado: inc.equipoCodigo ? E[inc.equipoCodigo]._id : undefined,
        accionCorrectiva: inc.accionCorrectiva,
        incapacitante: inc.incapacitante || false,
        diasPerdidos: inc.diasPerdidos || 0,
      }))
    );

    guardiaCreada.incidencias = incidenciasCreadas.map((i) => i._id);
    await guardiaCreada.save();
    guardiasCreadas.push(guardiaCreada);
  }

  // ------------------------------------------------------------------
  // CHECKLISTS DE PRE-USO DE EQUIPOS (inspección diaria del operador)
  // ------------------------------------------------------------------
  const itemsOk = (lista) => lista.map((descripcion) => ({ descripcion, estado: 'Bueno' }));

  await ChecklistEquipo.insertMany([
    {
      equipo: E['EQ-JUMBO-01']._id,
      operador: P['MIN-004']._id,
      guardia: guardiasCreadas[3]._id,
      turno: T1,
      fecha: new Date('2004-04-04'),
      horometroInicio: 1248,
      items: [
        ...itemsOk(['Niveles de aceite hidráulico y motor', 'Sistema de frenos de servicio y estacionamiento', 'Luces, claxon y alarma de retroceso', 'Extintor cargado y vigente', 'Cinturón de seguridad en buen estado']),
        { descripcion: 'Estado de mangueras hidráulicas y perforadora', estado: 'Malo', observacion: 'Manguera con fuga menor detectada; reportada a Mantenimiento el mismo turno.' },
      ],
      resultado: 'Apto con observaciones',
    },
    {
      equipo: E['EQ-SCOOP-01']._id,
      operador: P['MIN-009']._id,
      guardia: guardiasCreadas[3]._id,
      turno: T1,
      fecha: new Date('2004-04-04'),
      horometroInicio: 3402,
      items: itemsOk(['Niveles de aceite hidráulico y motor', 'Sistema de frenos de servicio y estacionamiento', 'Luces, claxon y alarma de retroceso', 'Extintor cargado y vigente', 'Cinturón de seguridad en buen estado', 'Estado de neumáticos / orugas']),
      resultado: 'Apto',
    },
    {
      equipo: E['EQ-SCOOP-02']._id,
      operador: P['MIN-009']._id,
      turno: T2,
      fecha: new Date('2004-04-03'),
      horometroInicio: 2865,
      items: [
        ...itemsOk(['Sistema de frenos de servicio y estacionamiento', 'Luces, claxon y alarma de retroceso', 'Extintor cargado y vigente']),
        { descripcion: 'Niveles de aceite hidráulico y motor', estado: 'Malo', observacion: 'Sistema de enfriamiento con alarma de temperatura; equipo retirado de operación.' },
      ],
      resultado: 'No apto - fuera de servicio',
    },
  ]);

  // ------------------------------------------------------------------
  // PERMISOS DE TRABAJO DIGITALES (PETAR / IPERC Continuo / ATS)
  // ------------------------------------------------------------------
  await PermisoTrabajo.insertMany([
    {
      tipo: 'PETAR',
      guardia: guardiasCreadas[3]._id,
      area: 'Voladura',
      ubicacion: { nivel: 'Nv. 480', labor: 'Frente Ta-12', veta: 'Veta San Rafael' },
      actividad: 'Carguío y voladura de taladros en frente Ta-12',
      riesgos: [
        { peligro: 'Explosivos y detonadores', riesgo: 'Detonación prematura / tiro fallado', probabilidad: 2, severidad: 5, medidaControl: 'Cumplimiento estricto del procedimiento de carguío y verificación de tiempos de espera antes del reingreso.' },
        { peligro: 'Gases de voladura', riesgo: 'Intoxicación por inhalación', probabilidad: 2, severidad: 4, medidaControl: 'Respetar tiempo de ventilación mínimo antes del reingreso al frente.' },
      ],
      trabajadores: [P['MIN-001']._id],
      supervisorAutoriza: P['MIN-007']._id,
      horaInicio: '06:30',
      horaFinValidez: '13:30',
      estado: 'Cerrado',
    },
    {
      tipo: 'IPERC Continuo',
      guardia: guardiasCreadas[5]._id,
      area: 'Sostenimiento',
      ubicacion: { nivel: 'Nv. 460', labor: 'Galería principal', veta: 'Veta San Rafael' },
      actividad: 'Desatado de roca e instalación de pernos de refuerzo en galería principal',
      riesgos: [
        { peligro: 'Roca suelta / fracturada', riesgo: 'Caída de rocas', probabilidad: 3, severidad: 4, medidaControl: 'Desatado sistemático previo al ingreso del personal; uso de barretilla y evaluación geomecánica.' },
      ],
      trabajadores: [P['MIN-002']._id],
      supervisorAutoriza: P['MIN-008']._id,
      horaInicio: '22:00',
      horaFinValidez: '06:00',
      estado: 'Cerrado',
    },
    {
      tipo: 'ATS',
      guardia: guardiasCreadas[6]._id,
      area: 'Acarreo',
      ubicacion: { nivel: 'Superficie', labor: 'Cancha de acopio', veta: '-' },
      actividad: 'Maniobras de retroceso y descarga de volquetes en cancha de acopio',
      riesgos: [
        { peligro: 'Desniveles de terreno no señalizados', riesgo: 'Caída a desnivel / vuelco de equipo', probabilidad: 3, severidad: 3, medidaControl: 'Señalización de bermas y desniveles; guiado por señalero durante maniobras de retroceso.' },
      ],
      trabajadores: [P['MIN-003']._id],
      supervisorAutoriza: P['MIN-007']._id,
      horaInicio: '06:00',
      horaFinValidez: '14:00',
      estado: 'Vigente',
    },
  ]);

  console.log('✅ Datos de prueba insertados correctamente (basados en el Caso de Estudio 2 - MINSUR S.A.)');
  console.log(`   ${personal.length} trabajadores, ${equipos.length} equipos, ${guardiasData.length} guardias registradas.`);
  console.log('   3 checklists de pre-uso, 3 permisos de trabajo (PETAR/IPERC/ATS).');
  console.log('   Usuarios del sistema (correo / password):');
  console.log('   admin@minetrack360.com / admin123');
  console.log('   jefe@minetrack360.com / jefe12345');
  console.log('   supervisor@minetrack360.com / super1234');
  console.log('   seguridad@minetrack360.com / seguridad1');
  process.exit();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
