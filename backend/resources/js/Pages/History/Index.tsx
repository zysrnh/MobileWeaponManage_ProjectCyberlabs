import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { SelectDropdown } from '@/Components/SelectDropdown';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    ArrowLeftBoldDuotone,
    ArrowRightBoldDuotone,
    ClockCircleBoldDuotone,
    CloseLinear,
    MagnifierBoldDuotone,
} from '@icons-d2/react';
import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

type HistoryType = 'masuk' | 'keluar' | 'pinjam' | 'kembali';

interface HistoryItem {
    id: number;
    type: HistoryType;
    unit_code: string;
    weapon_id: number;
    weapon_name: string;
    weapon_prefix: string;
    category_name: string;
    borrower_name: string | null;
    borrower_unit: string | null;
    notes: string | null;
    user_name: string;
    occurred_date: string;
    occurred_time: string;
    occurred_full: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface HistoryIndexProps {
    histories: {
        data: HistoryItem[];
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
        links: PaginationLink[];
    };
    summary: {
        total: number;
        masuk: number;
        keluar: number;
        pinjam: number;
        kembali: number;
    };
    availableMonths: string[];
    filters: {
        search: string;
        type: string;
        month: string;
        date: string;
    };
}

const TYPE_META: Record<
    HistoryType,
    { label: string; tone: 'olive' | 'steel' | 'navy' | 'neutral' }
> = {
    masuk: { label: 'Masuk', tone: 'olive' },
    keluar: { label: 'Keluar', tone: 'steel' },
    pinjam: { label: 'Pinjam', tone: 'navy' },
    kembali: { label: 'Kembali', tone: 'olive' },
};

function formatMonthLabel(ym: string): string {
    const [year, month] = ym.split('-');
    const monthNames = [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember',
    ];
    const idx = Number(month) - 1;
    return `${monthNames[idx] ?? month} ${year}`;
}

function renderLinkContent(label: string) {
    if (label.includes('Previous')) {
        return (
            <span className="inline-flex items-center gap-1.5">
                <ArrowLeftBoldDuotone size={15} />
                <span>Sebelumnya</span>
            </span>
        );
    }
    if (label.includes('Next')) {
        return (
            <span className="inline-flex items-center gap-1.5">
                <span>Berikutnya</span>
                <ArrowRightBoldDuotone size={15} />
            </span>
        );
    }
    return label.replace(/&laquo;/g, '«').replace(/&raquo;/g, '»');
}

export default function HistoryIndex({
    histories,
    summary,
    availableMonths,
    filters,
}: HistoryIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [type, setType] = useState(filters.type);
    const [month, setMonth] = useState(filters.month);
    const [date, setDate] = useState(filters.date);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            const trimmed = search.trim();
            router.get(
                '/history',
                {
                    ...(trimmed ? { search: trimmed } : {}),
                    ...(type ? { type } : {}),
                    ...(month ? { month } : {}),
                    ...(date ? { date } : {}),
                },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 220);

        return () => clearTimeout(timer);
    }, [search, type, month, date]);

    const handleReset = () => {
        setSearch('');
        setType('');
        setMonth('');
        setDate('');
    };

    const typeOptions = [
        { value: '', label: `Semua Aktivitas (${summary.total})` },
        { value: 'masuk', label: `Masuk (${summary.masuk})` },
        { value: 'keluar', label: `Keluar (${summary.keluar})` },
        { value: 'pinjam', label: `Pinjam (${summary.pinjam})` },
        { value: 'kembali', label: `Kembali (${summary.kembali})` },
    ];

    const monthOptions = [
        { value: '', label: 'Semua Bulan & Tahun' },
        ...availableMonths.map((ym) => ({
            value: ym,
            label: formatMonthLabel(ym),
        })),
    ];

    const hasActiveFilters = Boolean(search || type || month || date);

    return (
        <AppLayout
            title="History"
            heading="History Masuk, Keluar & Peminjaman"
            actions={
                <Badge tone="olive" className="text-[12.5px] px-3.5 py-1.5">
                    {summary.total.toLocaleString('id-ID')} Total Catatan
                </Badge>
            }
        >
            {/* Summary Strip */}
            <section className="animate-fade-up grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                <Card className="p-2.5 rounded-[10px]">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-text-secondary">
                        Stok Masuk
                    </div>
                    <div className="mt-0.5 text-[20px] font-bold text-olive tabular-nums leading-tight">
                        {summary.masuk.toLocaleString('id-ID')}
                    </div>
                </Card>
                <Card className="p-2.5 rounded-[10px]">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-text-secondary">
                        Stok Keluar
                    </div>
                    <div className="mt-0.5 text-[20px] font-bold text-navy-700 tabular-nums leading-tight">
                        {summary.keluar.toLocaleString('id-ID')}
                    </div>
                </Card>
                <Card className="p-2.5 rounded-[10px]">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-text-secondary">
                        Peminjaman
                    </div>
                    <div className="mt-0.5 text-[20px] font-bold text-navy tabular-nums leading-tight">
                        {summary.pinjam.toLocaleString('id-ID')}
                    </div>
                </Card>
                <Card className="p-2.5 rounded-[10px]">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-text-secondary">
                        Pengembalian
                    </div>
                    <div className="mt-0.5 text-[20px] font-bold text-olive tabular-nums leading-tight">
                        {summary.kembali.toLocaleString('id-ID')}
                    </div>
                </Card>
            </section>

            {/* Filter Bar */}
            <Card className="relative z-30 animate-fade-up mb-3 p-2.5 rounded-[10px]">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <div className="md:col-span-5 relative">
                        <MagnifierBoldDuotone
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari kode unit, senjata, peminjam..."
                            className="w-full h-11 pl-10 pr-9 rounded-[8px] bg-[#F6F8FA] border border-border text-[13.5px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-text-secondary hover:text-navy hover:bg-border/60 cursor-pointer"
                                aria-label="Hapus pencarian"
                            >
                                <CloseLinear size={14} />
                            </button>
                        )}
                    </div>

                    <SelectDropdown
                        value={type}
                        onChange={setType}
                        options={typeOptions}
                        ariaLabel="Filter jenis aktivitas"
                        className="md:col-span-3"
                    />

                    <SelectDropdown
                        value={month}
                        onChange={setMonth}
                        options={monthOptions}
                        ariaLabel="Filter bulan dan tahun"
                        className="md:col-span-2"
                    />

                    <div className="md:col-span-2 flex items-center gap-2">
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            aria-label="Filter tanggal spesifik"
                            className="w-full h-11 px-3 rounded-[8px] bg-[#F6F8FA] border border-border text-[13px] font-medium text-navy outline-none focus:border-navy-700 focus:bg-white"
                        />
                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="h-11 px-3 rounded-[8px] shrink-0"
                                onClick={handleReset}
                                title="Reset Filter"
                            >
                                <CloseLinear size={15} />
                            </Button>
                        )}
                    </div>
                </div>
            </Card>

            {/* History List / Table */}
            {histories.data.length === 0 ? (
                <Card className="animate-fade-up rounded-[10px]">
                    <EmptyState
                        icon={<ClockCircleBoldDuotone size={24} />}
                        title={
                            summary.total === 0
                                ? 'Belum ada catatan history'
                                : 'Catatan history tidak ditemukan'
                        }
                        description={
                            summary.total === 0
                                ? 'Aktivitas tambah stok, hapus stok, dan peminjaman akan otomatis tercatat di sini.'
                                : 'Coba ubah kata kunci pencarian atau filter tanggal/jenis aktivitas.'
                        }
                        actionLabel={hasActiveFilters ? 'Reset Filter' : undefined}
                        onAction={hasActiveFilters ? handleReset : undefined}
                    />
                </Card>
            ) : (
                <>
                    <Card className="animate-fade-up rounded-[10px] p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#F6F8FA] border-b border-border text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                                        <th className="py-2 px-4">Waktu (Tgl / Bln / Thn / Jam)</th>
                                        <th className="py-2 px-4">Aktivitas</th>
                                        <th className="py-2 px-4">Kode Unit</th>
                                        <th className="py-2 px-4">Senjata</th>
                                        <th className="py-2 px-4">Peminjam / Keterangan</th>
                                        <th className="py-2 px-4">Petugas</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border text-[12.5px]">
                                    {histories.data.map((item) => {
                                        const meta = TYPE_META[item.type] ?? {
                                            label: item.type,
                                            tone: 'neutral' as const,
                                        };
                                        return (
                                            <tr
                                                key={item.id}
                                                className="hover:bg-[#FAFBFD] transition-colors"
                                            >
                                                <td className="py-1.5 px-4 whitespace-nowrap">
                                                    <div className="font-semibold text-navy tabular-nums">
                                                        {item.occurred_date}
                                                    </div>
                                                    <div className="text-[11px] font-mono text-text-secondary tabular-nums">
                                                        {item.occurred_time} WIB
                                                    </div>
                                                </td>
                                                <td className="py-1.5 px-4 whitespace-nowrap">
                                                    <Badge tone={meta.tone}>{meta.label}</Badge>
                                                </td>
                                                <td className="py-1.5 px-4 whitespace-nowrap">
                                                    <span className="font-mono text-[12.5px] font-bold text-navy">
                                                        {item.unit_code}
                                                    </span>
                                                </td>
                                                <td className="py-1.5 px-4 min-w-[200px]">
                                                    <Link
                                                        href={`/weapons/${item.weapon_id}`}
                                                        className="font-semibold text-navy hover:text-navy-700 hover:underline"
                                                    >
                                                        {item.weapon_name}
                                                    </Link>
                                                    <div className="text-[11px] text-text-secondary">
                                                        {item.category_name}
                                                    </div>
                                                </td>
                                                <td className="py-1.5 px-4 min-w-[210px]">
                                                    {item.borrower_name ? (
                                                        <div>
                                                            <div className="font-semibold text-navy">
                                                                {item.borrower_name}
                                                                {item.borrower_unit
                                                                    ? ` (${item.borrower_unit})`
                                                                    : ''}
                                                            </div>
                                                            {item.notes && (
                                                                <div className="text-[11.5px] text-text-secondary">
                                                                    {item.notes}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-text-secondary">
                                                            {item.notes ?? '-'}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-4 whitespace-nowrap text-text-secondary font-medium">
                                                    {item.user_name}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    {histories.last_page > 1 && (
                        <nav
                            aria-label="Pagination"
                            className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-[8px] px-4 py-2 shadow-[var(--shadow-card)]"
                        >
                            <p className="text-[13px] text-text-secondary tabular-nums">
                                Menampilkan <span className="font-semibold text-navy">{histories.from ?? 0}</span>
                                {' '}–{' '}
                                <span className="font-semibold text-navy">{histories.to ?? 0}</span> dari{' '}
                                <span className="font-semibold text-navy">{histories.total}</span> catatan
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {histories.links.map((link, idx) => {
                                    const content = renderLinkContent(link.label);
                                    if (!link.url) {
                                        return (
                                            <span
                                                key={`${link.label}-${idx}`}
                                                className="px-3 py-1.5 rounded-[6px] text-[12.5px] font-medium text-text-secondary/45 border border-border/60 bg-[#F6F8FA] cursor-not-allowed select-none inline-flex items-center"
                                            >
                                                {content}
                                            </span>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={`${link.label}-${idx}`}
                                            href={link.url}
                                            preserveScroll
                                            className={`btn-press px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold border tabular-nums inline-flex items-center ${
                                                link.active
                                                    ? 'bg-navy text-white border-navy'
                                                    : 'bg-surface text-navy border-border hover:bg-bg'
                                            }`}
                                        >
                                            {content}
                                        </Link>
                                    );
                                })}
                            </div>
                        </nav>
                    )}
                </>
            )}
        </AppLayout>
    );
}
