import { useEffect, useRef, useState } from 'react';
import {
  Bike,
  ClipboardList,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  ReceiptText,
  ShoppingBag,
  Store,
  Tag,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../redux/authSlice';
import { loadCart } from '../redux/cartSlice';
import { getPostLoginPath } from '../utils/authNavigation';
import ThemeToggle from './ThemeToggle';

const roleLabels = {
  customer: 'Customer',
  restaurant: 'Restaurant Owner',
  delivery: 'Delivery Partner',
  admin: 'Admin',
};

// Only links to pages that currently exist; new links are added as each role step is built.
const roleLinks = {
  customer: [
    { label: 'Home', to: '/customer/dashboard', icon: Home },
    { label: 'Restaurants', to: '/restaurants', icon: Store },
    { label: 'Cart', to: '/cart', icon: ShoppingBag, showCartBadge: true },
    { label: 'My Orders', to: '/orders', icon: ReceiptText },
    { label: 'Addresses', to: '/addresses', icon: MapPin },
  ],
  restaurant: [
    { label: 'New Orders', to: '/restaurant/orders', icon: ClipboardList },
    { label: 'Menu', to: '/restaurant/foods', icon: UtensilsCrossed },
    { label: 'My Restaurant', to: '/restaurant/dashboard', icon: Store },
  ],
  delivery: [
    { label: 'Current Delivery', to: '/delivery/dashboard', icon: Bike },
    { label: 'History', to: '/delivery/dashboard?view=completed', icon: History },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Users', to: '/admin/dashboard?tab=Users', icon: Users },
    { label: 'Restaurants', to: '/admin/dashboard?tab=Restaurants', icon: Store },
    { label: 'Orders', to: '/admin/dashboard?tab=Orders', icon: ClipboardList },
    { label: 'Coupons', to: '/admin/dashboard?tab=Coupons', icon: Tag },
  ],
};

function isLinkActive(location, to) {
  const [path, query] = to.split('?');
  if (location.pathname !== path) {
    return path !== '/' && location.pathname.startsWith(`${path}/`);
  }

  if (!query) {
    if (path === '/delivery/dashboard') {
      const view = new URLSearchParams(location.search).get('view');
      return !view || view === 'current';
    }
    return !location.search;
  }

  const [key, value] = query.split('=');
  return new URLSearchParams(location.search).get(key) === value;
}

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'U'
  );
}

export const HIDDEN_SIDEBAR_PATHS = ['/', '/login', '/register'];

