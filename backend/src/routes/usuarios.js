const express = require('express');
const { createUser, listUsers, updateUser } = require('../controllers/usuariosController');

const router = express.Router();
router.route('/').get(listUsers).post(createUser);
router.patch('/:id', updateUser);

module.exports = router;
