import { Button } from '@/Components/Button';
import {
    BellBoldDuotone,
    BoxBoldDuotone,
    ClockCircleBoldDuotone,
    CloseLinear,
    HamburgerMenuBoldDuotone,
    Home2BoldDuotone,
    QrCodeBoldDuotone,
    ShieldBoldDuotone,
    TagBoldDuotone,
} from '@icons-d2/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ReactNode, useState } from 'react';

interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: string;
}

interface SharedProps {
    auth: {
        user: AuthUser | null;
    };
    [key: string]: unknown;
}

interface AppLayoutProps {
    title: string;
    heading: string;
    actions?: ReactNode;
    children: ReactNode;
}

const NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: Home2BoldDuotone },
    { key: 'weapons', label: 'Data Senjata', href: '/weapons', icon: ShieldBoldDuotone },
    { key: 'categories', label: 'Kategori', href: '/categories', icon: TagBoldDuotone },
    { key: 'stock', label: 'Kelola Stok', href: '/stock', icon: BoxBoldDuotone },
    { key: 'qr', label: 'Cetak QR', href: '/qr-print', icon: QrCodeBoldDuotone },
    { key: 'history', label: 'History', href: '/history', icon: ClockCircleBoldDuotone },
];

export function AppLayout({ title, heading, actions, children }: AppLayoutProps) {
    const page = usePage<SharedProps>();
    const currentUrl = page.url.split('?')[0];
    const userName = page.props.auth.user?.name ?? 'Admin';
    const initials = userName
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);

    const handleLogout = () => {
        router.post('/logout');
    };

    const isActive = (href: string | null) => {
        if (!href) return false;
        if (href === '/stock') {
            return currentUrl === '/stock' || /^\/weapons\/\d+\/stock$/.test(currentUrl);
        }
        if (href === '/weapons') {
            return (
                (currentUrl === '/weapons' || currentUrl.startsWith('/weapons/')) &&
                !/^\/weapons\/\d+\/stock$/.test(currentUrl)
            );
        }
        return currentUrl === href || currentUrl.startsWith(`${href}/`);
    };

    return (
        <>
            <Head title={`${title} — ArmorySync`} />

            <div className="app-print-shell min-h-screen bg-bg text-navy pb-14">
                <header className="app-print-header bg-navy text-white pb-20">
                    <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                        {/* Navbar */}
                        <div className="h-[68px] flex items-center justify-between gap-4">
                            <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
                                <div className="w-9 h-9 rounded-[10px] bg-white p-1 flex items-center justify-center shrink-0">
                                    <img
                                        src="/images/logo.png"
                                        alt="ArmorySync"
                                        className="w-full h-full object-contain"
                                    />
                                </div>
                                <span className="text-[16px] font-bold tracking-[-0.02em] text-white">
                                    ArmorySync
                                </span>
                            </Link>

                            {/* Desktop Pill Nav */}
                            <nav className="hidden lg:flex items-center gap-1 bg-white/6 p-1 rounded-full border border-white/10">
                                {NAV_ITEMS.map((item) => {
                                    const Icon = item.icon;
                                    return item.href ? (
                                        <Link
                                            key={item.key}
                                            href={item.href}
                                            className={`nav-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                                                isActive(item.href)
                                                    ? 'bg-navy-700 text-white font-semibold'
                                                    : 'text-white/75 hover:text-white hover:bg-white/6 font-medium'
                                            }`}
                                        >
                                            <Icon size={16} />
                                            <span>{item.label}</span>
                                        </Link>
                                    ) : (
                                        <span
                                            key={item.key}
                                            title="Segera hadir"
                                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium text-white/35 cursor-not-allowed select-none"
                                        >
                                            <Icon size={16} />
                                            <span>{item.label}</span>
                                        </span>
                                    );
                                })}
                            </nav>

                            {/* Right Actions */}
                            <div className="flex items-center gap-2.5 shrink-0">
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNotifOpen((prev) => !prev);
                                            setMobileMenuOpen(false);
                                        }}
                                        aria-label="Notifikasi"
                                        aria-expanded={notifOpen}
                                        className="btn-press w-9 h-9 rounded-full bg-white/8 hover:bg-navy-700 border border-white/10 flex items-center justify-center text-white/90 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                    >
                                        <BellBoldDuotone size={18} className="text-white/90" />
                                    </button>

                                    {notifOpen && (
                                        <div className="animate-dropdown-in absolute right-0 mt-2 w-72 rounded-[16px] bg-surface border border-border shadow-[var(--shadow-card-hover)] p-4 z-30 text-navy">
                                            <p className="text-[14px] font-semibold text-navy">Notifikasi</p>
                                            <p className="mt-2 text-[13px] text-text-secondary">
                                                Belum ada notifikasi transaksi.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="hidden sm:flex items-center gap-2.5 pl-1">
                                    <div className="w-9 h-9 rounded-full bg-olive text-white text-[12px] font-bold flex items-center justify-center">
                                        {initials}
                                    </div>
                                    <span className="text-[13px] font-semibold text-white">
                                        {userName}
                                    </span>
                                </div>

                                <Button
                                    variant="header"
                                    size="sm"
                                    onClick={handleLogout}
                                    className="hidden sm:inline-flex ml-1"
                                >
                                    Keluar
                                </Button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobileMenuOpen((prev) => !prev);
                                        setNotifOpen(false);
                                    }}
                                    aria-label="Menu navigasi"
                                    aria-expanded={mobileMenuOpen}
                                    className="btn-press lg:hidden w-9 h-9 rounded-full bg-white/8 hover:bg-navy-700 border border-white/10 flex items-center justify-center text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                >
                                    {mobileMenuOpen ? (
                                        <CloseLinear size={18} />
                                    ) : (
                                        <HamburgerMenuBoldDuotone size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Mobile Nav */}
                        {mobileMenuOpen && (
                            <div className="animate-dropdown-in lg:hidden pb-4 pt-2 border-t border-white/10">
                                <div className="flex flex-wrap gap-2">
                                    {NAV_ITEMS.map((item) => {
                                        const Icon = item.icon;
                                        return item.href ? (
                                            <Link
                                                key={item.key}
                                                href={item.href}
                                                className={`nav-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] ${
                                                    isActive(item.href)
                                                        ? 'bg-navy-700 text-white font-semibold'
                                                        : 'bg-white/6 text-white/75 hover:text-white hover:bg-white/10 font-medium'
                                                }`}
                                            >
                                                <Icon size={15} />
                                                <span>{item.label}</span>
                                            </Link>
                                        ) : (
                                            <span
                                                key={item.key}
                                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium bg-white/4 text-white/35"
                                            >
                                                <Icon size={15} />
                                                <span>{item.label}</span>
                                            </span>
                                        );
                                    })}
                                </div>
                                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between sm:hidden">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-full bg-olive text-white text-[11px] font-bold flex items-center justify-center">
                                            {initials}
                                        </div>
                                        <span className="text-[13px] font-semibold text-white">
                                            {userName}
                                        </span>
                                    </div>
                                    <Button variant="header" size="sm" onClick={handleLogout}>
                                        Keluar
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* Page Title Row */}
                        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <h1 className="text-[32px] font-bold tracking-[-0.03em] text-white leading-tight">
                                {heading}
                            </h1>
                            {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
                        </div>
                    </div>
                </header>

                <main className="app-print-main max-w-[1280px] mx-auto px-5 sm:px-8 -mt-12">{children}</main>
            </div>
        </>
    );
}
