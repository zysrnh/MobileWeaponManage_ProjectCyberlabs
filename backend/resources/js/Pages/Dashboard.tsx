import { Badge } from '@/Components/Badge';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { StatCard } from '@/Components/StatCard';
import { WeaponImage } from '@/Components/WeaponImage';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    ArrowRightBoldDuotone, BoxBoldDuotone, CalendarBoldDuotone, CheckCircleBoldDuotone,
    ClockCircleBoldDuotone, LayersBoldDuotone, Logout2BoldDuotone, Widget2BoldDuotone,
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

    const maxCount = Math.max(1, ...topCategories.map(category => category.weapons_count));

    return (
        <AppLayout title="Dashboard" heading="Dashboard" actions={
            <span className="date-stamp">
                <CalendarBoldDuotone size={18} aria-hidden="true" />
                {new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}
            </span>
        }>
            <section className="overview animate-fade-up">
                <div className="overview-info">
                    <div className="eyebrow">Katalog senjata</div>
                    <h2>{jenisCount.toLocaleString('id-ID')} jenis <span>senjata</span></h2>
                    <p>{kategoriCount} kategori · {totalUnit.toLocaleString('id-ID')} unit terdaftar</p>
                    <div className="flex gap-3 flex-wrap mt-6">
                        <Link className="action primary" href="/weapons">
                            Data Senjata <ArrowRightBoldDuotone size={18} aria-hidden="true" />
                        </Link>
                        <Link className="action secondary" href="/stock">
                            <BoxBoldDuotone size={18} aria-hidden="true" />Kelola Stok
                        </Link>
                    </div>
                </div>
                <div className="overview-art">
                    <WeaponImage src="/images/weapons/AX338.png" variant="putih" alt="AX338" />
                    <span className="art-caption">AX338</span>
                </div>
            </section>
            <section className="metrics" aria-label="Ringkasan stok">
                <StatCard label="Total unit" value={totalUnit} icon={<Widget2BoldDuotone size={24} />} />
                <StatCard label="Tersedia" value={tersedia} badge={tersediaPct} tone="olive" icon={<CheckCircleBoldDuotone size={24} />} />
                <StatCard label="Sedang keluar" value={sedangKeluar} badge={keluarPct} tone="steel" icon={<Logout2BoldDuotone size={24} />} />
                <StatCard label="Transaksi hari ini" value={transaksiHariIni} icon={<ClockCircleBoldDuotone size={24} />} />
            </section>
            <div className="dashboard-lists grid lg:grid-cols-[1.3fr_1fr] gap-5">
                <Card className="dashboard-panel">
                    <Link className="panel-link" href="/history">
                        <h2>Riwayat terbaru</h2>
                        <span>{transaksiCount.toLocaleString('id-ID')} catatan <ArrowRightBoldDuotone size={16} /></span>
                    </Link>
                    {recentHistories.length ? (
                        <ul className="divide-y divide-border">
                            {recentHistories.map(item => {
                                const badge = HISTORY_BADGE_MAP[item.type];
                                return (
                                    <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                                        <div className="min-w-0">
                                            <strong className="block truncate">{item.weapon_name}</strong>
                                            <div className="truncate text-xs text-text-secondary mt-1">
                                                <span className="font-mono">{item.unit_code}</span>
                                                {item.borrower_name && ' · ' + item.borrower_name}
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <Badge tone={badge?.tone}>{badge?.label ?? item.type}</Badge>
                                            <div className="mt-1 text-xs tabular-nums text-text-secondary">{item.occurred_at}</div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : <EmptyState icon={<ClockCircleBoldDuotone size={24} />} title="Belum ada transaksi"
                            description="Riwayat stok dan peminjaman akan muncul di sini." />}
                </Card>
                <Card className="dashboard-panel">
                    <Link className="panel-link" href="/categories">
                        <h2>Jenis per kategori</h2>
                        <span>Semua <ArrowRightBoldDuotone size={16} /></span>
                    </Link>
                    {topCategories.length ? topCategories.map(cat => (
                        <Link key={cat.id} href={'/weapons?category=' + encodeURIComponent(cat.slug)} className="category-bar">
                            <span>{cat.name}</span><b>{cat.weapons_count}</b>
                            <i aria-hidden="true"><i style={{ width: (cat.weapons_count / maxCount * 100) + '%' }} /></i>
                        </Link>
                    )) : <EmptyState title="Belum ada kategori" description="Distribusi jenis senjata akan muncul di sini."
                            icon={<LayersBoldDuotone size={24} />} />}
                </Card>
            </div>
        </AppLayout>
    );
}
