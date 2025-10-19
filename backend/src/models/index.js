/**
 * Exportar todos los modelos desde un solo archivo
 * AssetFlow 3.0 - Sistema completo de gestión de activos
 */

const User = require('./User');
const Article = require('./Article');
const Family = require('./Family');
const Client = require('./Client');
const Warehouse = require('./Warehouse');
const Location = require('./Location');
const Stock = require('./Stock');
const Lot = require('./Lot');
const DeliveryNote = require('./DeliveryNote');
const Deposit = require('./Deposit');
const Invoice = require('./Invoice');
const Settings = require('./Settings');

module.exports = {
  User,
  Article,
  Family,
  Client,
  Warehouse,
  Location,
  Stock,
  Lot,
  DeliveryNote,
  Deposit,
  Invoice,
  Settings
};
