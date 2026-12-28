import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Droplets,
  Tags,
  ShoppingBag,
  Users,
  FileBarChart,
  Settings,
  LogOut,
  Store,
  Menu,
  X,
  Globe,
  type LucideIcon,
} from 'lucide-react';
import { AquaBloomLogo } from '../assets/AquaBloomLogo';
import { NotificationBell } from '../components/common/NotificationBell';
import { ToastBanner } from '../components/common/ToastBanner';
import { Avatar } from '../components/common/Avatar';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../hooks/useSettings';

interface AdminNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { settings, updateSettings, t } = useSettings();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: AdminNavItem[] = [
    { to: '/admin', label: t('adminDashboard'), icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: t('adminProducts'), icon: Droplets },
    { to: '/admin/categories', label: t('adminCategories'), icon: Tags },
    { to: '/admin/orders', label: t('adminOrders'), icon: ShoppingBag },
    { to: '/admin/customers', label: t('adminCustomers'), icon: Users },
    { to: '/admin/reports', label: t('adminReports'), icon: FileBarChart },
    { to: '/admin/settings', label: t('adminSettings'), icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleLanguage = () => {
    updateSettings({ language: settings.language === 'my' ? 'en' : 'my' }).catch(() => {});
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
      isActive
        ? 'bg-[#E9D85A] text-[#183B2B] shadow-sm'
        : 'text-white/85 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <div className="min-h-screen flex bg-[#F8F7EF]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#1B5E3B] text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <AquaBloomLogo light size="sm" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={linkClass}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white/80 hover:bg-white/10 transition"
          >
            <Store className="w-4 h-4" /> {t('viewCustomerStore')}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-200 hover:bg-rose-500/20 transition"
          >
            <LogOut className="w-4 h-4" /> {t('navLogout')}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#1B5E3B]/10 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#183B2B] hover:bg-[#1B5E3B]/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-sm sm:text-base font-bold text-[#183B2B]">
              {t('adminPortal')}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F8F7EF] border border-[#1B5E3B]/15 text-xs font-bold text-[#183B2B] hover:border-[#1B5E3B] transition"
            >
              <Globe className="w-3.5 h-3.5 text-[#1B5E3B]" />
              <span>{settings.language === 'my' ? 'MM' : 'EN'}</span>
            </button>
            <NotificationBell />
            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F8F7EF] border border-[#1B5E3B]/10 text-xs font-semibold text-[#183B2B] hover:opacity-90"
            >
              <Avatar src={user?.profileImage} name={user?.name} size="sm" />
              <span className="hidden sm:inline">{user?.name}</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <ToastBanner />
    </div>
  );
}
