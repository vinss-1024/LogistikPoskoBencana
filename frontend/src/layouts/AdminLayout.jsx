import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ADMIN_NAV } from './adminNav';
import { getUserInitials, useAuth } from '../context/AuthContext';

/** Sidebar Admin (desktop, lebar 256px / w-64). */
export function AdminSidebar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const namaAdmin = user?.nama || 'Admin Gudang';
  const initials = getUserInitials(namaAdmin);

  return (
    <aside className="w-64 shrink-0 min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant hidden lg:flex flex-col justify-between">
      <div className="flex flex-col">
        <div className="h-16 px-gutter-lg flex items-center gap-gutter-sm border-b border-light-outline-variant">
          <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>
          </div>
          <span className="font-title text-title-md text-light-on-surface">PoskoLogistik</span>
        </div>
        <nav aria-label="Menu Admin" className="p-gutter-md flex flex-col gap-1">
          {ADMIN_NAV.map((n) => {
            const active = n.match(pathname);
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-gutter-sm px-3 py-2.5 rounded ${
                  active
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{n.icon}</span>
                <span className="font-label text-label-lg">{n.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="p-gutter-md border-t border-light-outline-variant flex items-center gap-gutter-sm">
        <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
          <span className="font-label text-label-sm">{initials}</span>
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-label text-label-lg text-light-on-surface truncate">{namaAdmin}</span>
          <span className="font-body text-body-sm text-light-on-surface-variant">Admin Gudang</span>
        </div>
      </div>
    </aside>
  );
}

/** Layout halaman Admin desktop: Sidebar + Topbar (64px). `left` = breadcrumb/judul di kiri topbar. */
export default function AdminLayout({ left, children, showLogout = true }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const namaAdmin = user?.nama || 'Admin';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-page-margin flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">{left}</div>
          <div className="flex items-center gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-body text-body-md text-light-on-surface hidden sm:inline">{`${namaAdmin} (Admin)`}</span>
              {showLogout && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">logout</span>
                  <span className="font-label text-label-sm">Keluar</span>
                </button>
              )}
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
