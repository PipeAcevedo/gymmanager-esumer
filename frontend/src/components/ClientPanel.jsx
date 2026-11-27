function formatDate(value, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!value) return 'Sin registro';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return new Intl.DateTimeFormat('es', options).format(date);
}

export default function ClientPanel({ data, selectedUserId, setSelectedUserId }) {
  const user = data.users.find((item) => String(item.id) === String(selectedUserId));
  const memberships = data.memberships
    .filter((item) => String(item.usuario_id) === String(selectedUserId))
    .sort((a, b) => new Date(b.fecha_fin) - new Date(a.fecha_fin));
  const membership = memberships[0];
  const routines = data.routines.filter((item) => String(item.usuario_id) === String(selectedUserId));
  const attendance = data.attendance.filter((item) => String(item.usuario_id) === String(selectedUserId));

  return (
    <main className="client-main">
      <div className="client-heading">
        <div><div className="eyebrow">GYMMANAGER <span>/</span> MI ESPACIO</div><h1>¡Hola{user ? `, ${user.nombre}` : ''}! <span>✦</span></h1><p>Tu actividad y plan de entrenamiento, en un solo lugar.</p></div>
        <label className="client-selector"><span>Consultar perfil</span><select value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}><option value="">Selecciona un usuario</option>{data.users.map((item) => <option key={item.id} value={item.id}>{item.nombre} {item.apellido} · {item.rol}</option>)}</select></label>
      </div>

      {!user ? <div className="card empty-state">No hay usuarios registrados para consultar.</div> : (
        <>
          <section className="client-profile card">
            <div className="avatar avatar-large avatar-purple">{user.nombre[0]}{user.apellido[0]}</div>
            <div className="profile-details"><span className="eyebrow">MI PERFIL</span><h2>{user.nombre} {user.apellido}</h2><p>{user.email}{user.telefono ? ` · ${user.telefono}` : ''}</p></div>
            <span className={`status-badge ${user.estado === 'activo' ? 'badge-green' : 'badge-rose'}`}><i />{user.estado === 'activo' ? 'Usuario activo' : 'Usuario inactivo'}</span>
          </section>

          <section className="client-summary-grid">
            <article className="client-membership-card">
              <div className="membership-card-top"><span className="membership-glyph">◇</span><span className={`status-badge ${membership?.estado === 'Activa' ? 'badge-green' : membership?.estado === 'Proxima a vencer' ? 'badge-amber' : 'badge-rose'}`}><i />{membership?.estado === 'Proxima a vencer' ? 'Próxima a vencer' : membership?.estado || 'Sin membresía'}</span></div>
              <span className="banner-eyebrow">MI MEMBRESÍA</span>
              <h2>{membership?.plan_nombre || 'Aún no tienes un plan'}</h2>
              <p>{membership ? `Vigente del ${formatDate(membership.fecha_inicio, { day: 'numeric', month: 'short' })} al ${formatDate(membership.fecha_fin, { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Consulta con el administrador para asignar un plan.'}</p>
              {membership && <div className="membership-dates"><div><span>Fecha de inicio</span><strong>{formatDate(membership.fecha_inicio)}</strong></div><div><span>Vencimiento</span><strong>{formatDate(membership.fecha_fin)}</strong></div></div>}
            </article>
            <article className="client-attendance-card card">
              <div className="client-attendance-icon">◷</div><span className="eyebrow">ASISTENCIAS</span><strong className="client-attendance-number">{attendance.length}</strong><p>registros recientes en tu historial</p>
            </article>
          </section>

          <section className="client-section">
            <div className="section-heading"><div><h2>Mi rutina de entrenamiento</h2><p>Ejercicios asignados para ti.</p></div><span className="count-pill">{routines.length} rutinas</span></div>
            {routines.length ? <div className="routine-grid">{routines.map((routine) => <article className="routine-card" key={routine.id}><div className="routine-card-top"><div className="routine-icon">▤</div><span className="routine-exercise-count">{routine.ejercicios.length} ejercicios</span></div><h3>{routine.nombre}</h3><p>{routine.descripcion || 'Rutina personalizada.'}</p>{routine.ejercicios.length ? <div className="exercise-list">{routine.ejercicios.map((exercise) => <div className="exercise-row" key={exercise.id}><span>{exercise.nombre}</span><small>{exercise.series} series × {exercise.repeticiones} rep.</small></div>)}</div> : <div className="empty-inline">Tu rutina aún no tiene ejercicios.</div>}</article>)}</div> : <div className="card empty-state">Todavía no tienes rutinas asignadas.</div>}
          </section>

          <section className="client-section">
            <div className="section-heading"><div><h2>Mi historial de asistencia</h2><p>Tus últimas visitas registradas.</p></div></div>
            {attendance.length ? <div className="card client-history">{attendance.slice(0, 10).map((item) => <div className="history-row" key={item.id}><div className="history-check">✓</div><div><strong>Entrada al gimnasio</strong><small>{formatDate(item.fecha_hora)}</small></div><time>{formatDate(item.fecha_hora, { hour: '2-digit', minute: '2-digit' })}</time></div>)}</div> : <div className="card empty-state">Aún no hay visitas en tu historial.</div>}
          </section>
        </>
      )}
    </main>
  );
}
