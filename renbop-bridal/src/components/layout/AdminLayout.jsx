import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
    LayoutDashboard, ShoppingBag, PackageSearch, Users,
    LogOut, ArrowLeft, Calendar, Scissors, RotateCcw,
    ChevronDown, ChevronRight, Menu, X,
    Store, Sparkles, Layers, CreditCard, Search, History, Trophy
} from 'lucide-react';
import CommandPalette from '../common/CommandPalette';
import NotificationCenter from '../common/NotificationCenter';
import GamificationWidget from '../admin/GamificationWidget';

const NAV_GROUPS = [
    {
        group: 'TỔNG QUAN',
        items: [
            { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Thống kê' },
        ]
    },
    {
        label: 'CỬA HÀNG',
        items: [
            { path: '/admin/orders',   icon: ShoppingBag,   label: 'Đơn hàng' },
            { path: '/admin/payments', icon: CreditCard,    label: 'Giao dịch' },
            { path: '/admin/products', icon: PackageSearch, label: 'Sản phẩm' },
            { path: '/admin/categories', icon: Layers,      label: 'Danh mục' },
            { path: '/admin/users',    icon: Users,         label: 'Khách hàng' },
        ]
    },
    {
        label: 'QUY TRÌNH',
        items: [
            { path: '/admin/tailoring-orders',  icon: Scissors,  label: 'Phiếu May Đo' },
            { path: '/admin/fitting-sessions',  icon: Calendar,  label: 'Lịch Thử Đồ' },
            { path: '/admin/returns',           icon: RotateCcw, label: 'Quản lý Trả' },
        ]
    },
    {
        label: 'HỆ THỐNG',
        items: [
            { path: '/admin/leaderboard',       icon: Trophy,    label: 'Bảng xếp hạng' },
            { path: '/admin/activity-log',      icon: History,   label: 'Nhật ký HĐ' },
        ]
    }
];

export default function AdminLayout({ children }) {
    const { logout, user } = useAuth();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [searchVal, setSearchVal] = useState('');
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [isOffline, setIsOffline] = useState(!navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setPaletteOpen(true);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        }
    }, []);

    const isActive = (path) => location.pathname.startsWith(path);

    const SidebarNav = ({ onClose }) => (
        <div className="flex flex-col h-full admin-scroll overflow-y-auto" style={{ background: '#0A1612' }}>
            {/* ── Brand ── */}
            <div className="flex items-center gap-3.5 px-6 py-6" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                <div className="relative w-8.5 h-8.5 flex-shrink-0">
                    <div className="w-8.5 h-8.5 rounded-xl flex items-center justify-center shadow-lg"
                        style={{ background: 'linear-gradient(135deg, #BFA06C 0%, #D4BA8A 50%, #BFA06C 100%)' }}>
                        <Store size={15} className="text-[#0D1F1A]" strokeWidth={2} />
                    </div>
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2"
                        style={{ borderColor: '#0A1612' }} />
                </div>
                <div className="flex-1 min-w-0 text-left">
                    <p className="text-[12px] font-bold tracking-[0.25em] admin-gold-shimmer leading-none select-none cinzel">
                        RENBOP
                    </p>
                    <p className="text-[9px] mt-1.5 leading-none font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>
                        Luxury Bridal
                    </p>
                </div>
                {onClose && (
                    <button onClick={onClose} className="p-1 rounded-lg transition hover:bg-white/5"
                        style={{ color: 'rgba(255,255,255,0.35)' }}>
                        <X size={16} />
                    </button>
                )}
            </div>

            {/* ── Navigation ── */}
            <nav className="flex-1 py-5 px-3 space-y-1">
                {NAV_GROUPS.map((group, gi) => (
                    <div key={gi} className={gi > 0 ? 'mt-6' : ''}>
                        {group.label && (
                            <p className="px-3.5 py-2 text-[9px] font-bold tracking-[0.25em] uppercase select-none text-left"
                                style={{ color: 'rgba(255,255,255,0.22)' }}>
                                {group.label}
                            </p>
                        )}
                        {group.items.map(({ path, icon: Icon, label }) => {
                            const active = isActive(path);
                            return (
                                <Link key={path} to={path} onClick={onClose}
                                    className="group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[12.5px] transition-all duration-300 mb-0.5"
                                    style={{
                                        background: active ? 'linear-gradient(90deg, rgba(201, 169, 110, 0.12) 0%, rgba(201, 169, 110, 0.02) 100%)' : 'transparent',
                                        color: active ? '#D4BA8A' : 'rgba(255,255,255,0.5)',
                                        fontWeight: active ? '600' : '400',
                                        border: active ? '1px solid rgba(201, 169, 110, 0.08)' : '1px solid transparent'
                                    }}
                                    onMouseEnter={e => {
                                        if (!active) {
                                            e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                                            e.currentTarget.style.color = 'rgba(255,255,255,0.9)';
                                        }
                                    }}
                                    onMouseLeave={e => {
                                        if (!active) {
                                            e.currentTarget.style.background = 'transparent';
                                            e.currentTarget.style.color = 'rgba(255,255,255,0.5)';
                                        }
                                    }}
                                >
                                    {/* Active indicator bar */}
                                    {active && (
                                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4.5 rounded-full"
                                            style={{ background: 'linear-gradient(180deg, #D4BA8A, #BFA06C)' }} />
                                    )}
                                    <Icon size={14.5} style={{ color: active ? '#BFA06C' : 'inherit', flexShrink: 0 }} />
                                    <span className="truncate">{label}</span>
                                    {active && (
                                        <span className="ml-auto w-1.5 h-1.5 rounded-full"
                                            style={{ background: '#BFA06C', boxShadow: '0 0 6px rgba(201,169,110,0.6)' }} />
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            {/* ── Footer ── */}
            <div className="flex-shrink-0 p-4" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.04)' }}>
                <GamificationWidget />
                
                <Link to="/"
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-[11px] font-semibold transition-all mb-2"
                    style={{ color: 'rgba(255,255,255,0.35)' }}
                    onMouseEnter={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.75)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                    onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.35)'; e.currentTarget.style.background = 'transparent'; }}>
                    <ArrowLeft size={12} /> Về trang bán hàng
                </Link>

                {/* User profile section */}
                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl mt-1"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                    <div className="relative w-8.5 h-8.5 rounded-full flex items-center justify-center text-xs font-bold text-[#0D1F1A] uppercase flex-shrink-0"
                        style={{
                            background: 'linear-gradient(135deg, #BFA06C, #D4BA8A)',
                        }}>
                        {user?.name?.[0] || 'A'}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                        <p className="text-[11.5px] font-bold truncate leading-tight" style={{ color: 'rgba(255,255,255,0.85)' }}>
                            {user?.name || 'Admin'}
                        </p>
                        <p className="text-[9.5px] truncate mt-0.5 leading-none" style={{ color: 'rgba(255,255,255,0.3)' }}>
                            {user?.email}
                        </p>
                    </div>
                    <button onClick={logout} title="Đăng xuất"
                        className="p-1.5 rounded-lg transition-all flex-shrink-0"
                        style={{ color: 'rgba(255,255,255,0.25)' }}
                        onMouseEnter={e => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.background = 'rgba(248,113,113,0.1)'; }}
                        onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.25)'; e.currentTarget.style.background = 'transparent'; }}>
                        <LogOut size={13} />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen overflow-hidden" style={{ fontFamily: "'DM Sans', sans-serif", background: 'var(--admin-content-bg)' }}>
            {/* ── Desktop Sidebar ── */}
            <aside className="w-[230px] flex-shrink-0 hidden md:flex flex-col overflow-hidden"
                style={{
                    background: '#0A1612',
                    borderRight: '1px solid rgba(255, 255, 255, 0.04)',
                }}>
                <SidebarNav />
            </aside>

            {/* ── Mobile Overlay ── */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
                    <div className="relative w-[230px] h-full flex-shrink-0 admin-fade-in shadow-2xl">
                        <SidebarNav onClose={() => setMobileOpen(false)} />
                    </div>
                </div>
            )}

            {/* ── Main Area ── */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* ── Topbar (Height 16, glassmorphism) ── */}
                <header className="flex-shrink-0 h-16 flex items-center px-8 gap-4 z-10 backdrop-blur-md"
                    style={{
                        background: 'var(--admin-topbar-bg)',
                        borderBottom: '1px solid var(--admin-card-border)',
                    }}>
                    {/* Mobile hamburger */}
                    <button className="md:hidden p-1.5 rounded-lg hover:bg-black/5 transition text-[#6B6055]"
                        onClick={() => setMobileOpen(true)}>
                        <Menu size={20} />
                    </button>

                    {/* Breadcrumbs */}
                    <div className="hidden md:flex items-center gap-2 text-[12px] font-semibold tracking-wide">
                        <span className="text-[#9E9288] uppercase text-[10px] tracking-wider">Hệ thống</span>
                        <ChevronRight size={12} className="text-[#E8DFD0]" />
                        <span className="text-[#0D1F1A] font-bold">
                            {NAV_GROUPS.flatMap(g => g.items).find(i => isActive(i.path))?.label || 'Tổng quan'}
                        </span>
                    </div>

                    {/* Global Search */}
                    <div className="flex-1 max-w-[400px] mx-auto hidden md:block ml-8">
                        <div className="relative group cursor-text" onClick={() => setPaletteOpen(true)}>
                            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9E9288]" />
                            <div className="w-full bg-[#faf6f0] border border-transparent hover:border-[rgba(13,31,26,0.06)] rounded-xl pl-10 pr-4 py-2.5 flex items-center justify-between transition-all">
                                <span className="text-[12px] font-medium text-[#9E9288]">Tìm kiếm nhanh (May đo, Lịch thử)...</span>
                                <kbd className="px-1.5 py-0.5 text-[9px] font-bold font-mono text-[#9E9288] bg-white rounded border border-[#e8dfd0]">⌘K</kbd>
                            </div>
                        </div>
                    </div>

                    <div className="ml-auto flex items-center gap-4">
                        {/* Offline Indicator */}
                        {isOffline && (
                            <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-xl text-[11px] font-bold shadow-sm">
                                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                <span>Ngoại tuyến</span>
                            </div>
                        )}

                        {/* Quick Create Button */}
                        <button className="hidden sm:flex items-center gap-1.5 bg-[#0D1F1A] hover:bg-black text-white px-3.5 py-2 rounded-xl text-[11.5px] font-bold transition-all shadow-sm">
                            <Sparkles size={13} className="text-[#BFA06C]" />
                            <span>Tạo mới</span>
                        </button>

                        <div className="w-px h-5 mx-1 bg-[#e8dfd0]" />

                        {/* Notifications */}
                        <NotificationCenter />

                        {/* User Profile */}
                        <div className="flex items-center gap-2.5 pl-2 cursor-pointer group">
                            <div className="w-8.5 h-8.5 rounded-full flex items-center justify-center text-[12px] font-bold text-white uppercase shadow-sm"
                                style={{ background: 'linear-gradient(135deg, #BFA06C, #D4BA8A)' }}>
                                {user?.name?.[0] || 'A'}
                            </div>
                            <div className="hidden sm:block text-left">
                                <div className="text-[12.5px] font-bold text-[#0D1F1A] leading-none mb-1 group-hover:text-[#BFA06C] transition-colors">{user?.name || 'Admin'}</div>
                                <div className="text-[10.5px] font-medium text-[#9E9288] leading-none">Quản trị viên</div>
                            </div>
                            <ChevronDown size={13} className="text-[#9E9288] hidden sm:block" />
                        </div>
                    </div>
                </header>

                {/* ── Page Content ── */}
                <main className="flex-1 overflow-y-auto admin-scroll" style={{ background: 'var(--admin-content-bg)' }}>
                    <div className="admin-fade-in">
                        {children}
                    </div>
                </main>
            </div>

            {/* Global Modals */}
            <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
        </div>
    );
}
