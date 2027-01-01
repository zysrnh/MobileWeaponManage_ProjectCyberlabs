import { Button } from '@/Components/Button';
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
    { key: 'dashboard', label: 'Dashboard', href: '/dashboard' },
    { key: 'weapons', label: 'Data Senjata', href: '/weapons' },
    { key: 'categories', label: 'Kategori', href: '/categories' },
    { key: 'input', label: 'Input Massal', href: null },
    { key: 'qr', label: 'Cetak QR', href: null },
    { key: 'transaksi', label: 'Transaksi', href: null },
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
        return currentUrl === href || currentUrl.startsWith(`${href}/`);
    };

    return (
        <>
            <Head title={`${title} — ArmorySync`} />

            <div className="min-h-screen bg-bg text-navy pb-14">
                <header className="bg-navy text-white pb-20">
                    <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                        {/* Navbar */}
                        <div className="h-[68px] flex items-center justify-between gap-4">
                            <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
                                <div className="w-9 h-9 rounded-[12px] bg-navy-700 border border-white/10 flex items-center justify-center">
                                    <svg
                                        className="w-[18px] h-[18px] text-white"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M12 2L4 5v6c0 5.5 3.4 9.7 8 11 4.6-1.3 8-5.5 8-11V5l-8-3z" />
                                        <path d="M9 12l2 2 4-4" />
                                    </svg>
                                </div>
                                <span className="text-[16px] font-bold tracking-[-0.02em] text-white">
                                    ArmorySync
                                </span>
                            </Link>

                            {/* Desktop Pill Nav */}
                            <nav className="hidden lg:flex items-center gap-1 bg-white/6 p-1 rounded-full border border-white/10">
                                {NAV_ITEMS.map((item) =>
                                    item.href ? (
                                        <Link
                                            key={item.key}
                                            href={item.href}
                                            className={`nav-pill px-4 py-1.5 rounded-full text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                                                isActive(item.href)
                                                    ? 'bg-navy-700 text-white font-semibold'
                                                    : 'text-white/70 hover:text-white hover:bg-white/6 font-medium'
                                            }`}
                                        >
                                            {item.label}
                                        </Link>
                                    ) : (
                                        <span
                                            key={item.key}
                                            title="Segera hadir"
                                            className="px-4 py-1.5 rounded-full text-[13px] font-medium text-white/35 cursor-not-allowed select-none"
                                        >
                                            {item.label}
                                        </span>
                                    ),
                                )}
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
                                        <svg className="w-[16px] h-[16px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                                            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                                        </svg>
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
                                        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    ) : (
                                        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                            <line x1="4" y1="7" x2="20" y2="7" />
                                            <line x1="4" y1="12" x2="20" y2="12" />
                                            <line x1="4" y1="17" x2="20" y2="17" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Mobile Nav */}
                        {mobileMenuOpen && (
                            <div className="animate-dropdown-in lg:hidden pb-4 pt-2 border-t border-white/10">
                                <div className="flex flex-wrap gap-2">
                                    {NAV_ITEMS.map((item) =>
                                        item.href ? (
                                            <Link
                                                key={item.key}
                                                href={item.href}
                                                className={`nav-pill px-4 py-1.5 rounded-full text-[13px] ${
                                                    isActive(item.href)
                                                        ? 'bg-navy-700 text-white font-semibold'
                                                        : 'bg-white/6 text-white/75 hover:text-white hover:bg-white/10 font-medium'
                                                }`}
                                            >
                                                {item.label}
                                            </Link>
                                        ) : (
                                            <span
                                                key={item.key}
                                                className="px-4 py-1.5 rounded-full text-[13px] font-medium bg-white/4 text-white/35"
                                            >
                                                {item.label}
                                            </span>
                                        ),
                                    )}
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

                <main className="max-w-[1280px] mx-auto px-5 sm:px-8 -mt-12">{children}</main>
            </div>
        </>
    );
}
