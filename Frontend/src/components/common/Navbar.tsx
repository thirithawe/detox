import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  LogOut,
  LayoutDashboard,
  Package,
  Settings,
  Globe,
} from 'lucide-react';
import { AquaBloomLogo } from '../../assets/AquaBloomLogo';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useSettings } from '../../hooks/useSettings';
import { NotificationBell } from './NotificationBell';
import { Avatar } from './Avatar';

export function Navbar() {
  const { isAuthenticated, isAdmin, isCustomer, user, logout } = useAuth();
  const { cart, resetLocalCart } = useCart();
  const { settings, updateSettings, t } = useSettings();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    resetLocalCart();
    navigate('/login');
  };

  const toggleLanguage = () => {
    updateSettings({ language: settings.language === 'my' ? 'en' : 'my' }).catch(() => {});
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition px-3 py-1.5 rounded-lg ${
      isActive
        ? 'bg-[#1B5E3B]/10 text-[#1B5E3B]'
        : 'text-[#183B2B]/80 hover:text-[#1B5E3B] hover:bg-[#1B5E3B]/5'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#1B5E3B]/10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link to="/">
          <AquaBloomLogo size="sm" />
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          <NavLink to="/" end className={navLinkClass}>
            {t('navHome')}
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            {t('navProducts')}
          </NavLink>
          {isCustomer && (
            <NavLink to="/orders" className={navLinkClass}>
              {t('navMyOrders')}
            </NavLink>
          )}
          {isAuthenticated && (
            <NavLink to="/settings" className={navLinkClass}>
              {t('navSettings')}
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              {t('navAdminDashboard')}
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            title="Switch English / Myanmar"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F8F7EF] border border-[#1B5E3B]/15 text-xs font-bold text-[#183B2B] hover:border-[#1B5E3B] transition"
          >
            <Globe className="w-3.5 h-3.5 text-[#1B5E3B]" />
            <span>{settings.language === 'my' ? 'MM' : 'EN'}</span>
          </button>

          {isCustomer && (
            <Link
              to="/cart"
              className="relative p-2 rounded-xl text-[#183B2B] hover:bg-[#1B5E3B]/10 transition"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cart.totalQuantity > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1B5E3B] text-white text-[10px] font-bold flex items-center justify-center">
                  {cart.totalQuantity}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated && <NotificationBell />}

          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 pl-2 border-l border-[#1B5E3B]/15">
              {isCustomer && (
                <Link
                  to="/orders"
                  className="md:hidden p-2 rounded-xl text-[#183B2B] hover:bg-[#1B5E3B]/10"
                  title={t('navMyOrders')}
                >
                  <Package className="w-5 h-5" />
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E9D85A] text-[#183B2B] text-xs font-bold hover:brightness-95 transition"
                >
                  <LayoutDashboard className="w-4 h-4" /> {t('adminDashboard')}
                </Link>
              )}
              <Link
                to="/settings"
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#F8F7EF] hover:opacity-90 text-xs font-semibold text-[#183B2B] transition"
                title={t('navSettings')}
              >
                <Avatar src={user?.profileImage} name={user?.name} size="sm" />
                <span className="hidden sm:inline max-w-[100px] truncate">{user?.name}</span>
                <Settings className="w-3.5 h-3.5 text-[#1B5E3B]" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title={t('navLogout')}
                className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#1B5E3B] hover:bg-[#1B5E3B]/10 transition"
              >
                {t('navLogin')}
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1B5E3B] text-white hover:opacity-90 transition shadow-sm"
              >
                {t('navRegister')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
