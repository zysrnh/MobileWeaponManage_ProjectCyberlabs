import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    ArrowLeftBoldDuotone,
    ArrowRightBoldDuotone,
    GalleryBoldDuotone,
    MagnifierBoldDuotone,
    RestartBoldDuotone,
    EyeBoldDuotone,
} from '@icons-d2/react';
import { Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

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

    const applyFilter = (nextSearch: string, nextCategory: string) => {
        router.get(
            '/weapons',
            {
                ...(nextSearch.trim() ? { search: nextSearch.trim() } : {}),
                ...(nextCategory ? { category: nextCategory } : {}),
            },
            { preserveState: true, replace: true },
        );
    };

    const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        applyFilter(search, category);
    };

    const handleCategoryChange = (slug: string) => {
        setCategory(slug);
        applyFilter(search, slug);
    };

    const handleReset = () => {
        setSearch('');
        setCategory('');
        applyFilter('', '');
    };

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
            {/* Filter Toolbar */}
            <Card className="animate-fade-up mb-5 p-4 sm:p-5 rounded-[10px]">
                <form
                    onSubmit={handleSearchSubmit}
                    className="flex flex-col md:flex-row md:items-center gap-3"
                >
                    <div className="relative flex-1">
                        <MagnifierBoldDuotone
                            size={18}
                            className="text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama senjata atau prefix..."
                            className="w-full h-10 pl-10 pr-4 rounded-[8px] bg-[#F6F8FA] border border-border text-[14px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white transition-colors"
                        />
                    </div>

                    <select
                        value={category}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        aria-label="Filter kategori"
                        className="h-10 px-3.5 rounded-[8px] bg-[#F6F8FA] border border-border text-[13px] font-medium text-navy outline-none focus:border-navy-700 focus:bg-white md:w-72"
                    >
                        <option value="">Semua Kategori ({categories.length})</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.slug}>
                                {cat.name} ({cat.weapons_count})
                            </option>
                        ))}
                    </select>

                    <div className="flex items-center gap-2">
                        <Button type="submit" size="sm" className="h-10 px-5 rounded-[8px]">
                            <MagnifierBoldDuotone size={16} />
                            <span>Cari</span>
                        </Button>
                        {(filters.search || filters.category) && (
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="h-10 rounded-[8px]"
                                onClick={handleReset}
                            >
                                <RestartBoldDuotone size={16} />
                                <span>Reset</span>
                            </Button>
                        )}
                    </div>
                </form>
            </Card>

            {/* Grid Kartu Senjata */}
            {weapons.data.length === 0 ? (
                <Card className="animate-fade-up rounded-[10px]">
                    <EmptyState
                        title="Data senjata tidak ditemukan"
                        description="Coba ubah kata kunci pencarian atau reset filter kategori."
                        actionLabel="Reset Filter"
                        onAction={handleReset}
                        icon={<MagnifierBoldDuotone size={22} />}
                    />
                </Card>
            ) : (
                <>
                    <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {weapons.data.map((weapon, index) => (
                            <article
                                key={weapon.id}
                                className="animate-fade-up card-interactive bg-surface rounded-[8px] border border-border shadow-[var(--shadow-card)] overflow-hidden flex flex-col"
                                style={{ animationDelay: `${Math.min(index * 25, 220)}ms` }}
                            >
                                {/* Header Strip */}
                                <div className="bg-navy text-white px-4 py-2 flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-medium text-white/85 truncate">
                                        {weapon.category.name}
                                    </span>
                                    <span className="font-mono text-[11px] font-bold text-[#DCE6EC] shrink-0">
                                        #{String(weapon.id).padStart(3, '0')}
                                    </span>
                                </div>

                                {/* Body: Left Details + Right Silhouette */}
                                <div className="p-4 flex-1 grid grid-cols-12 gap-3.5 items-stretch">
                                    <div className="col-span-7 flex flex-col justify-between space-y-3 min-w-0">
                                        <div>
                                            <div className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                Nama Senjata
                                            </div>
                                            <h2 className="mt-0.5 text-[15px] font-bold text-navy leading-snug line-clamp-2">
                                                {weapon.name}
                                            </h2>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <div className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                    Satuan
                                                </div>
                                                <div className="text-[13px] font-semibold text-navy">
                                                    {weapon.unit}
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                    Prefix
                                                </div>
                                                <div className="font-mono text-[12px] font-bold text-navy-700">
                                                    {weapon.code_prefix}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-span-5 rounded-[6px] bg-[#F6F8FA] border border-border flex items-center justify-center p-2 min-h-[96px]">
                                        {weapon.image_path ? (
                                            <img
                                                src={weapon.image_path}
                                                alt={weapon.name}
                                                className="w-full h-full object-contain max-h-[82px]"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <GalleryBoldDuotone size={28} className="text-text-secondary/45" />
                                        )}
                                    </div>
                                </div>

                                {/* Footer Action Bar */}
                                <div className="px-4 py-2.5 bg-[#F6F8FA] border-t border-border flex items-center justify-between gap-2">
                                    <span className="text-[12px] font-medium text-text-secondary tabular-nums">
                                        {weapon.units_count > 0 ? (
                                            <>
                                                <strong className="text-navy">{weapon.units_count}</strong> unit terdaftar
                                            </>
                                        ) : (
                                            'Belum ada unit'
                                        )}
                                    </span>

                                    <Link
                                        href={`/weapons/${weapon.id}`}
                                        className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-navy hover:bg-navy-700 text-white text-[12px] font-semibold"
                                    >
                                        <EyeBoldDuotone size={15} />
                                        <span>Detail &amp; Stok</span>
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </section>

                    {/* Pagination */}
                    {weapons.last_page > 1 && (
                        <nav
                            aria-label="Pagination"
                            className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-[8px] px-4 py-3 shadow-[var(--shadow-card)]"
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
