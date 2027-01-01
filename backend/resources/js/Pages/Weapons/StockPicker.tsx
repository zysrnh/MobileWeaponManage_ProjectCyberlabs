import { Badge } from '@/Components/Badge';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { SelectDropdown } from '@/Components/SelectDropdown';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    AddCircleBoldDuotone,
    ArrowLeftBoldDuotone,
    ArrowRightBoldDuotone,
    BoxBoldDuotone,
    CloseLinear,
    GalleryBoldDuotone,
    MagnifierBoldDuotone,
} from '@icons-d2/react';
import { Link } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    weapons_count: number;
}

interface WeaponItem {
    id: number;
    category_id: number;
    name: string;
    unit: string;
    code_prefix: string;
    image_path: string | null;
    units_count: number;
    category: {
        id: number;
        name: string;
        slug: string;
    };
}

interface StockPickerProps {
    categories: CategoryItem[];
    weapons: WeaponItem[];
}

export default function StockPicker({ categories, weapons }: StockPickerProps) {
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [previewOpen, setPreviewOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const searchBoxRef = useRef<HTMLDivElement>(null);

    const perPage = 12;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
                setPreviewOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredWeapons = useMemo(() => {
        const q = search.trim().toLowerCase();
        return weapons.filter((w) => {
            if (categoryFilter && w.category.slug !== categoryFilter) {
                return false;
            }
            if (!q) return true;
            return (
                w.name.toLowerCase().includes(q) ||
                w.code_prefix.toLowerCase().includes(q) ||
                w.category.name.toLowerCase().includes(q)
            );
        });
    }, [weapons, search, categoryFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredWeapons.length / perPage));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedWeapons = useMemo(() => {
        const start = (safePage - 1) * perPage;
        return filteredWeapons.slice(start, start + perPage);
    }, [filteredWeapons, safePage]);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, categoryFilter]);

    const totalUnits = useMemo(
        () => weapons.reduce((acc, w) => acc + w.units_count, 0),
        [weapons],
    );

    const categoryOptions = [
        { value: '', label: `Semua Kategori (${categories.length})` },
        ...categories.map((cat) => ({
            value: cat.slug,
            label: `${cat.name} (${cat.weapons_count})`,
        })),
    ];

    return (
        <AppLayout
            title="Kelola Stok"
            heading="Kelola Stok Senjata"
            actions={
                <Badge tone="olive" className="text-[12.5px] px-3.5 py-1.5">
                    {totalUnits.toLocaleString('id-ID')} Total Unit Terdaftar
                </Badge>
            }
        >
            <Card className="relative z-30 animate-fade-up mb-5 p-4 rounded-[10px]">
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                    <div ref={searchBoxRef} className="relative flex-1">
                        <MagnifierBoldDuotone
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                        />
                        <input
                            type="text"
                            value={search}
                            onFocus={() => setPreviewOpen(true)}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPreviewOpen(true);
                            }}
                            placeholder="Cari senjata atau prefix kode untuk input / hapus stok..."
                            className="w-full h-11 pl-10 pr-9 rounded-[8px] bg-[#F6F8FA] border border-border text-[13.5px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setPreviewOpen(false);
                                }}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-text-secondary hover:text-navy hover:bg-border/60 cursor-pointer"
                                aria-label="Hapus pencarian"
                            >
                                <CloseLinear size={14} />
                            </button>
                        )}

                        {previewOpen && search.trim().length > 0 && (
                            <div className="animate-dropdown-in absolute left-0 right-0 mt-1.5 rounded-[10px] bg-surface border border-border shadow-[var(--shadow-card-hover)] overflow-hidden z-40">
                                <div className="px-3.5 py-2 bg-[#F6F8FA] border-b border-border flex items-center justify-between text-[11px] font-semibold text-text-secondary">
                                    <span>Preview Hasil ({filteredWeapons.length})</span>
                                    <span>Klik untuk kelola stok</span>
                                </div>

                                {filteredWeapons.length === 0 ? (
                                    <div className="px-4 py-4 text-[13px] text-text-secondary text-center">
                                        Tidak ada senjata yang cocok dengan &ldquo;{search}&rdquo;.
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-border max-h-72 overflow-y-auto">
                                        {filteredWeapons.slice(0, 5).map((item) => (
                                            <li key={item.id}>
                                                <Link
                                                    href={`/weapons/${item.id}/stock`}
                                                    onClick={() => setPreviewOpen(false)}
                                                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F6F8FA] transition-colors"
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="w-12 h-9 rounded-[6px] bg-[#F6F8FA] border border-border flex items-center justify-center p-1 shrink-0">
                                                            {item.image_path ? (
                                                                <img
                                                                    src={item.image_path}
                                                                    alt={item.name}
                                                                    className="w-full h-full object-contain"
                                                                />
                                                            ) : (
                                                                <GalleryBoldDuotone
                                                                    size={16}
                                                                    className="text-text-secondary/50"
                                                                />
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="text-[13px] font-bold text-navy truncate">
                                                                {item.name}
                                                            </div>
                                                            <div className="text-[11px] text-text-secondary truncate">
                                                                {item.category.name}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-[6px] bg-bg text-navy-700">
                                                            {item.code_prefix}
                                                        </span>
                                                        <span className="text-[11.5px] font-semibold text-text-secondary tabular-nums">
                                                            {item.units_count} {item.unit}
                                                        </span>
                                                    </div>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>

                    <SelectDropdown
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        options={categoryOptions}
                        ariaLabel="Filter kategori senjata"
                        className="md:w-72"
                    />
                </div>
            </Card>

            {filteredWeapons.length === 0 ? (
                <Card className="animate-fade-up rounded-[10px]">
                    <EmptyState
                        icon={<BoxBoldDuotone size={24} />}
                        title="Senjata tidak ditemukan"
                        description="Coba ubah kata kunci pencarian atau pilih kategori lain."
                        actionLabel="Reset Filter"
                        onAction={() => {
                            setSearch('');
                            setCategoryFilter('');
                        }}
                    />
                </Card>
            ) : (
                <>
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                        {paginatedWeapons.map((weapon) => (
                            <Link
                                key={weapon.id}
                                href={`/weapons/${weapon.id}/stock`}
                                className="card-interactive bg-surface rounded-[8px] border border-border shadow-[var(--shadow-card)] p-3.5 flex items-center gap-3 hover:border-navy-700"
                            >
                                <div className="w-16 h-14 rounded-[6px] bg-[#F6F8FA] border border-border p-1.5 flex items-center justify-center shrink-0">
                                    {weapon.image_path ? (
                                        <img
                                            src={weapon.image_path}
                                            alt={weapon.name}
                                            className="max-h-11 w-full object-contain"
                                            loading="lazy"
                                        />
                                    ) : (
                                        <GalleryBoldDuotone
                                            size={20}
                                            className="text-text-secondary/45"
                                        />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="text-[10.5px] font-medium text-text-secondary truncate">
                                        {weapon.category.name}
                                    </div>
                                    <div className="text-[13.5px] font-bold text-navy truncate">
                                        {weapon.name}
                                    </div>
                                    <div className="mt-1 flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-mono text-[10.5px] font-bold text-navy-700 bg-[#EEF2F5] px-1.5 py-0.5 rounded-[4px]">
                                                {weapon.code_prefix}
                                            </span>
                                            <span className="text-[11px] font-semibold text-text-secondary tabular-nums">
                                                {weapon.units_count} {weapon.unit}
                                            </span>
                                        </div>
                                        <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-olive shrink-0">
                                            <AddCircleBoldDuotone size={14} />
                                            <span>Kelola</span>
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </section>

                    {totalPages > 1 && (
                        <nav
                            aria-label="Pagination"
                            className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-[8px] px-4 py-2.5 shadow-[var(--shadow-card)]"
                        >
                            <p className="text-[13px] text-text-secondary tabular-nums">
                                Menampilkan{' '}
                                <span className="font-semibold text-navy">
                                    {(safePage - 1) * perPage + 1}
                                </span>
                                {' '}–{' '}
                                <span className="font-semibold text-navy">
                                    {Math.min(safePage * perPage, filteredWeapons.length)}
                                </span>{' '}
                                dari <span className="font-semibold text-navy">{filteredWeapons.length}</span> senjata
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    className="px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold border border-border bg-surface text-navy hover:bg-bg disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                    <ArrowLeftBoldDuotone size={15} />
                                    <span>Sebelumnya</span>
                                </button>

                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                                    <button
                                        key={pageNum}
                                        type="button"
                                        onClick={() => setCurrentPage(pageNum)}
                                        className={`px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold border tabular-nums cursor-pointer ${
                                            pageNum === safePage
                                                ? 'bg-navy text-white border-navy'
                                                : 'bg-surface text-navy border-border hover:bg-bg'
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                    className="px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold border border-border bg-surface text-navy hover:bg-bg disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                    <span>Berikutnya</span>
                                    <ArrowRightBoldDuotone size={15} />
                                </button>
                            </div>
                        </nav>
                    )}
                </>
            )}
        </AppLayout>
    );
}
