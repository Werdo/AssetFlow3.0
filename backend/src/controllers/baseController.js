/**
 * Base Controller - Funciones CRUD genéricas reutilizables
 * Reduce duplicación de código en controllers
 */

/**
 * Crear función getAll genérica
 */
const createGetAll = (Model, populateFields = []) => {
  return async (req, res) => {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        active = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const query = {};

      if (active !== '') query.active = active === 'true';
      if (search && Model.schema.path('name')) {
        query.name = { $regex: search, $options: 'i' };
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);
      const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

      let dbQuery = Model.find(query);

      populateFields.forEach(field => {
        dbQuery = dbQuery.populate(field);
      });

      const [items, total] = await Promise.all([
        dbQuery.sort(sort).skip(skip).limit(parseInt(limit)),
        Model.countDocuments(query)
      ]);

      res.json({
        success: true,
        data: {
          items,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / parseInt(limit))
          }
        }
      });
    } catch (error) {
      console.error(`Get${Model.modelName}s error:`, error);
      res.status(500).json({
        success: false,
        message: `Error fetching ${Model.modelName.toLowerCase()}s`,
        error: error.message
      });
    }
  };
};

/**
 * Crear función getById genérica
 */
const createGetById = (Model, populateFields = []) => {
  return async (req, res) => {
    try {
      let query = Model.findById(req.params.id);

      populateFields.forEach(field => {
        query = query.populate(field);
      });

      const item = await query;

      if (!item) {
        return res.status(404).json({
          success: false,
          message: `${Model.modelName} not found`
        });
      }

      res.json({
        success: true,
        data: { [Model.modelName.toLowerCase()]: item }
      });
    } catch (error) {
      console.error(`Get${Model.modelName}ById error:`, error);
      res.status(500).json({
        success: false,
        message: `Error fetching ${Model.modelName.toLowerCase()}`,
        error: error.message
      });
    }
  };
};

/**
 * Crear función create genérica
 */
const createCreate = (Model, populateFields = []) => {
  return async (req, res) => {
    try {
      const item = new Model({
        ...req.body,
        createdBy: req.userId
      });

      await item.save();

      let query = Model.findById(item._id);
      populateFields.forEach(field => {
        query = query.populate(field);
      });

      const populatedItem = await query;

      res.status(201).json({
        success: true,
        message: `${Model.modelName} created successfully`,
        data: { [Model.modelName.toLowerCase()]: populatedItem }
      });
    } catch (error) {
      console.error(`Create${Model.modelName} error:`, error);

      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: `${Model.modelName} with that code/identifier already exists`
        });
      }

      res.status(500).json({
        success: false,
        message: `Error creating ${Model.modelName.toLowerCase()}`,
        error: error.message
      });
    }
  };
};

/**
 * Crear función update genérica
 */
const createUpdate = (Model, populateFields = []) => {
  return async (req, res) => {
    try {
      const item = await Model.findById(req.params.id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: `${Model.modelName} not found`
        });
      }

      Object.keys(req.body).forEach(key => {
        if (req.body[key] !== undefined && key !== 'createdBy') {
          item[key] = req.body[key];
        }
      });

      item.updatedBy = req.userId;
      await item.save();

      let query = Model.findById(item._id);
      populateFields.forEach(field => {
        query = query.populate(field);
      });

      const updatedItem = await query;

      res.json({
        success: true,
        message: `${Model.modelName} updated successfully`,
        data: { [Model.modelName.toLowerCase()]: updatedItem }
      });
    } catch (error) {
      console.error(`Update${Model.modelName} error:`, error);
      res.status(500).json({
        success: false,
        message: `Error updating ${Model.modelName.toLowerCase()}`,
        error: error.message
      });
    }
  };
};

/**
 * Crear función delete genérica (soft delete)
 */
const createDelete = (Model) => {
  return async (req, res) => {
    try {
      const item = await Model.findById(req.params.id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: `${Model.modelName} not found`
        });
      }

      item.active = false;
      item.updatedBy = req.userId;
      await item.save();

      res.json({
        success: true,
        message: `${Model.modelName} deleted successfully`
      });
    } catch (error) {
      console.error(`Delete${Model.modelName} error:`, error);
      res.status(500).json({
        success: false,
        message: `Error deleting ${Model.modelName.toLowerCase()}`,
        error: error.message
      });
    }
  };
};

module.exports = {
  createGetAll,
  createGetById,
  createCreate,
  createUpdate,
  createDelete
};
