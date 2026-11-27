import { useState } from 'react';
import { sendJson } from '../api.js';

const initialForm = { nombre: '', apellido: '', email: '', telefono: '', rol: 'cliente' };

export default function UsersView({ data, runAction }) {
  const [form, setForm] = useState(initialForm);

  async function submit(event) {
    event.preventDefault();
    const saved = await runAction(
      () => sendJson('/usuarios', 'POST', form),
      'Usuario registrado correctamente.',
    );
    if (saved) setForm(initialForm);
  }

  function updateUser(id, field, value) {
    return runAction(() => sendJson(`/usuarios/${id}`, 'PATCH', { [field]: value }), 'Usuario actualizado.');
  }

  return (
    <div className="content-stack">
      <section className="card form-card">
        <div className="section-heading"><div><h2>Registrar usuario</h2><p>Agrega un nuevo perfil al gimnasio.</p></div><span className="section-symbol">＋</span></div>
        <form className="form-grid form-grid-five" onSubmit={submit}>
          <label>Nombre<input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej. Camila" /></label>
          <label>Apellido<input required value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} placeholder="Ej. Rojas" /></label>
          <label>Correo electrónico<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="correo@ejemplo.com" /></label>
          <label>Teléfono<input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} placeholder="Opcional" /></label>
          <label>Rol<select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}><option value="cliente">Cliente</option><option value="entrenador">Entrenador</option><option value="administrador">Administrador</option></select></label>
          <div className="form-actions"><button className="button button-primary" type="submit">＋ Registrar usuario</button></div>
        </form>
      </section>

      <section className="card table-card">
        <div className="section-heading"><div><h2>Directorio de usuarios</h2><p>{data.users.length} perfiles registrados</p></div><span className="count-pill">{data.users.length} usuarios</span></div>
        {data.users.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>USUARIO</th><th>CONTACTO</th><th>ROL</th><th>ESTADO</th><th>REGISTRO</th></tr></thead>
              <tbody>
                {data.users.map((user) => (
                  <tr key={user.id}>
                    <td><div className="table-person"><div className="avatar avatar-purple">{user.nombre[0]}{user.apellido[0]}</div><div><strong>{user.nombre} {user.apellido}</strong><small>{user.email}</small></div></div></td>
                    <td>{user.telefono || <span className="muted">Sin teléfono</span>}</td>
                    <td><select className="inline-select" aria-label={`Rol de ${user.nombre}`} value={user.rol} onChange={(e) => updateUser(user.id, 'rol', e.target.value)}><option value="administrador">Administrador</option><option value="entrenador">Entrenador</option><option value="cliente">Cliente</option></select></td>
                    <td><select className={`inline-select status-select ${user.estado === 'activo' ? 'status-active' : 'status-inactive'}`} aria-label={`Estado de ${user.nombre}`} value={user.estado} onChange={(e) => updateUser(user.id, 'estado', e.target.value)}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></td>
                    <td>{new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(user.creado_en))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="empty-state">Todavía no hay usuarios registrados.</div>}
      </section>
    </div>
  );
}
