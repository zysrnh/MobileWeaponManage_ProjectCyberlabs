import {
    BellBoldDuotone,
    Logout2BoldDuotone,
    BoxBoldDuotone,
    ClockCircleBoldDuotone,
    CloseLinear,
    HamburgerMenuBoldDuotone,
    Home2BoldDuotone,
    QrCodeBoldDuotone,
    ShieldBoldDuotone,
    ShieldUserBoldDuotone,
    TagBoldDuotone,
} from '@icons-d2/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ReactNode, useEffect, useState } from 'react';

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
    { key: 'history', label: 'Riwayat', href: '/history', icon: ClockCircleBoldDuotone },
];

export function AppLayout({ title, heading, actions, children }: AppLayoutProps) {
    const page = usePage<SharedProps>();
    const currentUrl = page.url.split('?')[0];
    const userName = page.props.auth.user?.name ?? 'Admin';
    const isSuperAdmin = page.props.auth.user?.role === 'super_admin';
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

    useEffect(() => {
        if (!mobileMenuOpen && !notifOpen) return;
        const dismiss = () => {
            setNotifOpen(false);
            setMobileMenuOpen(false);
        };
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss(); };
        const outside = (e: PointerEvent) => {
            if (!(e.target as Element).closest('.topbar')) dismiss();
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', outside);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', outside);
        };
    }, [mobileMenuOpen, notifOpen]);

    const visibleNavItems = isSuperAdmin
        ? [
              ...NAV_ITEMS,
              { key: 'users', label: 'Pengguna', href: '/users', icon: ShieldUserBoldDuotone },
          ]
        : NAV_ITEMS;

    const nav = visibleNavItems.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined}>
            <Icon size={16} aria-hidden="true" />{label}
        </Link>
    ));

    return (
        <>
            <Head title={`${title} — ArmorySync`} />
            <div className="app-print-shell min-h-screen pb-3">
                <header className="app-print-header topbar">
                    <div className="wrap flex items-center justify-between gap-3 h-[72px]">
                        <Link href="/dashboard" className="brand">
                            <img src="/images/logo.png" alt="" />
                            <span>Armory<b>Sync</b></span>
                        </Link>
                        <nav className="main-nav hidden xl:flex" aria-label="Menu utama">{nav}</nav>
                        <div className="flex items-center gap-1">
                            <button className="tool inline-flex" aria-label="Notifikasi" aria-expanded={notifOpen}
                                onClick={() => { setNotifOpen(!notifOpen); setMobileMenuOpen(false); }}>
                                <BellBoldDuotone size={20} aria-hidden="true" />
                            </button>
                            <div className="hidden sm:flex items-center gap-2 border-l border-white/20 px-3">
                                <span className="avatar">{initials}</span>
                                <span className="max-w-28 truncate font-semibold text-[13px]" title={userName}>{userName}</span>
                            </div>
                            <button className="tool hidden sm:inline-flex" aria-label="Keluar" title="Keluar" onClick={handleLogout}>
                                <Logout2BoldDuotone size={20} aria-hidden="true" />
                            </button>
                            <button className="tool inline-flex xl:hidden" aria-label="Menu navigasi" aria-expanded={mobileMenuOpen}
                                onClick={() => { setMobileMenuOpen(!mobileMenuOpen); setNotifOpen(false); }}>
                                {mobileMenuOpen ? <CloseLinear size={20} /> : <HamburgerMenuBoldDuotone size={20} />}
                            </button>
                        </div>
                    </div>
                    {notifOpen && (
                        <div className="wrap relative">
                            <aside className="notification animate-dropdown-in">
                                <strong>Notifikasi</strong>
                                <p className="mt-2 text-text-secondary">Belum ada notifikasi transaksi.</p>
                            </aside>
                        </div>
                    )}
                    {mobileMenuOpen && (
                        <nav className="main-nav mobile-nav wrap grid sm:grid-cols-3 xl:hidden pb-4" aria-label="Menu seluler">
                            {nav}
                            <button className="flex items-center gap-2 px-3 min-h-11 sm:hidden" onClick={handleLogout}>
                                <Logout2BoldDuotone size={16} />Keluar · {userName}
                            </button>
                        </nav>
                    )}
                </header>
                <main className="app-print-main wrap">
                    <div className="page-title no-print">
                        <div className="min-w-0">
                            <div className="eyebrow">Inventaris senjata</div>
                            <h1>{heading}</h1>
                        </div>
                        {actions && <div className="page-actions">{actions}</div>}
                    </div>
                    {children}
                </main>
            </div>
        </>
    );
}
