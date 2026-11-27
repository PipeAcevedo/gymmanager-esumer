import { useState } from 'react';
import { sendJson } from '../api.js';

const blankExercise = { nombre: '', grupo_muscular: '', descripcion: '' };
const blankRoutine = { nombre: '', descripcion: '', usuario_id: '' };
const blankAssignment = { rutina_id: '', ejercicio_id: '', series: 3, repeticiones: 10, orden: 1 };

export default function RoutinesView({ data, runAction }) {
  const [exerciseForm, setExerciseForm] = useState(blankExercise);
  const [routineForm, setRoutineForm] = useState(blankRoutine);
  const [assignment, setAssignment] = useState(blankAssignment);

  async function createExercise(event) {
    event.preventDefault();
    if (await runAction(() => sendJson('/rutinas/ejercicios', 'POST', exerciseForm), 'Ejercicio creado.')) {
      setExerciseForm(blankExercise);
    }
  }

  async function createRoutine(event) {
    event.preventDefault();
    const body = { ...routineForm, usuario_id: routineForm.usuario_id ? Number(routineForm.usuario_id) : null };
    if (await runAction(() => sendJson('/rutinas', 'POST', body), 'Rutina creada y asignada.')) {
      setRoutineForm(blankRoutine);
    }
  }

  async function assignExercise(event) {
    event.preventDefault();
    const { rutina_id, ...fields } = assignment;
    if (await runAction(
      () => sendJson(`/rutinas/${rutina_id}/ejercicios`, 'POST', {
        ...fields,
        ejercicio_id: Number(fields.ejercicio_id),
        series: Number(fields.series),
        repeticiones: Number(fields.repeticiones),
        orden: Number(fields.orden),
      }),
      'Ejercicio agregado a la rutina.',
    )) {
      setAssignment(blankAssignment);
    }
  }

  const clients = data.users.filter((user) => user.rol === 'cliente');

  return (
    <div className="content-stack">
      <section className="split-grid">
        <article className="card form-card">
          <div className="section-heading"><div><h2>Nuevo ejercicio</h2><p>Amplía el catálogo de entrenamiento.</p></div><span className="section-symbol">＋</span></div>
          <form className="stack-form" onSubmit={createExercise}>
            <label>Nombre<input required value={exerciseForm.nombre} onChange={(e) => setExerciseForm({ ...exerciseForm, nombre: e.target.value })} placeholder="Ej. Sentadilla" /></label>
            <label>Grupo muscular<input required value={exerciseForm.grupo_muscular} onChange={(e) => setExerciseForm({ ...exerciseForm, grupo_muscular: e.target.value })} placeholder="Ej. Piernas" /></label>
            <label>Descripción<input value={exerciseForm.descripcion} onChange={(e) => setExerciseForm({ ...exerciseForm, descripcion: e.target.value })} placeholder="Instrucciones opcionales" /></label>
            <button className="button button-primary" type="submit">＋ Crear ejercicio</button>
          </form>
        </article>

        <article className="card form-card">
          <div className="section-heading"><div><h2>Nueva rutina</h2><p>Asigna una rutina a un cliente.</p></div><span className="section-symbol">▤</span></div>
          <form className="stack-form" onSubmit={createRoutine}>
            <label>Nombre de la rutina<input required value={routineForm.nombre} onChange={(e) => setRoutineForm({ ...routineForm, nombre: e.target.value })} placeholder="Ej. Fuerza - Día A" /></label>
            <label>Descripción<input value={routineForm.descripcion} onChange={(e) => setRoutineForm({ ...routineForm, descripcion: e.target.value })} placeholder="Objetivo o notas" /></label>
            <label>Asignar a cliente<select value={routineForm.usuario_id} onChange={(e) => setRoutineForm({ ...routineForm, usuario_id: e.target.value })}><option value="">Sin asignar todavía</option>{clients.map((user) => <option key={user.id} value={user.id}>{user.nombre} {user.apellido}</option>)}</select></label>
            <button className="button button-primary" type="submit">＋ Crear rutina</button>
          </form>
        </article>
      </section>

      <section className="card form-card">
        <div className="section-heading"><div><h2>Agregar ejercicio a una rutina</h2><p>Indica las series, repeticiones y orden de ejecución.</p></div><span className="section-symbol">↗</span></div>
        <form className="form-grid form-grid-five" onSubmit={assignExercise}>
          <label>Rutina<select required value={assignment.rutina_id} onChange={(e) => setAssignment({ ...assignment, rutina_id: e.target.value })}><option value="">Selecciona una rutina</option>{data.routines.map((routine) => <option key={routine.id} value={routine.id}>{routine.nombre}</option>)}</select></label>
          <label>Ejercicio<select required value={assignment.ejercicio_id} onChange={(e) => setAssignment({ ...assignment, ejercicio_id: e.target.value })}><option value="">Selecciona un ejercicio</option>{data.exercises.map((exercise) => <option key={exercise.id} value={exercise.id}>{exercise.nombre}</option>)}</select></label>
          <label>Series<input required min="1" type="number" value={assignment.series} onChange={(e) => setAssignment({ ...assignment, series: e.target.value })} /></label>
          <label>Repeticiones<input required min="1" type="number" value={assignment.repeticiones} onChange={(e) => setAssignment({ ...assignment, repeticiones: e.target.value })} /></label>
          <label>Orden<input required min="1" type="number" value={assignment.orden} onChange={(e) => setAssignment({ ...assignment, orden: e.target.value })} /></label>
          <div className="form-actions"><button className="button button-primary" disabled={!data.routines.length || !data.exercises.length}>Agregar a la rutina</button></div>
        </form>
      </section>

      <section className="card table-card">
        <div className="section-heading"><div><h2>Rutinas creadas</h2><p>Ejercicios y usuarios asignados.</p></div><span className="count-pill">{data.routines.length} rutinas</span></div>
        {data.routines.length ? <div className="routine-grid">{data.routines.map((routine) => (
          <article className="routine-card" key={routine.id}>
            <div className="routine-card-top"><div className="routine-icon">▤</div><span className="routine-exercise-count">{routine.ejercicios.length} ejercicios</span></div>
            <h3>{routine.nombre}</h3>
            <p>{routine.descripcion || 'Sin descripción.'}</p>
            <div className="routine-client"><span>Asignada a</span><strong>{routine.usuario_nombre ? `${routine.usuario_nombre} ${routine.usuario_apellido}` : 'Sin asignar'}</strong></div>
            {routine.ejercicios.length ? <div className="exercise-list">{routine.ejercicios.map((exercise) => <div className="exercise-row" key={exercise.id}><span>{exercise.nombre}</span><small>{exercise.series} series × {exercise.repeticiones} rep.</small></div>)}</div> : <div className="empty-inline">Aún no tiene ejercicios.</div>}
          </article>
        ))}</div> : <div className="empty-state">Crea una rutina para comenzar.</div>}
      </section>
    </div>
  );
}
