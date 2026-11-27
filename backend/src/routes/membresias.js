const express = require('express');
const { assignMembership, listMemberships } = require('../controllers/membresiasController');

const router = express.Router();
router.route('/').get(listMemberships).post(assignMembership);

module.exports = router;
