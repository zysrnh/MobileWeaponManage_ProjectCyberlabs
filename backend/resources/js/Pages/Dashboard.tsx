import { Head, router, usePage } from '@inertiajs/react';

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

const ROLE_LABELS: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    petugas: 'Petugas',
    petinggi: 'Petinggi',
};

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
    const user = auth.user;
    const userName = user?.name ?? 'Admin';
    const roleLabel = user ? (ROLE_LABELS[user.role] ?? user.role) : 'Admin';
    const initials = userName
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const handleLogout = () => {
        router.post('/logout');
    };

    const greeting = (() => {
        const hour = new Date().getHours();
        if (hour < 11) return 'Selamat Pagi,';
        if (hour < 15) return 'Selamat Siang,';
        if (hour < 18) return 'Selamat Sore,';
        return 'Selamat Malam,';
    })();

    return (
        <>
            <Head title="Dashboard — Inventaris Senjata" />

            <div className="min-h-screen bg-[#EDF2F5] text-[#0B2534] pb-12">
                {/* Top Navy Blue Header Banner */}
                <header className="bg-[#0B2534] text-white pb-24">
                    <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
                        {/* Navbar */}
                        <div className="h-[74px] flex items-center justify-between gap-4">
                            {/* Brand */}
                            <div className="flex items-center gap-2.5 shrink-0">
                                <div className="w-9 h-9 rounded-lg bg-[#264D5E] border border-[#88A084]/40 flex items-center justify-center">
                                    <svg
                                        className="w-5 h-5 text-[#DCE6EC]"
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

                            {/* Center Pill Navigation */}
                            <nav className="hidden lg:flex items-center gap-1 bg-[#123143] p-1 rounded-full border border-[#264D5E]/80">
                                {NAV_ITEMS.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                                            item.active
                                                ? 'bg-[#264D5E] text-white font-semibold'
                                                : 'text-[#9BBBD4] hover:text-white'
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </nav>

                            {/* Right Actions & Profile */}
                            <div className="flex items-center gap-3 shrink-0">
                                <button
                                    type="button"
                                    title="Notifikasi"
                                    className="w-9 h-9 rounded-full bg-[#123143] hover:bg-[#264D5E] border border-[#264D5E] flex items-center justify-center text-[#DCE6EC] transition-colors cursor-pointer"
                                >
                                    <svg
                                        className="w-[17px] h-[17px]"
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

                                <div className="flex items-center gap-2.5 pl-1">
                                    <div className="w-9 h-9 rounded-full bg-[#7A9159] text-white text-xs font-bold flex items-center justify-center">
                                        {initials}
                                    </div>
                                    <div className="hidden sm:block leading-tight">
                                        <div className="text-[13px] font-semibold text-white">
                                            {userName}
                                        </div>
                                        <div className="text-[11px] text-[#9BBBD4]">
                                            {roleLabel}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    title="Keluar"
                                    className="ml-1 px-3 py-1.5 rounded-full bg-[#123143] hover:bg-[#264D5E] border border-[#264D5E] text-[12px] font-semibold text-[#DCE6EC] transition-colors cursor-pointer"
                                >
                                    Keluar
                                </button>
                            </div>
                        </div>

                        {/* Greeting Row */}
                        <div className="mt-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                            <div>
                                <p className="text-[14px] text-[#9BBBD4] font-medium">
                                    {greeting}
                                </p>
                                <h1 className="mt-1 text-[30px] sm:text-[34px] font-bold tracking-[-0.03em] text-white leading-tight">
                                    {userName}
                                </h1>
                            </div>

                            <div className="flex items-center gap-2.5">
                                <button
                                    type="button"
                                    className="h-10 px-4 rounded-full bg-[#123143] border border-[#264D5E] text-[13px] font-medium text-[#DCE6EC] inline-flex items-center gap-2 cursor-pointer"
                                >
                                    <svg
                                        className="w-4 h-4 text-[#9BBBD4]"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.9"
                                    >
                                        <rect x="3" y="4" width="18" height="18" rx="2" />
                                        <line x1="16" y1="2" x2="16" y2="6" />
                                        <line x1="8" y1="2" x2="8" y2="6" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                    <span>Semua Kategori</span>
                                </button>

                                <button
                                    type="button"
                                    className="h-10 px-5 rounded-full bg-[#FFFFFF] hover:bg-[#DCE6EC] text-[#0B2534] text-[13px] font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                    <span>+ Input Unit</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content Overlapping Header Banner */}
                <main className="max-w-[1320px] mx-auto px-5 sm:px-8 -mt-14">
                    {/* KPI Row (5 Cards) */}
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {/* Card 1: Total Unit */}
                        <div className="bg-white rounded-2xl p-5 border border-[#DCE6EC] shadow-[0_2px_10px_rgba(11,37,52,0.04)] flex flex-col justify-between min-h-[138px]">
                            <div className="flex items-center justify-between">
                                <div className="w-10 h-10 rounded-xl bg-[#DCE6EC] text-[#0B2534] flex items-center justify-center">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                        <rect x="3" y="3" width="7" height="7" rx="1" />
                                        <rect x="14" y="3" width="7" height="7" rx="1" />
                                        <rect x="3" y="14" width="7" height="7" rx="1" />
                                        <rect x="14" y="14" width="7" height="7" rx="1" />
                                    </svg>
                                </div>
                                <span className="w-7 h-7 rounded-full border border-[#DCE6EC] text-[#264D5E] flex items-center justify-center text-xs">
                                    ↗
                                </span>
                            </div>
                            <div className="mt-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-[28px] font-bold tracking-[-0.03em] text-[#0B2534]">
                                        0
                                    </span>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#DCE6EC] text-[#264D5E]">
                                        Pucuk
                                    </span>
                                </div>
                                <p className="text-[12.5px] font-medium text-[#264D5E]/80 mt-0.5">
                                    Total Unit
                                </p>
                            </div>
                        </div>

                        {/* Card 2: Tersedia */}
                        <div className="bg-white rounded-2xl p-5 border border-[#DCE6EC] shadow-[0_2px_10px_rgba(11,37,52,0.04)] flex flex-col justify-between min-h-[138px]">
                            <div className="flex items-center justify-between">
                                <div className="w-10 h-10 rounded-xl bg-[#7A9159]/15 text-[#7A9159] flex items-center justify-center">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                        <polyline points="22 4 12 14.01 9 11.01" />
                                    </svg>
                                </div>
                                <span className="w-7 h-7 rounded-full border border-[#DCE6EC] text-[#264D5E] flex items-center justify-center text-xs">
                                    ↗
                                </span>
                            </div>
                            <div className="mt-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-[28px] font-bold tracking-[-0.03em] text-[#0B2534]">
                                        0
                                    </span>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#7A9159] text-white">
                                        0%
                                    </span>
                                </div>
                                <p className="text-[12.5px] font-medium text-[#264D5E]/80 mt-0.5">
                                    Tersedia di Gudang
                                </p>
                            </div>
                        </div>

                        {/* Card 3: Sedang Keluar */}
                        <div className="bg-white rounded-2xl p-5 border border-[#DCE6EC] shadow-[0_2px_10px_rgba(11,37,52,0.04)] flex flex-col justify-between min-h-[138px]">
                            <div className="flex items-center justify-between">
                                <div className="w-10 h-10 rounded-xl bg-[#264D5E]/15 text-[#264D5E] flex items-center justify-center">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                </div>
                                <span className="w-7 h-7 rounded-full border border-[#DCE6EC] text-[#264D5E] flex items-center justify-center text-xs">
                                    ↗
                                </span>
                            </div>
                            <div className="mt-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-[28px] font-bold tracking-[-0.03em] text-[#0B2534]">
                                        0
                                    </span>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#264D5E] text-white">
                                        0%
                                    </span>
                                </div>
                                <p className="text-[12.5px] font-medium text-[#264D5E]/80 mt-0.5">
                                    Sedang Keluar
                                </p>
                            </div>
                        </div>

                        {/* Card 4: Transaksi Hari Ini */}
                        <div className="bg-white rounded-2xl p-5 border border-[#DCE6EC] shadow-[0_2px_10px_rgba(11,37,52,0.04)] flex flex-col justify-between min-h-[138px]">
                            <div className="flex items-center justify-between">
                                <div className="w-10 h-10 rounded-xl bg-[#9BBBD4]/30 text-[#0B2534] flex items-center justify-center">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                        <polyline points="23 4 23 10 17 10" />
                                        <polyline points="1 20 1 14 7 14" />
                                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                                    </svg>
                                </div>
                                <span className="w-7 h-7 rounded-full border border-[#DCE6EC] text-[#264D5E] flex items-center justify-center text-xs">
                                    ↗
                                </span>
                            </div>
                            <div className="mt-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-[28px] font-bold tracking-[-0.03em] text-[#0B2534]">
                                        0
                                    </span>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#9BBBD4]/45 text-[#0B2534]">
                                        Hari ini
                                    </span>
                                </div>
                                <p className="text-[12.5px] font-medium text-[#264D5E]/80 mt-0.5">
                                    Transaksi Scan
                                </p>
                            </div>
                        </div>

                        {/* Card 5: Quick Action Cetak QR */}
                        <button
                            type="button"
                            className="bg-white hover:bg-[#F7FAFC] rounded-2xl p-5 border border-dashed border-[#9BBBD4] shadow-[0_2px_10px_rgba(11,37,52,0.03)] flex flex-col items-center justify-center gap-2.5 min-h-[138px] transition-colors cursor-pointer"
                        >
                            <div className="w-11 h-11 rounded-full bg-[#0B2534] text-white flex items-center justify-center">
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="3" width="7" height="7" />
                                    <rect x="14" y="3" width="7" height="7" />
                                    <rect x="3" y="14" width="7" height="7" />
                                    <rect x="14" y="14" width="3" height="3" />
                                    <line x1="21" y1="14" x2="21" y2="21" />
                                    <line x1="14" y1="21" x2="21" y2="21" />
                                </svg>
                            </div>
                            <span className="text-[13.5px] font-bold text-[#0B2534]">
                                Cetak Label QR
                            </span>
                        </button>
                    </section>

                    {/* Middle 3-Column Bento Grid */}
                    <section className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
                        {/* Column 1: Ringkasan Jenis Barang */}
                        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-[#DCE6EC] shadow-[0_2px_10px_rgba(11,37,52,0.04)] flex flex-col">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h2 className="text-[16px] font-bold text-[#0B2534]">
                                        Ringkasan Jenis Barang
                                    </h2>
                                    <div className="mt-1 flex items-baseline gap-1.5">
                                        <span className="text-[24px] font-bold tracking-[-0.03em] text-[#0B2534]">
                                            0
                                        </span>
                                        <span className="text-[13px] font-medium text-[#264D5E]/80">
                                            Jenis terdaftar
                                        </span>
                                    </div>
                                </div>
                                <span className="w-8 h-8 rounded-full border border-[#DCE6EC] text-[#264D5E] flex items-center justify-center text-xs">
                                    ↗
                                </span>
                            </div>

                            <div className="mt-6 flex-1 min-h-[220px] rounded-xl border border-dashed border-[#C5D4DE] bg-[#F7FAFC] flex flex-col items-center justify-center text-center p-6">
                                <div className="w-11 h-11 rounded-full bg-[#DCE6EC] text-[#264D5E] flex items-center justify-center mb-3">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                    </svg>
                                </div>
                                <p className="text-[13.5px] font-semibold text-[#0B2534]">
                                    Belum ada data senjata
                                </p>
                                <p className="mt-1 text-[12px] text-[#264D5E]/75 max-w-[230px]">
                                    Data jenis barang akan muncul di sini setelah pendataan awal dilakukan.
                                </p>
                            </div>
                        </div>

                        {/* Column 2: Aktivitas Transaksi Terbaru */}
                        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-[#DCE6EC] shadow-[0_2px_10px_rgba(11,37,52,0.04)] flex flex-col">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h2 className="text-[16px] font-bold text-[#0B2534]">
                                        Transaksi Terbaru
                                    </h2>
                                    <div className="mt-1 flex items-baseline gap-1.5">
                                        <span className="text-[24px] font-bold tracking-[-0.03em] text-[#0B2534]">
                                            0
                                        </span>
                                        <span className="text-[13px] font-medium text-[#264D5E]/80">
                                            Aktivitas tercatat
                                        </span>
                                    </div>
                                </div>
                                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#DCE6EC] text-[#264D5E]">
                                    Live
                                </span>
                            </div>

                            <div className="mt-6 flex-1 min-h-[220px] rounded-xl border border-dashed border-[#C5D4DE] bg-[#F7FAFC] flex flex-col items-center justify-center text-center p-6">
                                <div className="w-11 h-11 rounded-full bg-[#DCE6EC] text-[#264D5E] flex items-center justify-center mb-3">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                        <circle cx="12" cy="12" r="10" />
                                        <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                </div>
                                <p className="text-[13.5px] font-semibold text-[#0B2534]">
                                    Belum ada transaksi
                                </p>
                                <p className="mt-1 text-[12px] text-[#264D5E]/75 max-w-[230px]">
                                    Riwayat scan barang keluar dan masuk dari aplikasi petugas akan tampil otomatis.
                                </p>
                            </div>
                        </div>

                        {/* Column 3: Distribusi Stok per Kategori */}
                        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-[#DCE6EC] shadow-[0_2px_10px_rgba(11,37,52,0.04)] flex flex-col">
                            <div className="flex items-start justify-between">
                                <h2 className="text-[16px] font-bold text-[#0B2534]">
                                    Distribusi per Kategori
                                </h2>
                                <span className="text-[#264D5E] text-sm font-bold">•••</span>
                            </div>

                            <div className="mt-4 flex items-center justify-between text-[13px]">
                                <span className="text-[#264D5E]/80 font-medium">Total Kategori</span>
                                <span className="text-[20px] font-bold text-[#0B2534]">0</span>
                            </div>

                            {/* Segmented Bar Placeholder */}
                            <div className="mt-3 flex items-center gap-1.5 h-5">
                                <div className="h-full flex-[3] rounded-md bg-[#DCE6EC]" />
                                <div className="h-full flex-[2] rounded-md bg-[#DCE6EC]/80" />
                                <div className="h-full flex-[1.5] rounded-md bg-[#DCE6EC]/65" />
                                <div className="h-full flex-1 rounded-md bg-[#DCE6EC]/50" />
                            </div>

                            <div className="mt-6 flex-1 min-h-[168px] rounded-xl border border-dashed border-[#C5D4DE] bg-[#F7FAFC] flex flex-col items-center justify-center text-center p-5">
                                <p className="text-[13.5px] font-semibold text-[#0B2534]">
                                    Belum ada kategori
                                </p>
                                <p className="mt-1 text-[12px] text-[#264D5E]/75 max-w-[230px]">
                                    Tambahkan kategori barang seperti JAT ORGANIK atau JAT PENDIDIKAN terlebih dahulu.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Bottom 2-Column Row */}
                    <section className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
                        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-[#DCE6EC] shadow-[0_2px_10px_rgba(11,37,52,0.04)]">
                            <div className="flex items-center justify-between">
                                <h2 className="text-[16px] font-bold text-[#0B2534]">
                                    Rasio Ketersediaan Stok
                                </h2>
                                <span className="text-[#264D5E] text-sm font-bold">•••</span>
                            </div>
                            <div className="mt-2 flex items-baseline gap-2">
                                <span className="text-[28px] font-bold tracking-[-0.03em] text-[#0B2534]">
                                    0%
                                </span>
                                <span className="text-[12.5px] text-[#264D5E]/75">
                                    Total = Tersedia + Keluar
                                </span>
                            </div>
                            <div className="mt-5 h-3 w-full rounded-full bg-[#DCE6EC] overflow-hidden">
                                <div className="h-full w-0 bg-[#7A9159]" />
                            </div>
                            <p className="mt-3 text-[12px] text-[#264D5E]/75">
                                Menunggu data unit terdaftar.
                            </p>
                        </div>

                        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-[#DCE6EC] shadow-[0_2px_10px_rgba(11,37,52,0.04)]">
                            <div className="flex items-center justify-between">
                                <h2 className="text-[16px] font-bold text-[#0B2534]">
                                    Ringkasan Aktivitas Harian
                                </h2>
                                <span className="text-[#264D5E] text-sm font-bold">•••</span>
                            </div>
                            <div className="mt-4 grid grid-cols-12 gap-1.5">
                                {Array.from({ length: 36 }).map((_, index) => (
                                    <div
                                        key={index}
                                        className="aspect-square rounded-[4px] bg-[#DCE6EC]/70"
                                    />
                                ))}
                            </div>
                            <p className="mt-3 text-[12px] text-[#264D5E]/75">
                                Belum ada riwayat pemindaian QR.
                            </p>
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
}
