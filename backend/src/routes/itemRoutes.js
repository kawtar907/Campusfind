const express = require('express');
const { createItem, listItems, updateItem, returnItem, deleteItem } = require('../controllers/itemController');

const router = express.Router();

router.post('/', createItem);
router.get('/', listItems);
router.patch('/:id/return', returnItem);
router.patch('/:id', updateItem);
router.delete('/:id', deleteItem);

module.exports = router;