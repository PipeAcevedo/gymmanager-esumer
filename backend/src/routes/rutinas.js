const express = require('express');
const {
  addExerciseToRoutine,
  createExercise,
  createRoutine,
  listExercises,
  listRoutines,
} = require('../controllers/rutinasController');

const router = express.Router();
router.get('/ejercicios', listExercises);
router.post('/ejercicios', createExercise);
router.route('/').get(listRoutines).post(createRoutine);
router.post('/:id/ejercicios', addExerciseToRoutine);

module.exports = router;
