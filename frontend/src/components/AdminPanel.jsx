import DashboardView from './DashboardView.jsx';
import UsersView from './UsersView.jsx';
import MembershipsView from './MembershipsView.jsx';
import RoutinesView from './RoutinesView.jsx';
import AttendanceView from './AttendanceView.jsx';

const navigation = [
  { id: 'dashboard', label: 'Resumen', icon: '▦' },
  { id: 'users', label: 'Usuarios', icon: '♙' },
  { id: 'memberships', label: 'Planes y membresías', icon: '◇' },
  { id: 'routines', label: 'Rutinas y ejercicios', icon: '▤' },
  { id: 'attendance', label: 'Asistencias', icon: '◷' },
];

const titles = {
  dashboard: ['Panel administrador', 'Resumen general del gimnasio y actividad reciente.'],
  users: ['Usuarios', 'Administra los perfiles y el acceso de tus clientes.'],
  memberships: ['Planes y membresías', 'Organiza los planes y controla sus vencimientos.'],
  routines: ['Rutinas y ejercicios', 'Crea planes de entrenamiento personalizados.'],
  attendance: ['Control de asistencia', 'Registra entradas y consulta los últimos accesos.'],
};

export default function AdminPanel({ data, view, setView, runAction, selectedUserId }) {
  const [title, subtitle] = titles[view] || titles.dashboard;
  const pageProps = { data, runAction, selectedUserId };

  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="sidebar-label">MENÚ PRINCIPAL</div>
        <nav className="side-nav" aria-label="Navegación administrador">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${view === item.id ? 'nav-item-active' : ''}`}
              onClick={() => setView(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {view === item.id && <span className="nav-active-mark" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="note-icon">✦</span>
          <strong>Modo académico</strong>
          <p>Explora los módulos y prueba la gestión del gimnasio.</p>
        </div>
        <div className="sidebar-profile">
          <div className="avatar avatar-dark">GM</div>
          <div><strong>Administrador</strong><small>Panel de gestión</small></div>
          <span className="profile-dots">···</span>
        </div>
      </aside>

      <main className="main-content">
        <div className="page-heading">
          <div>
            <div className="eyebrow">GYMMANAGER <span>/</span> ADMINISTRACIÓN</div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="today-label"><span>◷</span> Vista en tiempo real</div>
        </div>

        {view === 'dashboard' && <DashboardView {...pageProps} setView={setView} />}
        {view === 'users' && <UsersView {...pageProps} />}
        {view === 'memberships' && <MembershipsView {...pageProps} />}
        {view === 'routines' && <RoutinesView {...pageProps} />}
        {view === 'attendance' && <AttendanceView {...pageProps} />}
      </main>
    </div>
  );
}
