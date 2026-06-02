import { NavLink, useNavigate } from 'react-router-dom';
import icons from './Icons';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: icons.dashboard },
  { to: '/supplier', label: 'Supplier', icon: icons.supplier },
  { to: '/shipment', label: 'Shipment', icon: icons.shipment },
  { to: '/delivery', label: 'Delivery', icon: icons.delivery },
  { to: '/reports', label: 'Reports', icon: icons.reports },
];

export default function Sidebar({ open, setOpen }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
      isActive ? 'bg-white/20 text-white font-semibold' : 'text-white/80 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-blue-900 text-white flex flex-col transform transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="p-5 border-b border-white/20">
          <h1 className="text-xl font-bold tracking-tight">SupplyNet</h1>
          <p className="text-xs text-white/60 mt-0.5">Supply Chain Management</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>
              {l.icon('w-5 h-5')}
              <span>{l.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/20">
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-white/80 hover:bg-white/10 hover:text-white w-full transition-colors">
            {icons.logout('w-5 h-5')}
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
