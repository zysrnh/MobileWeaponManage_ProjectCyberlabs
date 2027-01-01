import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { StatCard } from '@/Components/StatCard';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    BoxBoldDuotone,
    CheckCircleBoldDuotone,
    ClockCircleBoldDuotone,
    FilterBoldDuotone,
    LayersBoldDuotone,
    Logout2BoldDuotone,
    RefreshCircleBoldDuotone,
    Widget2BoldDuotone,
} from '@icons-d2/react';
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
    recentHistories?: Array<{
        id: number;
        type: 'masuk' | 'keluar' | 'pinjam' | 'kembali';
        unit_code: string;
        weapon_name: string;
        borrower_name: string | null;
        occurred_at: string;
    }>;
}

const HISTORY_BADGE_MAP: Record<string, { label: string; tone: 'olive' | 'navy' | 'steel' | 'neutral' }> = {
    masuk: { label: 'Masuk', tone: 'olive' },
    keluar: { label: 'Keluar', tone: 'steel' },
    pinjam: { label: 'Pinjam', tone: 'navy' },
    kembali: { label: 'Kembali', tone: 'olive' },
};

export default function Dashboard({ stats, topCategories, recentHistories = [] }: DashboardProps) {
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
                            <FilterBoldDuotone size={16} className="text-white/85" />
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
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <StatCard
                    label="Total Unit"
                    value={totalUnit}
                    unit="Pucuk"
                    iconTone="navy"
                    className="animate-fade-up p-4"
                    style={{ animationDelay: '0ms' }}
                    icon={<Widget2BoldDuotone size={22} />}
                />

                <StatCard
                    label="Tersedia di Gudang"
                    value={tersedia}
                    unit="Pucuk"
                    badge={tersediaPct}
                    badgeTone="olive"
                    iconTone="olive"
                    className="animate-fade-up p-4"
                    style={{ animationDelay: '40ms' }}
                    icon={<CheckCircleBoldDuotone size={22} />}
                />

                <StatCard
                    label="Sedang Keluar"
                    value={sedangKeluar}
                    unit="Pucuk"
                    badge={keluarPct}
                    badgeTone="navy"
                    iconTone="steel"
                    className="animate-fade-up p-4"
                    style={{ animationDelay: '80ms' }}
                    icon={<Logout2BoldDuotone size={22} />}
                />

                <StatCard
                    label="History Hari Ini"
                    value={transaksiHariIni}
                    iconTone="soft"
                    className="animate-fade-up p-4"
                    style={{ animationDelay: '120ms' }}
                    icon={<RefreshCircleBoldDuotone size={22} />}
                />
            </section>

            {/* 3-Column Equal Height Cards */}
            <section className="mt-3.5 grid grid-cols-1 lg:grid-cols-3 gap-3.5 items-stretch">
                {/* Ringkasan Jenis Barang */}
                <Card
                    href={jenisCount > 0 ? '/weapons' : undefined}
                    className="animate-fade-up flex flex-col h-full p-4"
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
                                icon={<BoxBoldDuotone size={22} />}
                            />
                        </div>
                    )}
                </Card>

                {/* History Terbaru */}
                <Card
                    href="/history"
                    className="animate-fade-up flex flex-col h-full p-4"
                    style={{ animationDelay: '200ms' }}
                >
                    <div className="flex items-baseline justify-between gap-2 min-h-[28px]">
                        <h2 className="text-[16px] font-semibold text-navy leading-snug">
                            History Terbaru
                        </h2>
                        {transaksiCount > 0 && (
                            <span className="text-[13px] font-semibold text-text-secondary tabular-nums">
                                {transaksiCount.toLocaleString('id-ID')} catatan
                            </span>
                        )}
                    </div>

                    {recentHistories.length > 0 ? (
                        <ul className="mt-4 flex-1 space-y-2.5">
                            {recentHistories.map((item) => {
                                const badge = HISTORY_BADGE_MAP[item.type] ?? {
                                    label: item.type,
                                    tone: 'neutral' as const,
                                };
                                return (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-2.5 rounded-[12px] bg-[#F6F8FA] px-3.5 py-2.5"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <span className="font-mono text-[12px] font-bold text-navy">
                                                    {item.unit_code}
                                                </span>
                                                <Badge tone={badge.tone}>{badge.label}</Badge>
                                            </div>
                                            <div className="text-[11.5px] text-text-secondary truncate">
                                                {item.borrower_name
                                                    ? `${item.weapon_name} • ${item.borrower_name}`
                                                    : item.weapon_name}
                                            </div>
                                        </div>
                                        <span className="text-[11px] font-medium text-text-secondary tabular-nums shrink-0">
                                            {item.occurred_at}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="mt-4 flex-1 flex">
                            <EmptyState
                                title="Belum ada history"
                                description="Catatan stok masuk, keluar, dan peminjaman akan tampil di sini."
                                icon={<ClockCircleBoldDuotone size={22} />}
                            />
                        </div>
                    )}
                </Card>

                {/* Distribusi per Kategori */}
                <Card
                    href={kategoriCount > 0 ? '/categories' : undefined}
                    className="animate-fade-up flex flex-col h-full p-4"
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
                                icon={<LayersBoldDuotone size={22} />}
                            />
                        </div>
                    )}
                </Card>
            </section>
        </AppLayout>
    );
}
