import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { QrCode } from '@/Components/QrCode';
import { SelectDropdown } from '@/Components/SelectDropdown';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    AddCircleBoldDuotone,
    ArrowLeftBoldDuotone,
    ArrowRightBoldDuotone,
    BoxBoldDuotone,
    CheckCircleBoldDuotone,
    CloseLinear,
    GalleryBoldDuotone,
    Logout2BoldDuotone,
    MagnifierBoldDuotone,
    QrCodeBoldDuotone,
} from '@icons-d2/react';
import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

interface UnitItem {
    id: number;
    code: string;
    status: 'tersedia' | 'keluar';
    last_transaction_at: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedUnits {
    data: UnitItem[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface WeaponDetailProps {
    weapon: {
        id: number;
        name: string;
        unit: string;
        code_prefix: string;
        image_path: string | null;
        category: {
            id: number;
            name: string;
            slug: string;
        };
        total_units: number;
        available_units: number;
        out_units: number;
    };
    units: PaginatedUnits;
    filters: {
        search: string;
        status: string;
    };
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

export default function WeaponShow({ weapon, units, filters }: WeaponDetailProps) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            const trimmed = search.trim();
            router.get(
                `/weapons/${weapon.id}`,
                {
                    ...(trimmed ? { search: trimmed } : {}),
                    ...(status ? { status } : {}),
                },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 220);

        return () => clearTimeout(timer);
    }, [search, status, weapon.id]);

    const handleReset = () => {
        setSearch('');
        setStatus('');
    };

    const statusOptions = [
        { value: '', label: `Semua Status (${weapon.total_units})` },
        { value: 'tersedia', label: `Tersedia (${weapon.available_units})` },
        { value: 'keluar', label: `Keluar (${weapon.out_units})` },
    ];

    return (
        <AppLayout
            title={weapon.name}
            heading={weapon.name}
            actions={
                <>
                    <Link href="/weapons">
                        <Button variant="header" size="sm">
                            <ArrowLeftBoldDuotone size={16} />
                            <span>Kembali</span>
                        </Button>
                    </Link>
                    <Link href={`/qr-print?mode=weapon&weapon_id=${weapon.id}`}>
                        <Button variant="header" size="sm">
                            <QrCodeBoldDuotone size={16} />
                            <span>Cetak QR</span>
                        </Button>
                    </Link>
                    <Link href={`/weapons/${weapon.id}/stock`}>
                        <Button variant="surface" size="sm">
                            <AddCircleBoldDuotone size={16} />
                            <span>Kelola Stok</span>
                        </Button>
                    </Link>
                </>
            }
        >
            {/* Weapon Summary + Stock Overview Card */}
            <Card className="animate-fade-up mb-5 p-5 rounded-[10px]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-4 rounded-[8px] bg-[#F6F8FA] border border-border p-4 flex items-center justify-center min-h-[140px]">
                        {weapon.image_path ? (
                            <img
                                src={weapon.image_path}
                                alt={weapon.name}
                                className="max-h-[112px] w-full object-contain"
                            />
                        ) : (
                            <GalleryBoldDuotone size={36} className="text-text-secondary/45" />
                        )}
                    </div>

                    <div className="lg:col-span-8 flex flex-col justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="navy">{weapon.category.name}</Badge>
                            <Badge tone="neutral">Satuan: {weapon.unit}</Badge>
                            <Badge tone="neutral" className="font-mono">
                                Prefix: {weapon.code_prefix}
                            </Badge>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div className="rounded-[8px] bg-[#F6F8FA] border border-border p-3.5 flex items-center justify-between">
                                <div>
                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                        Total Unit
                                    </div>
                                    <div className="mt-1 text-[24px] font-bold text-navy tabular-nums leading-none">
                                        {weapon.total_units.toLocaleString('id-ID')}
                                    </div>
                                </div>
                                <BoxBoldDuotone size={24} className="text-navy-700" />
                            </div>

                            <div className="rounded-[8px] bg-[#F6F8FA] border border-border p-3.5 flex items-center justify-between">
                                <div>
                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                        Tersedia
                                    </div>
                                    <div className="mt-1 text-[24px] font-bold text-olive tabular-nums leading-none">
                                        {weapon.available_units.toLocaleString('id-ID')}
                                    </div>
                                </div>
                                <CheckCircleBoldDuotone size={24} className="text-olive" />
                            </div>

                            <div className="rounded-[8px] bg-[#F6F8FA] border border-border p-3.5 flex items-center justify-between">
                                <div>
                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                                        Sedang Keluar
                                    </div>
                                    <div className="mt-1 text-[24px] font-bold text-navy-700 tabular-nums leading-none">
                                        {weapon.out_units.toLocaleString('id-ID')}
                                    </div>
                                </div>
                                <Logout2BoldDuotone size={24} className="text-navy-700" />
                            </div>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Live Search + Custom Status Select */}
            <Card className="animate-fade-up relative z-30 mb-5 p-4 rounded-[10px]">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <div className="relative flex-1">
                        <MagnifierBoldDuotone
                            size={18}
                            className="text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={`Ketik kode unit untuk mencari (contoh: ${weapon.code_prefix}-0001)...`}
                            className="w-full h-10 pl-10 pr-10 rounded-[8px] bg-[#F6F8FA] border border-border text-[14px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white transition-colors"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Hapus pencarian"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-navy cursor-pointer"
                            >
                                <CloseLinear size={16} />
                            </button>
                        )}
                    </div>

                    <SelectDropdown
                        value={status}
                        onChange={setStatus}
                        options={statusOptions}
                        ariaLabel="Filter status unit"
                        className="md:w-56"
                    />
                </div>
            </Card>

            {/* Unit List + QR Code */}
            {units.data.length === 0 ? (
                <Card className="animate-fade-up rounded-[10px]">
                    <EmptyState
                        title={
                            weapon.total_units === 0
                                ? 'Belum ada unit stok terdaftar'
                                : 'Kode unit tidak ditemukan'
                        }
                        description={
                            weapon.total_units === 0
                                ? 'Tambahkan unit melalui halaman Kelola Stok untuk menghasilkan QR per unit.'
                                : 'Coba ubah kode pencarian atau pilih status lain.'
                        }
                        actionLabel={
                            weapon.total_units === 0
                                ? 'Kelola Stok'
                                : filters.search || filters.status
                                  ? 'Reset Filter'
                                  : undefined
                        }
                        onAction={
                            weapon.total_units === 0
                                ? () => router.visit(`/weapons/${weapon.id}/stock`)
                                : filters.search || filters.status
                                  ? handleReset
                                  : undefined
                        }
                        icon={<QrCodeBoldDuotone size={22} />}
                    />
                </Card>
            ) : (
                <>
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {units.data.map((unit) => (
                            <div
                                key={unit.id}
                                className="bg-surface rounded-[8px] border border-border shadow-[var(--shadow-card)] p-4 flex items-center justify-between gap-3"
                            >
                                <div className="min-w-0 space-y-2">
                                    <div>
                                        <div className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                            Kode Unit
                                        </div>
                                        <div className="font-mono text-[15px] font-bold text-navy truncate">
                                            {unit.code}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        {unit.status === 'tersedia' ? (
                                            <Badge tone="olive">Tersedia</Badge>
                                        ) : (
                                            <Badge tone="steel">Keluar</Badge>
                                        )}
                                    </div>

                                    <div className="text-[11px] text-text-secondary">
                                        {unit.last_transaction_at
                                            ? `Terakhir scan: ${unit.last_transaction_at}`
                                            : 'Belum pernah keluar'}
                                    </div>
                                </div>

                                <QrCode value={unit.code} size={76} />
                            </div>
                        ))}
                    </section>

                    {units.last_page > 1 && (
                        <nav
                            aria-label="Pagination"
                            className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-[8px] px-4 py-3 shadow-[var(--shadow-card)]"
                        >
                            <p className="text-[13px] text-text-secondary tabular-nums">
                                Menampilkan <span className="font-semibold text-navy">{units.from ?? 0}</span>
                                {' '}–{' '}
                                <span className="font-semibold text-navy">{units.to ?? 0}</span> dari{' '}
                                <span className="font-semibold text-navy">{units.total}</span> unit
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {units.links.map((link, idx) => {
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