function SideMenu() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.cart?.items || []);
  const cartLoaded = useSelector((state) => state.cart.loaded);
  const drawerRef = useRef(null);
  const scrollerRef = useRef(null);
  const sheetRef = useRef(null);
  const isClosingRef = useRef(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    const wrapper = document.querySelector('.lg\\:pl-64');
    if (wrapper) {
      wrapper.style.paddingLeft = collapsed ? '0px' : '';
    }
    return () => {
      document.body.classList.remove('sidebar-collapsed');
      const w = document.querySelector('.lg\\:pl-64');
      if (w) w.style.paddingLeft = '';
    };
  }, [collapsed]);

  const shouldHide = !user || HIDDEN_SIDEBAR_PATHS.includes(location.pathname);

  useEffect(() => {
    if (user?.role === 'customer' && !cartLoaded) {
      dispatch(loadCart());
    }
  }, [cartLoaded, dispatch, user]);

  useEffect(() => {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (shouldHide || !drawer || !scroller || !sheet) {
      return undefined;
    }

    const visibleThreshold = 1 / Math.max(window.innerWidth, 1);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && drawer.open) {
          drawer.close();
          isClosingRef.current = false;
          setIsDrawerOpen(false);
        } else if (entry.intersectionRatio === 1) {
          isClosingRef.current = false;
          setIsDrawerOpen(true);
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] },
    );
    observer.observe(sheet);

    function handleScrollFallback() {
      const sheetWidth = sheet.offsetWidth || 1;
      const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / sheetWidth));
      drawer.style.setProperty('--drawer-backdrop', String(ratio));
    }

    const supportsScrollTimeline =
      typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()');
    if (!supportsScrollTimeline) {
      scroller.addEventListener('scroll', handleScrollFallback, { passive: true });
    }

    return () => {
      observer.disconnect();
      if (!supportsScrollTimeline) {
        scroller.removeEventListener('scroll', handleScrollFallback);
      }
    };
  }, [shouldHide]);

  useEffect(() => {
    if (drawerRef.current?.open) {
      drawerRef.current.close();
      isClosingRef.current = false;
      setIsDrawerOpen(false);
    }
  }, [location.pathname, location.search]);

  if (shouldHide) {
    return null;
  }

  const roleLabel = roleLabels[user.role] || user.role;
  const links = roleLinks[user.role] || [];
  const cartCount =
    user.role === 'customer'
      ? cartItems.reduce((total, item) => total + Number(item.quantity || 0), 0)
      : 0;

  function handleLogout() {
    if (drawerRef.current?.open) {
      drawerRef.current.close();
    }
    dispatch(logout());
    navigate('/login', { replace: true });
  }

  async function openDrawer() {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller || drawer.open) return;

    isClosingRef.current = false;
    drawer.showModal();

    const supportsInitialTarget =
      typeof CSS !== 'undefined' &&
      CSS.supports('scroll-initial-target', 'nearest');

    if (!supportsInitialTarget) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    }

    scroller.scrollTo({ left: 0, behavior: 'auto' });
  }

  function closeDrawer() {
    const drawer = drawerRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller || !drawer.open || isClosingRef.current) return;

    isClosingRef.current = true;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
  }

  function handleDialogClick(event) {
    if (sheetRef.current && !sheetRef.current.contains(event.target)) {
      closeDrawer();
    }
  }

  function handleDialogCancel(event) {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  }

  function renderSidebarContent(isMobile = false) {
    return (
      <div className="flex h-full flex-col">
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <Link
            to={getPostLoginPath(user.role)}
            onClick={isMobile ? closeDrawer : undefined}
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-950 dark:text-white"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
              <UtensilsCrossed size={18} />
            </span>
            <span>
              Food<span className="text-brand-600 dark:text-brand-400">Express</span>
            </span>
          </Link>
          {isMobile ? (
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close sidebar"
              autoFocus
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* User info */}
        <div className="px-4 pt-4">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-sm font-extrabold text-brand-800 dark:bg-brand-900/50 dark:text-brand-300">
              {getInitials(user.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-950 dark:text-white">
                {user.name}
              </p>
              <p className="truncate text-xs font-semibold text-brand-700 dark:text-brand-400">
                {roleLabel}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation links */}
        <nav
          aria-label={`${roleLabel} sidebar`}
          className="mt-5 flex-1 space-y-1 overflow-y-auto px-3"
        >
          {links.map((link) => {
            const Icon = link.icon;
            const active = isLinkActive(location, link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={isMobile ? closeDrawer : undefined}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon size={18} className="shrink-0" />
                <span className="flex-1 truncate">{link.label}</span>
                {link.showCartBadge && cartCount > 0 && (
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                      active ? 'bg-white text-brand-700' : 'bg-brand-600 text-white'
                    }`}
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="space-y-2.5 border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Theme
            </span>
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Desktop fixed left sidebar */}
      {!collapsed && (
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 lg:block">
          {renderSidebarContent(false)}
        </aside>
      )}
      {collapsed && (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Open sidebar"
          className="fixed left-4 top-4 z-50 grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Menu size={20} />
        </button>
      )}

      {/* Mobile compact top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open sidebar menu"
            aria-expanded={isDrawerOpen}
            aria-controls="role-sidebar-drawer"
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Menu size={20} />
          </button>
          <Link
            to={getPostLoginPath(user.role)}
            className="flex items-center gap-2 text-base font-extrabold tracking-tight text-slate-950 dark:text-white"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">
              <UtensilsCrossed size={16} />
            </span>
            <span>
              Food<span className="text-brand-600 dark:text-brand-400">Express</span>
            </span>
          </Link>
        </div>
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
          {roleLabel}
        </span>
      </header>

      {/* Mobile slide-over drawer */}
      <dialog
        ref={drawerRef}
        id="role-sidebar-drawer"
        aria-label={`${roleLabel} navigation drawer`}
        onClick={handleDialogClick}
        onCancel={handleDialogCancel}
        className="fe-drawer lg:hidden"
      >
        <div ref={scrollerRef} className="fe-drawer-scroller">
          <div
            ref={sheetRef}
            className="fe-drawer-sheet border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            {renderSidebarContent(true)}
          </div>
        </div>
      </dialog>
    </>
  );
}

export default SideMenu;
