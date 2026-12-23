import { createContext, useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ADMIN_NAV } from './adminNav';
import { getUserInitials, useAuth } from '../context/AuthContext';

const DrawerCtx = createContext(() => {});

/** Tombol hamburger di topbar mobile — membuka drawer navigasi Admin. */
export function MenuButton() {
  const open = useContext(DrawerCtx);
  return (
    <button
      type="button"
      aria-label="Buka menu"
      onClick={open}
      className="inline-flex items-center justify-center w-9 h-9 rounded text-light-on-surface-variant hover:bg-light-surface-container shrink-0"
    >
      <span className="material-symbols-outlined text-[22px]">menu</span>
    </button>
  );
}

function Drawer({ onClose, onLogout }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const namaAdmin = user?.nama || 'Admin Gudang';
  const initials = getUserInitials(namaAdmin);

  return (
    <div className="fixed inset-0 z-50 bg-light-scrim/30 flex">
      <aside className="w-72 max-w-[82vw] min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between">
        <div className="flex flex-col">
          <div className="h-14 px-4 flex items-center justify-between border-b border-light-outline-variant">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
              </div>
              <span className="font-title text-title-md text-light-on-surface">PoskoLogistik</span>
            </div>
            <button
              type="button"
              aria-label="Tutup menu"
              onClick={onClose}
              className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
          <nav aria-label="Menu Admin" className="p-3 flex flex-col gap-1">
            {ADMIN_NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded ${
                  n.match(pathname)
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{n.icon}</span>
                <span className="font-label text-label-lg">{n.label}</span>
              </Link>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t border-light-outline-variant flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="font-label text-label-sm">{initials}</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-lg text-light-on-surface truncate">{namaAdmin}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Admin Gudang</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            aria-label="Keluar"
            className="p-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </aside>
      <div className="flex-1" onClick={onClose} />
    </div>
  );
}

/** Layout Admin mobile: topbar 56px (+ drawer navigasi). `left` = hamburger/tombol kembali + judul. */
export default function AdminMobileLayout({ left, children }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <DrawerCtx.Provider value={() => setOpen(true)}>
      <div className="min-h-screen flex flex-col">
        {open && <Drawer onClose={() => setOpen(false)} onLogout={handleLogout} />}
        <header className="h-14 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2 min-w-0">{left}</div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
              <span className="font-label text-label-sm">Keluar</span>
            </button>
          </div>
        </header>
        {children}
      </div>
    </DrawerCtx.Provider>
  );
}
