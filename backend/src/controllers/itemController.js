const mongoose = require('mongoose');
const Item = require('../models/Item');
const { CATEGORIES, TYPES, STATUSES, isPlainObject, validateFields } = require('../utils/validators');

const CREATE_FIELDS = ['title', 'description', 'type', 'category', 'location', 'eventDate'];
const EDIT_FIELDS = ['title', 'description', 'category', 'location', 'eventDate'];

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// POST /api/items
exports.createItem = async (req, res, next) => {
  try {
    if (!isPlainObject(req.body)) return res.status(400).json({ message: 'Corps invalide' });

    const unknown = Object.keys(req.body).filter((k) => !CREATE_FIELDS.includes(k));
    if (unknown.length) {
      return res.status(400).json({ message: `Champs interdits : ${unknown.join(', ')}` });
    }
    const missing = CREATE_FIELDS.filter((k) => !(k in req.body));
    if (missing.length) {
      return res.status(400).json({ message: `Champs manquants : ${missing.join(', ')}` });
    }

    const { errors, values } = validateFields(req.body, CREATE_FIELDS);
    if (errors.length) return res.status(400).json({ message: errors.join(' ; ') });

    const item = await Item.create(values);
    res.status(201).json(item);
  } catch (err) { next(err); }
};

// GET /api/items
exports.listItems = async (req, res, next) => {
  try {
    const { type, category, status, search, ...others } = req.query;
    if (Object.keys(others).length) {
      return res.status(400).json({ message: 'Filtre inconnu' });
    }

    const filter = {};
    if (type !== undefined) {
      if (!TYPES.includes(type)) return res.status(400).json({ message: 'type invalide' });
      filter.type = type;
    }
    if (category !== undefined) {
      if (!CATEGORIES.includes(category)) return res.status(400).json({ message: 'category invalide' });
      filter.category = category;
    }
    if (status !== undefined) {
      if (!STATUSES.includes(status)) return res.status(400).json({ message: 'status invalide' });
      filter.status = status;
    }
    if (search !== undefined) {
      if (typeof search !== 'string') return res.status(400).json({ message: 'search invalide' });
      if (search.trim()) filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (err) { next(err); }
};

// PATCH /api/items/:id
exports.updateItem = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Identifiant invalide' });
    }
    if (!isPlainObject(req.body)) return res.status(400).json({ message: 'Corps invalide' });

    const forbidden = Object.keys(req.body).filter((k) => !EDIT_FIELDS.includes(k));
    if (forbidden.length) {
      return res.status(400).json({ message: `Champs non modifiables : ${forbidden.join(', ')}` });
    }

    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Annonce introuvable' });
    if (item.status !== 'actif') return res.status(409).json({ message: 'Annonce déjà restituée' });

    const { errors, values } = validateFields(req.body, EDIT_FIELDS);
    if (errors.length) return res.status(400).json({ message: errors.join(' ; ') });

    Object.assign(item, values);
    await item.save();
    res.status(200).json(item);
  } catch (err) { next(err); }
};

// PATCH /api/items/:id/return
exports.returnItem = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Identifiant invalide' });
    }
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Annonce introuvable' });
    if (item.status === 'restitue') return res.status(409).json({ message: 'Objet déjà restitué' });

    item.status = 'restitue';
    item.returnedAt = new Date();
    await item.save();
    res.status(200).json(item);
  } catch (err) { next(err); }
};

// DELETE /api/items/:id
exports.deleteItem = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Identifiant invalide' });
    }
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Annonce introuvable' });
    if (item.status === 'actif') {
      return res.status(409).json({ message: "Restituez l'objet avant de supprimer l'annonce" });
    }
    await item.deleteOne();
    res.status(204).send();
  } catch (err) { next(err); }
};