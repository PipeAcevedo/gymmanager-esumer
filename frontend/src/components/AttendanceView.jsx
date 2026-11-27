import { useEffect, useState } from 'react';
import { sendJson } from '../api.js';

export default function AttendanceView({ data, runAction, selectedUserId }) {
  const [userId, setUserId] = useState(selectedUserId || '');

  useEffect(() => {
    setUserId((current) => current || selectedUserId);
  }, [selectedUserId]);

  async function register(event) {
    event.preventDefault();
    await runAction(
      () => sendJson('/asistencias', 'POST', { usuario_id: Number(userId) }),
      'Entrada registrada correctamente con la hora actual.',
    );
  }

  const members = data.users.filter((user) => user.estado === 'activo');

  return (
    <div className="content-stack">
      <section className="attendance-banner">
        <div className="attendance-art"><span>◷</span><i /><i /><i /></div>
        <div className="attendance-copy"><span className="banner-eyebrow">CHECK-IN</span><h2>Registra una entrada</h2><p>Guarda la asistencia de un cliente con la fecha y hora actuales.</p></div>
        <form className="attendance-form" onSubmit={register}>
          <label className="sr-only" htmlFor="attendance-user">Usuario</label>
          <select id="attendance-user" required value={userId} onChange={(e) => setUserId(e.target.value)}><option value="">Selecciona un usuario</option>{members.map((user) => <option key={user.id} value={user.id}>{user.nombre} {user.apellido}</option>)}</select>
          <button className="button button-white" disabled={!members.length}>Registrar entrada <span>→</span></button>
        </form>
      </section>

      <section className="stats-grid attendance-stats">
        <article className="stat-card"><div className="stat-top"><span>Entradas de hoy</span><span className="stat-icon green">◷</span></div><strong className="stat-value">{data.dashboard.asistencias_hoy ?? 0}</strong><small>Registradas hasta ahora</small></article>
        <article className="stat-card"><div className="stat-top"><span>Historial reciente</span><span className="stat-icon violet">▤</span></div><strong className="stat-value">{data.attendance.length}</strong><small>Últimos registros disponibles (máx. 200)</small></article>
      </section>

      <section className="card table-card">
        <div className="section-heading"><div><h2>Historial de asistencia</h2><p>Los registros más recientes primero.</p></div><span className="count-pill">{data.attendance.length} recientes</span></div>
        {data.attendance.length ? <div className="table-scroll"><table><thead><tr><th>USUARIO</th><th>FECHA</th><th>HORA</th><th>REGISTRO</th></tr></thead>
          <tbody>{data.attendance.map((item) => <tr key={item.id}><td><div className="table-person"><div className="avatar avatar-green">{item.nombre?.[0]}{item.apellido?.[0]}</div><div><strong>{item.nombre} {item.apellido}</strong><small>{item.email}</small></div></div></td><td>{new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(item.fecha_hora))}</td><td><strong>{new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' }).format(new Date(item.fecha_hora))}</strong></td><td><span className="status-badge badge-green"><i />Entrada registrada</span></td></tr>)}</tbody>
        </table></div> : <div className="empty-state">No hay asistencias registradas todavía.</div>}
      </section>
    </div>
  );
}
