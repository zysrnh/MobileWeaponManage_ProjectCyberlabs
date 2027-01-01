import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { StatCard } from '@/Components/StatCard';
import { AppLayout } from '@/Layouts/AppLayout';
import { Link } from '@inertiajs/react';

interface DashboardProps {
    stats: {
        totalUnit: number;
        tersedia: number;
        sedangKeluar: number;
        transaksiHariIni: number;
        jenisCount: number;
        kategoriCount: number;
        transaksiCount: number;
    };
    topCategories: Array<{
        id: number;
        name: string;
        slug: string;
        weapons_count: number;
    }>;
}

export default function Dashboard({ stats, topCategories }: DashboardProps) {
    const { totalUnit, tersedia, sedangKeluar, transaksiHariIni, jenisCount, kategoriCount, transaksiCount } = stats;

    const tersediaPct = totalUnit > 0 ? `${Math.round((tersedia / totalUnit) * 100)}%` : undefined;
    const keluarPct = totalUnit > 0 ? `${Math.round((sedangKeluar / totalUnit) * 100)}%` : undefined;

    return (
        <AppLayout
            title="Dashboard"
            heading="Dashboard"
            actions={
                <>
                    <Link href="/categories">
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
                    </Link>

                    <Link href="/weapons">
                        <Button variant="surface">Lihat Data Senjata</Button>
                    </Link>
                </>
            }
        >
            {/* 4-Column Stat Grid */}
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
                    href={jenisCount > 0 ? '/weapons' : undefined}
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

                    {jenisCount > 0 ? (
                        <div className="mt-4 flex-1 flex flex-col justify-between rounded-[12px] bg-[#F6F8FA] p-5">
                            <div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-[32px] font-bold tracking-[-0.03em] text-navy tabular-nums">
                                        {jenisCount.toLocaleString('id-ID')}
                                    </span>
                                    <span className="text-[13px] font-medium text-text-secondary">
                                        model terdaftar
                                    </span>
                                </div>
                                <p className="mt-2 text-[13px] text-text-secondary">
                                    Katalog jenis senjata terdaftar. Kode QR akan dibuat per unit saat pendataan stok.
                                </p>
                            </div>
                            <div className="mt-4">
                                <Badge tone="neutral">Katalog</Badge>
                            </div>
                        </div>
                    ) : (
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
                    )}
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
                    href={kategoriCount > 0 ? '/categories' : undefined}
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

                    {topCategories.length > 0 ? (
                        <ul className="mt-4 flex-1 space-y-2.5">
                            {topCategories.map((cat) => (
                                <li
                                    key={cat.id}
                                    className="flex items-center justify-between gap-3 rounded-[12px] bg-[#F6F8FA] px-3.5 py-2.5"
                                >
                                    <span className="text-[13px] font-medium text-navy truncate">
                                        {cat.name}
                                    </span>
                                    <span className="text-[13px] font-bold text-navy-700 tabular-nums shrink-0">
                                        {cat.weapons_count}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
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
                    )}
                </Card>
            </section>
        </AppLayout>
    );
}
