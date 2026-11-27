const express = require('express');
const { createPlan, deletePlan, getPlan, listPlans, updatePlan } = require('../controllers/planesController');

const router = express.Router();
router.route('/').get(listPlans).post(createPlan);
router.route('/:id').get(getPlan).put(updatePlan).delete(deletePlan);

module.exports = router;
