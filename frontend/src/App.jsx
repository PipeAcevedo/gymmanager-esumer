import { useCallback, useEffect, useState } from 'react';
import { API_URL, apiRequest } from './api.js';
import AdminPanel from './components/AdminPanel.jsx';
import ClientPanel from './components/ClientPanel.jsx';

const emptyData = {
  dashboard: {},
  users: [],
  plans: [],
  memberships: [],
  routines: [],
  exercises: [],
  attendance: [],
};

async function fetchData() {
  const [dashboard, users, plans, memberships, routines, exercises, attendance] = await Promise.all([
    apiRequest('/dashboard'),
    apiRequest('/usuarios'),
    apiRequest('/planes'),
    apiRequest('/membresias'),
    apiRequest('/rutinas'),
    apiRequest('/rutinas/ejercicios'),
    apiRequest('/asistencias?limit=200'),
  ]);
  return { dashboard, users, plans, memberships, routines, exercises, attendance };
}

export default function App() {
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [role, setRole] = useState('administrador');
  const [view, setView] = useState('dashboard');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [notice, setNotice] = useState(null);

  const reloadData = useCallback(async () => {
    const nextData = await fetchData();
    setData(nextData);
    setSelectedUserId((current) => {
      if (current && nextData.users.some((user) => String(user.id) === String(current))) return current;
      return nextData.users[0] ? String(nextData.users[0].id) : '';
    });
  }, []);

  useEffect(() => {
    reloadData()
      .catch((error) => setLoadError(error.message))
      .finally(() => setLoading(false));
  }, [reloadData]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  async function runAction(action, successMessage) {
    try {
      await action();
      await reloadData();
      setNotice({ type: 'success', text: successMessage });
      return true;
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
      return false;
    }
  }

  if (loading) {
    return (
      <main className="center-state">
        <span className="loader" />
        <p>Conectando con GymManager...</p>
        <small>{API_URL}</small>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="center-state">
        <div className="state-icon">!</div>
        <h1>No se pudo cargar GymManager</h1>
        <p className="error-copy">{loadError}</p>
        <button
          className="button button-primary"
          onClick={() => {
            setLoading(true);
            setLoadError('');
            reloadData().catch((error) => setLoadError(error.message)).finally(() => setLoading(false));
          }}
        >
          Reintentar conexión
        </button>
        <small>API configurada: {API_URL}</small>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark">G</span>
          <span>gym<span className="brand-light">manager</span></span>
        </a>
        <div className="topbar-right">
          <span className="connection-indicator"><i /> API conectada</span>
          <label className="role-picker">
            <span>Vista de demostración</span>
            <select
              value={role}
              onChange={(event) => {
                setRole(event.target.value);
                setView('dashboard');
              }}
              aria-label="Seleccionar vista de demostración"
            >
              <option value="administrador">Administrador</option>
              <option value="cliente">Usuario / Cliente</option>
            </select>
          </label>
        </div>
      </header>

      {notice && (
        <div className={`toast toast-${notice.type}`} role="status">
          <span>{notice.type === 'success' ? '✓' : '!'}</span>
          {notice.text}
          <button onClick={() => setNotice(null)} aria-label="Cerrar mensaje">×</button>
        </div>
      )}

      {role === 'administrador' ? (
        <AdminPanel
          data={data}
          view={view}
          setView={setView}
          runAction={runAction}
          selectedUserId={selectedUserId}
        />
      ) : (
        <ClientPanel
          data={data}
          selectedUserId={selectedUserId}
          setSelectedUserId={setSelectedUserId}
        />
      )}
      <footer className="app-footer">GymManager <span>·</span> Proyecto académico de gestión de gimnasio</footer>
    </div>
  );
}
