import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { StatCard } from '@/Components/StatCard';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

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

const NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', active: true },
    { key: 'senjata', label: 'Data Senjata', active: false },
    { key: 'kategori', label: 'Kategori', active: false },
    { key: 'input', label: 'Input Massal', active: false },
    { key: 'qr', label: 'Cetak QR', active: false },
    { key: 'transaksi', label: 'Transaksi', active: false },
];

export default function Dashboard() {
    const { auth } = usePage<SharedProps>().props;
    const userName = auth.user?.name ?? 'Admin';
    const initials = userName
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);

    // Data kosong sampai pendataan awal dilakukan
    const totalUnit = 0;
    const tersedia = 0;
    const sedangKeluar = 0;
    const transaksiHariIni = 0;
    const jenisCount = 0;
    const transaksiCount = 0;
    const kategoriCount = 0;

    const tersediaPct = totalUnit > 0 ? `${Math.round((tersedia / totalUnit) * 100)}%` : undefined;
    const keluarPct = totalUnit > 0 ? `${Math.round((sedangKeluar / totalUnit) * 100)}%` : undefined;

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <>
            <Head title="Dashboard — ArmorySync" />

            <div className="min-h-screen bg-bg text-navy pb-12">
                {/* Compact Navy Header */}
                <header className="bg-navy text-white pb-20">
                    <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
                        {/* Navbar */}
                        <div className="h-[68px] flex items-center justify-between gap-4">
                            {/* Brand */}
                            <div className="flex items-center gap-2.5 shrink-0">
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
                            </div>

                            {/* Center Pill Nav (Desktop) */}
                            <nav className="hidden lg:flex items-center gap-1 bg-white/6 p-1 rounded-full border border-white/10">
                                {NAV_ITEMS.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        className={`nav-pill px-4 py-1.5 rounded-full text-[13px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                                            item.active
                                                ? 'bg-navy-700 text-white font-semibold'
                                                : 'text-white/70 hover:text-white hover:bg-white/6 font-medium'
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </nav>

                            {/* Right Actions */}
                            <div className="flex items-center gap-2.5 shrink-0">
                                {/* Notification Button + Popover */}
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
                                        <svg
                                            className="w-[16px] h-[16px]"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.9"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                                            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                                        </svg>
                                    </button>

                                    {notifOpen && (
                                        <div className="animate-dropdown-in absolute right-0 mt-2 w-72 rounded-[16px] bg-surface border border-border shadow-[var(--shadow-card-hover)] p-4 z-30 text-navy">
                                            <p className="text-[14px] font-semibold text-navy">
                                                Notifikasi
                                            </p>
                                            <p className="mt-2 text-[13px] text-text-secondary">
                                                Belum ada notifikasi transaksi.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* User Avatar + Name (no duplicate role text) */}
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

                                {/* Mobile Menu Toggle */}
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

                        {/* Mobile Navigation Dropdown */}
                        {mobileMenuOpen && (
                            <div className="animate-dropdown-in lg:hidden pb-4 pt-2 border-t border-white/10">
                                <div className="flex flex-wrap gap-2">
                                    {NAV_ITEMS.map((item) => (
                                        <button
                                            key={item.key}
                                            type="button"
                                            className={`nav-pill px-4 py-1.5 rounded-full text-[13px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                                                item.active
                                                    ? 'bg-navy-700 text-white font-semibold'
                                                    : 'bg-white/6 text-white/75 hover:text-white hover:bg-white/10 font-medium'
                                            }`}
                                        >
                                            {item.label}
                                        </button>
                                    ))}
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

                        {/* Compact Page Title Row */}
                        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <h1 className="text-[32px] font-bold tracking-[-0.03em] text-white leading-tight">
                                Dashboard
                            </h1>

                            <div className="flex items-center gap-3">
                                <Button variant="header">
                                    <svg
                                        className="w-4 h-4 text-white/80"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                                    </svg>
                                    <span>Semua Kategori</span>
                                </Button>

                                <Button variant="surface">+ Input Unit</Button>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content Overlapping Header */}
                <main className="max-w-[1280px] mx-auto px-5 sm:px-8 -mt-12">
                    {/* 4-Column Stat Grid (4 -> 2 -> 1) */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        <StatCard
                            label="Total Unit"
                            value={totalUnit}
                            unit="Pucuk"
                            iconTone="navy"
                            className="animate-fade-up"
                            style={{ animationDelay: '0ms' }}
                            icon={
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="7" height="7" rx="1.5" />
                                    <rect x="14" y="3" width="7" height="7" rx="1.5" />
                                    <rect x="3" y="14" width="7" height="7" rx="1.5" />
                                    <rect x="14" y="14" width="7" height="7" rx="1.5" />
                                </svg>
                            }
                        />

                        <StatCard
                            label="Tersedia di Gudang"
                            value={tersedia}
                            unit="Pucuk"
                            badge={tersediaPct}
                            badgeTone="olive"
                            iconTone="olive"
                            className="animate-fade-up"
                            style={{ animationDelay: '40ms' }}
                            icon={
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                            }
                        />

                        <StatCard
                            label="Sedang Keluar"
                            value={sedangKeluar}
                            unit="Pucuk"
                            badge={keluarPct}
                            badgeTone="navy"
                            iconTone="steel"
                            className="animate-fade-up"
                            style={{ animationDelay: '80ms' }}
                            icon={
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                    <polyline points="16 17 21 12 16 7" />
                                    <line x1="21" y1="12" x2="9" y2="12" />
                                </svg>
                            }
                        />

                        <StatCard
                            label="Transaksi Hari Ini"
                            value={transaksiHariIni}
                            iconTone="soft"
                            className="animate-fade-up"
                            style={{ animationDelay: '120ms' }}
                            icon={
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="23 4 23 10 17 10" />
                                    <polyline points="1 20 1 14 7 14" />
                                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                                </svg>
                            }
                        />
                    </section>

                    {/* 3-Column Equal Height Cards */}
                    <section className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
                        {/* Ringkasan Jenis Barang */}
                        <Card
                            className="animate-fade-up flex flex-col h-full"
                            style={{ animationDelay: '160ms' }}
                        >
                            <div className="flex items-baseline justify-between gap-2 min-h-[28px]">
                                <h2 className="text-[16px] font-semibold text-navy leading-snug">
                                    Ringkasan Jenis Barang
                                </h2>
                                {jenisCount > 0 && (
                                    <span className="text-[13px] font-semibold text-text-secondary tabular-nums">
                                        {jenisCount.toLocaleString('id-ID')} jenis
                                    </span>
                                )}
                            </div>

                            <div className="mt-4 flex-1 flex">
                                <EmptyState
                                    title="Belum ada data senjata"
                                    description="Mulai pendataan untuk melihat ringkasan stok per jenis."
                                    icon={
                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                        </svg>
                                    }
                                />
                            </div>
                        </Card>

                        {/* Transaksi Terbaru */}
                        <Card
                            className="animate-fade-up flex flex-col h-full"
                            style={{ animationDelay: '200ms' }}
                        >
                            <div className="flex items-baseline justify-between gap-2 min-h-[28px]">
                                <h2 className="text-[16px] font-semibold text-navy leading-snug">
                                    Transaksi Terbaru
                                </h2>
                                {transaksiCount > 0 && (
                                    <span className="text-[13px] font-semibold text-text-secondary tabular-nums">
                                        {transaksiCount.toLocaleString('id-ID')} transaksi
                                    </span>
                                )}
                            </div>

                            <div className="mt-4 flex-1 flex">
                                <EmptyState
                                    title="Belum ada transaksi"
                                    description="Scan keluar dan masuk dari aplikasi petugas akan tampil di sini."
                                    icon={
                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="10" />
                                            <polyline points="12 6 12 12 16 14" />
                                        </svg>
                                    }
                                />
                            </div>
                        </Card>

                        {/* Distribusi per Kategori */}
                        <Card
                            className="animate-fade-up flex flex-col h-full"
                            style={{ animationDelay: '240ms' }}
                        >
                            <div className="flex items-baseline justify-between gap-2 min-h-[28px]">
                                <h2 className="text-[16px] font-semibold text-navy leading-snug">
                                    Distribusi per Kategori
                                </h2>
                                {kategoriCount > 0 && (
                                    <span className="text-[13px] font-semibold text-text-secondary tabular-nums">
                                        {kategoriCount.toLocaleString('id-ID')} kategori
                                    </span>
                                )}
                            </div>

                            <div className="mt-4 flex-1 flex">
                                <EmptyState
                                    title="Belum ada kategori"
                                    description="Tambahkan kategori seperti JAT ORGANIK atau JAT PENDIDIKAN."
                                    icon={
                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M4 6h16M4 12h16M4 18h10" />
                                        </svg>
                                    }
                                />
                            </div>
                        </Card>
                    </section>
                </main>
            </div>
        </>
    );
}
