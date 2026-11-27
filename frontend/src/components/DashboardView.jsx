function formatDate(value, options = { day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat('es', options).format(new Date(value));
}

export default function DashboardView({ data, setView }) {
  const expiredCount = data.memberships.filter((item) => item.estado === 'Vencida').length;
  const activeCount = data.memberships.filter((item) => item.estado === 'Activa').length;
  const expiringCount = data.memberships.filter((item) => item.estado === 'Proxima a vencer').length;
  const dailyCounts = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = date.toDateString();
    const total = data.attendance.filter((item) => new Date(item.fecha_hora).toDateString() === key).length;
    return { date, total };
  });
  const maxAttendance = Math.max(...dailyCounts.map((day) => day.total), 1);
  const cards = [
    { label: 'Usuarios registrados', value: data.users.length, icon: '♙', tone: 'violet', foot: 'Perfiles en el sistema' },
    { label: 'Membresías activas', value: activeCount, icon: '◇', tone: 'green', foot: 'Al día con su plan' },
    { label: 'Próximas a vencer', value: expiringCount, icon: '◷', tone: 'amber', foot: 'Vencen en los próximos 7 días' },
    { label: 'Membresías vencidas', value: expiredCount, icon: '↗', tone: 'rose', foot: 'Requieren renovación' },
    { label: 'Asistencias hoy', value: data.dashboard.asistencias_hoy ?? 0, icon: '◷', tone: 'violet', foot: 'Entradas registradas hoy' },
  ];

  return (
    <>
      <section className="stats-grid dashboard-stats-grid">
        {cards.map((card) => (
          <article className="stat-card" key={card.label}>
            <div className="stat-top"><span>{card.label}</span><span className={`stat-icon ${card.tone}`}>{card.icon}</span></div>
            <strong className="stat-value">{card.value}</strong>
            <small>{card.foot}</small>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="card chart-card">
          <div className="section-heading">
            <div><h2>Asistencias</h2><p>Entradas registradas durante los últimos 7 días</p></div>
            <span className="period-pill">Esta semana</span>
          </div>
          <div className="chart-total"><strong>{data.dashboard.asistencias_hoy ?? 0}</strong><span>asistencias hoy</span></div>
          <div className="bar-chart" aria-label="Asistencias por día de la semana">
            {dailyCounts.map((day) => (
              <div className="bar-column" key={day.date.toISOString()}>
                <span className="bar-value">{day.total || ''}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ height: `${Math.max((day.total / maxAttendance) * 100, day.total ? 12 : 3)}%` }} />
                </div>
                <span className="bar-label">{new Intl.DateTimeFormat('es', { weekday: 'short' }).format(day.date).replace('.', '')}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="card recent-card">
          <div className="section-heading">
            <div><h2>Actividad reciente</h2><p>Últimos accesos al gimnasio</p></div>
            <button className="text-button" onClick={() => setView('attendance')}>Ver todo <span>→</span></button>
          </div>
          {data.dashboard.asistencias_recientes?.length ? (
            <div className="activity-list">
              {data.dashboard.asistencias_recientes.slice(0, 5).map((item) => (
                <div className="activity-row" key={item.id}>
                  <div className="avatar avatar-green">{`${item.nombre?.[0] || ''}${item.apellido?.[0] || ''}`}</div>
                  <div className="activity-person"><strong>{item.nombre} {item.apellido}</strong><small>Entrada registrada</small></div>
                  <time>{formatDate(item.fecha_hora, { hour: '2-digit', minute: '2-digit' })}</time>
                </div>
              ))}
            </div>
          ) : <div className="empty-state compact">Aún no hay asistencias registradas.</div>}
        </article>
      </section>

      <section className="card overview-card">
        <div className="section-heading">
          <div><h2>Tu gimnasio, de un vistazo</h2><p>Indicadores generales de la cuenta</p></div>
        </div>
        <div className="overview-items">
          <div><span className="overview-dot dot-green" /><span>Planes disponibles</span><strong>{data.plans.length}</strong></div>
          <div><span className="overview-dot dot-blue" /><span>Rutinas creadas</span><strong>{data.routines.length}</strong></div>
          <div><span className="overview-dot dot-purple" /><span>Ejercicios en catálogo</span><strong>{data.exercises.length}</strong></div>
          <div><span className="overview-dot dot-orange" /><span>Asistencias hoy</span><strong>{data.dashboard.asistencias_hoy ?? 0}</strong></div>
        </div>
      </section>
    </>
  );
}
