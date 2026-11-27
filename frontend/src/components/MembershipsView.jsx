import { useEffect, useState } from 'react';
import { apiRequest, sendJson } from '../api.js';

const blankPlan = { nombre: '', descripcion: '', precio: '', duracion_dias: '' };
const blankMembership = { usuario_id: '', plan_id: '', fecha_inicio: new Date().toISOString().slice(0, 10) };

function showDate(value) {
  if (typeof value !== 'string' || !value.trim()) return '—';

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return '—';

  return new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(date);
}

function statusClass(status) {
  if (status === 'Activa') return 'badge-green';
  if (status === 'Proxima a vencer') return 'badge-amber';
  return 'badge-rose';
}

export default function MembershipsView({ data, runAction, selectedUserId }) {
  const [planForm, setPlanForm] = useState(blankPlan);
  const [editingPlanId, setEditingPlanId] = useState('');
  const [membershipForm, setMembershipForm] = useState({ ...blankMembership, usuario_id: selectedUserId });

  useEffect(() => {
    setMembershipForm((current) => ({ ...current, usuario_id: current.usuario_id || selectedUserId }));
  }, [selectedUserId]);

  function editPlan(plan) {
    setEditingPlanId(String(plan.id));
    setPlanForm({
      nombre: plan.nombre,
      descripcion: plan.descripcion || '',
      precio: plan.precio,
      duracion_dias: plan.duracion_dias,
    });
  }

  async function savePlan(event) {
    event.preventDefault();
    const path = editingPlanId ? `/planes/${editingPlanId}` : '/planes';
    const method = editingPlanId ? 'PUT' : 'POST';
    const saved = await runAction(
      () => sendJson(path, method, { ...planForm, precio: Number(planForm.precio), duracion_dias: Number(planForm.duracion_dias) }),
      editingPlanId ? 'Plan actualizado correctamente.' : 'Plan creado correctamente.',
    );
    if (saved) {
      setPlanForm(blankPlan);
      setEditingPlanId('');
    }
  }

  async function deletePlan(plan) {
    if (!window.confirm(`¿Eliminar el plan "${plan.nombre}"?`)) return;
    await runAction(() => fetchPlanDelete(plan.id), 'Plan eliminado.');
  }

  async function fetchPlanDelete(id) {
    return apiRequest(`/planes/${id}`, { method: 'DELETE' });
  }

  async function assignMembership(event) {
    event.preventDefault();
    const saved = await runAction(
      () => sendJson('/membresias', 'POST', {
        ...membershipForm,
        usuario_id: Number(membershipForm.usuario_id),
        plan_id: Number(membershipForm.plan_id),
      }),
      'Membresía asignada; fechas y estado calculados.',
    );
    if (saved) setMembershipForm({ ...blankMembership, usuario_id: selectedUserId });
  }

  const customers = data.users.filter((user) => user.rol === 'cliente');

  return (
    <div className="content-stack">
      <section className="card form-card">
        <div className="section-heading"><div><h2>{editingPlanId ? 'Editar plan' : 'Crear un plan'}</h2><p>Define el nombre, precio y duración de cada membresía.</p></div><span className="section-symbol">◇</span></div>
        <form className="form-grid form-grid-five" onSubmit={savePlan}>
          <label>Nombre del plan<input required value={planForm.nombre} onChange={(e) => setPlanForm({ ...planForm, nombre: e.target.value })} placeholder="Ej. Mensual" /></label>
          <label>Descripción<input value={planForm.descripcion} onChange={(e) => setPlanForm({ ...planForm, descripcion: e.target.value })} placeholder="Qué incluye" /></label>
          <label>Precio<input required min="0" step="0.01" type="number" value={planForm.precio} onChange={(e) => setPlanForm({ ...planForm, precio: e.target.value })} placeholder="0.00" /></label>
          <label>Duración (días)<input required min="1" type="number" value={planForm.duracion_dias} onChange={(e) => setPlanForm({ ...planForm, duracion_dias: e.target.value })} placeholder="30" /></label>
          <div className="form-actions"><button className="button button-primary" type="submit">{editingPlanId ? 'Guardar cambios' : '＋ Crear plan'}</button>{editingPlanId && <button className="button button-quiet" type="button" onClick={() => { setEditingPlanId(''); setPlanForm(blankPlan); }}>Cancelar</button>}</div>
        </form>
      </section>

      <section className="card table-card">
        <div className="section-heading"><div><h2>Planes disponibles</h2><p>Actualiza o elimina los planes del gimnasio.</p></div><span className="count-pill">{data.plans.length} planes</span></div>
        {data.plans.length ? (
          <div className="table-scroll"><table><thead><tr><th>PLAN</th><th>PRECIO</th><th>DURACIÓN</th><th>DESCRIPCIÓN</th><th>ACCIONES</th></tr></thead>
            <tbody>{data.plans.map((plan) => <tr key={plan.id}><td><strong>{plan.nombre}</strong></td><td>${Number(plan.precio).toFixed(2)}</td><td>{plan.duracion_dias} días</td><td>{plan.descripcion || <span className="muted">—</span>}</td><td><div className="row-actions"><button className="small-button" onClick={() => editPlan(plan)}>Editar</button><button className="small-button danger-text" onClick={() => deletePlan(plan)}>Eliminar</button></div></td></tr>)}</tbody>
          </table></div>
        ) : <div className="empty-state">Crea el primer plan con el formulario.</div>}
      </section>

      <section className="card form-card">
        <div className="section-heading"><div><h2>Asignar membresía</h2><p>La fecha de vencimiento y el estado se calculan automáticamente.</p></div><span className="section-symbol">＋</span></div>
        <form className="form-grid form-grid-four" onSubmit={assignMembership}>
          <label>Usuario cliente<select required value={membershipForm.usuario_id} onChange={(e) => setMembershipForm({ ...membershipForm, usuario_id: e.target.value })}><option value="">Selecciona un usuario</option>{customers.map((user) => <option key={user.id} value={user.id}>{user.nombre} {user.apellido}</option>)}</select></label>
          <label>Plan<select required value={membershipForm.plan_id} onChange={(e) => setMembershipForm({ ...membershipForm, plan_id: e.target.value })}><option value="">Selecciona un plan</option>{data.plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.nombre} · ${Number(plan.precio).toFixed(2)}</option>)}</select></label>
          <label>Fecha de inicio<input required type="date" value={membershipForm.fecha_inicio} onChange={(e) => setMembershipForm({ ...membershipForm, fecha_inicio: e.target.value })} /></label>
          <div className="form-actions"><button className="button button-primary" type="submit" disabled={!customers.length || !data.plans.length}>Asignar membresía</button></div>
        </form>
      </section>

      <section className="card table-card">
        <div className="section-heading"><div><h2>Membresías de clientes</h2><p>Fechas de vigencia y estado actual.</p></div><span className="count-pill">{data.memberships.length} registros</span></div>
        {data.memberships.length ? <div className="table-scroll"><table><thead><tr><th>CLIENTE</th><th>PLAN</th><th>INICIO</th><th>VENCIMIENTO</th><th>ESTADO</th></tr></thead>
          <tbody>{data.memberships.map((item) => <tr key={item.id}><td><div className="table-person"><div className="avatar avatar-green">{item.nombre?.[0]}{item.apellido?.[0]}</div><div><strong>{item.nombre} {item.apellido}</strong><small>{item.email}</small></div></div></td><td>{item.plan_nombre}</td><td>{showDate(item.fecha_inicio)}</td><td>{showDate(item.fecha_fin)}</td><td><span className={`status-badge ${statusClass(item.estado)}`}><i />{item.estado === 'Proxima a vencer' ? 'Próxima a vencer' : item.estado}</span></td></tr>)}</tbody>
        </table></div> : <div className="empty-state">Todavía no hay membresías. Asigna un plan a un cliente.</div>}
      </section>
    </div>
  );
}
