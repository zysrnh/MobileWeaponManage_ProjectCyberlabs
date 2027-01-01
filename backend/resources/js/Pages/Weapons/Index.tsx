import { Badge } from '@/Components/Badge';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { SelectDropdown } from '@/Components/SelectDropdown';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    AddCircleBoldDuotone,
    ArrowLeftBoldDuotone,
    ArrowRightBoldDuotone,
    CloseLinear,
    EyeBoldDuotone,
    GalleryBoldDuotone,
    MagnifierBoldDuotone,
} from '@icons-d2/react';
import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

interface WeaponItem {
    id: number;
    name: string;
    unit: string;
    code_prefix: string;
    image_path: string | null;
    units_count: number;
    available_units_count: number;
    out_units_count: number;
    category: {
        id: number;
        name: string;
        slug: string;
    };
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedWeapons {
    data: WeaponItem[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    weapons_count: number;
}

interface WeaponsIndexProps {
    weapons: PaginatedWeapons;
    categories: CategoryItem[];
    filters: {
        search: string;
        category: string;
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

export default function WeaponsIndex({ weapons, categories, filters }: WeaponsIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [category, setCategory] = useState(filters.category);
    const [previewOpen, setPreviewOpen] = useState(false);

    const searchBoxRef = useRef<HTMLDivElement>(null);
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            const trimmed = search.trim();
            router.get(
                '/weapons',
                {
                    ...(trimmed ? { search: trimmed } : {}),
                    ...(category ? { category } : {}),
                },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 220);

        return () => clearTimeout(timer);
    }, [search, category]);

    useEffect(() => {
        const handleOutside = (event: MouseEvent) => {
            if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
                setPreviewOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    const handleReset = () => {
        setSearch('');
        setCategory('');
        setPreviewOpen(false);
    };

    const categoryOptions = [
        { value: '', label: `Semua Kategori (${categories.length})` },
        ...categories.map((cat) => ({
            value: cat.slug,
            label: `${cat.name} (${cat.weapons_count})`,
        })),
    ];

    const showPreview = previewOpen && search.trim().length > 0;

    return (
        <AppLayout
            title="Data Senjata"
            heading="Data Senjata"
            actions={
                <Badge tone="olive" className="px-3.5 py-1.5 text-[12px]">
                    {weapons.total.toLocaleString('id-ID')} Jenis
                </Badge>
            }
        >
            {/* Live Search + Preview Dropdown + Custom Category Select */}
            <Card className="animate-fade-up relative z-30 mb-3.5 p-3 rounded-[10px]">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <div ref={searchBoxRef} className="relative flex-1">
                        <MagnifierBoldDuotone
                            size={18}
                            className="text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                        <input
                            type="text"
                            value={search}
                            onFocus={() => setPreviewOpen(true)}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPreviewOpen(true);
                            }}
                            placeholder="Ketik nama senjata atau prefix untuk mencari..."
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

                        {/* Live Preview Card Dropdown */}
                        {showPreview && (
                            <div className="animate-dropdown-in absolute left-0 right-0 mt-1.5 rounded-[10px] bg-surface border border-border shadow-[var(--shadow-card-hover)] overflow-hidden z-40">
                                <div className="px-3.5 py-2 bg-[#F6F8FA] border-b border-border flex items-center justify-between text-[11px] font-semibold text-text-secondary">
                                    <span>Preview Hasil ({weapons.total})</span>
                                    <span>Klik untuk buka detail</span>
                                </div>

                                {weapons.data.length === 0 ? (
                                    <div className="px-4 py-4 text-[13px] text-text-secondary text-center">
                                        Tidak ada senjata yang cocok dengan &ldquo;{search}&rdquo;.
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-border max-h-72 overflow-y-auto">
                                        {weapons.data.slice(0, 5).map((item) => (
                                            <li key={item.id}>
                                                <Link
                                                    href={`/weapons/${item.id}`}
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
                                                                <GalleryBoldDuotone size={16} className="text-text-secondary/50" />
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="text-[13.5px] font-bold text-navy truncate">
                                                                {item.name}
                                                            </div>
                                                            <div className="text-[11px] text-text-secondary truncate">
                                                                {item.category.name} • <span className="font-mono">{item.code_prefix}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <Badge tone={item.units_count > 0 ? 'olive' : 'neutral'}>
                                                            {item.units_count} unit
                                                        </Badge>
                                                        <ArrowRightBoldDuotone size={14} className="text-text-secondary" />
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
                        value={category}
                        onChange={setCategory}
                        options={categoryOptions}
                        ariaLabel="Filter kategori"
                        className="md:w-80"
                    />
                </div>
            </Card>

            {/* Grid Kartu Senjata */}
            {weapons.data.length === 0 ? (
                <Card className="animate-fade-up rounded-[10px]">
                    <EmptyState
                        title="Data senjata tidak ditemukan"
                        description="Coba ubah kata kunci pencarian atau pilih kategori lain."
                        actionLabel="Reset Filter"
                        onAction={handleReset}
                        icon={<MagnifierBoldDuotone size={22} />}
                    />
                </Card>
            ) : (
                <>
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {weapons.data.map((weapon, index) => (
                            <article
                                key={weapon.id}
                                className="animate-fade-up card-interactive bg-surface rounded-[8px] border border-border shadow-[var(--shadow-card)] overflow-hidden flex flex-col"
                                style={{ animationDelay: `${Math.min(index * 25, 220)}ms` }}
                            >
                                {/* Header Strip */}
                                <div className="bg-navy text-white px-3.5 py-1.5 flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-medium text-white/85 truncate">
                                        {weapon.category.name}
                                    </span>
                                    <span className="font-mono text-[11px] font-bold text-[#DCE6EC] shrink-0">
                                        #{String(weapon.id).padStart(3, '0')}
                                    </span>
                                </div>

                                {/* Body */}
                                <div className="p-3 flex-1 grid grid-cols-12 gap-2.5 items-stretch">
                                    <div className="col-span-7 flex flex-col justify-between space-y-2 min-w-0">
                                        <div>
                                            <div className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                Nama Senjata
                                            </div>
                                            <h2 className="mt-0.5 text-[14px] font-bold text-navy leading-snug line-clamp-2">
                                                {weapon.name}
                                            </h2>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <div className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                    Satuan
                                                </div>
                                                <div className="text-[12.5px] font-semibold text-navy">
                                                    {weapon.unit}
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                    Prefix
                                                </div>
                                                <div className="font-mono text-[11.5px] font-bold text-navy-700">
                                                    {weapon.code_prefix}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-span-5 rounded-[6px] bg-[#F6F8FA] border border-border flex items-center justify-center p-1.5 min-h-[72px]">
                                        {weapon.image_path ? (
                                            <img
                                                src={weapon.image_path}
                                                alt={weapon.name}
                                                className="w-full h-full object-contain max-h-[64px]"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <GalleryBoldDuotone size={24} className="text-text-secondary/45" />
                                        )}
                                    </div>
                                </div>

                                {/* Footer Action Bar */}
                                <div className="px-3.5 py-2 bg-[#F6F8FA] border-t border-border flex items-center justify-between gap-2">
                                    <span className="text-[12px] font-medium text-text-secondary tabular-nums">
                                        {weapon.units_count > 0 ? (
                                            <>
                                                <strong className="text-navy">{weapon.units_count}</strong> unit terdaftar
                                            </>
                                        ) : (
                                            'Belum ada unit'
                                        )}
                                    </span>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <Link
                                            href={`/weapons/${weapon.id}/stock`}
                                            className="btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-white hover:bg-[#EEF2F5] border border-border text-navy text-[12px] font-semibold"
                                        >
                                            <AddCircleBoldDuotone size={14} className="text-olive" />
                                            <span>Kelola Stok</span>
                                        </Link>
                                        <Link
                                            href={`/weapons/${weapon.id}`}
                                            className="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] bg-navy hover:bg-navy-700 text-white text-[12px] font-semibold"
                                        >
                                            <EyeBoldDuotone size={14} />
                                            <span>Detail</span>
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </section>

                    {/* Pagination */}
                    {weapons.last_page > 1 && (
                        <nav
                            aria-label="Pagination"
                            className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-[8px] px-4 py-2 shadow-[var(--shadow-card)]"
                        >
                            <p className="text-[13px] text-text-secondary tabular-nums">
                                Menampilkan <span className="font-semibold text-navy">{weapons.from ?? 0}</span>
                                {' '}–{' '}
                                <span className="font-semibold text-navy">{weapons.to ?? 0}</span> dari{' '}
                                <span className="font-semibold text-navy">{weapons.total}</span> jenis
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {weapons.links.map((link, idx) => {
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
