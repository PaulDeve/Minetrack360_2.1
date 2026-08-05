const asyncHandler = require('express-async-handler');

// Fabrica de controladores CRUD reutilizables con paginacion, filtros y busqueda.
const crudFactory = (Model, { populate = '', searchFields = [] } = {}) => ({
  crear: asyncHandler(async (req, res) => {
    const doc = await Model.create({ ...req.body, creadoPor: req.usuario?._id });
    const populated = populate ? await doc.populate(populate) : doc;
    res.status(201).json({ success: true, data: populated });
  }),

  listar: asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, sort = '-createdAt', q, ...filtros } = req.query;

    const query = {};
    Object.keys(filtros).forEach((key) => {
      if (filtros[key]) query[key] = filtros[key];
    });

    if (q && searchFields.length) {
      query.$or = searchFields.map((field) => ({ [field]: { $regex: q, $options: 'i' } }));
    }

    const total = await Model.countDocuments(query);
    const docs = await Model.find(query)
      .populate(populate)
      .sort(sort)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      success: true,
      data: docs,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)) || 1,
        limit: Number(limit),
      },
    });
  }),

  obtener: asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id).populate(populate);
    if (!doc) {
      res.status(404);
      throw new Error('Recurso no encontrado');
    }
    res.json({ success: true, data: doc });
  }),

  actualizar: asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate(populate);
    if (!doc) {
      res.status(404);
      throw new Error('Recurso no encontrado');
    }
    res.json({ success: true, data: doc });
  }),

  eliminar: asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) {
      res.status(404);
      throw new Error('Recurso no encontrado');
    }
    res.json({ success: true, message: 'Eliminado correctamente' });
  }),
});

module.exports = crudFactory;
