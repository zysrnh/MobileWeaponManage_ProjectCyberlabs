import { Badge } from '@/Components/Badge';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    ArrowLeftBoldDuotone,
    ArrowRightBoldDuotone,
    CloseLinear,
    LayersBoldDuotone,
    MagnifierBoldDuotone,
} from '@icons-d2/react';
import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    weapons_count: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface CategoriesIndexProps {
    categories: {
        data: CategoryItem[];
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
        links: PaginationLink[];
    };
    totalCategories: number;
    totalWeapons: number;
    filters: {
        search: string;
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

export default function CategoriesIndex({
    categories,
    totalCategories,
    totalWeapons,
    filters,
}: CategoriesIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [previewOpen, setPreviewOpen] = useState(false);
    const isFirstRender = useRef(true);
    const searchBoxRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
                setPreviewOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            const trimmed = search.trim();
            router.get(
                '/categories',
                trimmed ? { search: trimmed } : {},
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 220);

        return () => clearTimeout(timer);
    }, [search]);

    const handleReset = () => {
        setSearch('');
    };

    return (
        <AppLayout
            title="Kategori"
            heading="Kategori Senjata"
            actions={
                <Badge tone="olive" className="px-3.5 py-1.5 text-[12px]">
                    {totalCategories} Kategori • {totalWeapons} Jenis
                </Badge>
            }
        >
            {/* Live Search Bar */}
            <Card className="relative z-30 animate-fade-up mb-5 p-4 sm:p-5 rounded-[10px]">
                <div ref={searchBoxRef} className="relative">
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
                        placeholder="Ketik untuk mencari kategori senjata..."
                        className="w-full h-10 pl-10 pr-10 rounded-[8px] bg-[#F6F8FA] border border-border text-[14px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white transition-colors"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => {
                                handleReset();
                                setPreviewOpen(false);
                            }}
                            aria-label="Hapus pencarian"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-navy cursor-pointer"
                        >
                            <CloseLinear size={16} />
                        </button>
                    )}

                    {previewOpen && search.trim().length > 0 && (
                        <div className="animate-dropdown-in absolute left-0 right-0 mt-1.5 rounded-[10px] bg-surface border border-border shadow-[var(--shadow-card-hover)] overflow-hidden z-40">
                            <div className="px-3.5 py-2 bg-[#F6F8FA] border-b border-border flex items-center justify-between text-[11px] font-semibold text-text-secondary">
                                <span>Preview Kategori ({categories.total})</span>
                                <span>Klik untuk lihat senjata</span>
                            </div>

                            {categories.data.length === 0 ? (
                                <div className="px-4 py-4 text-[13px] text-text-secondary text-center">
                                    Tidak ada kategori yang cocok dengan &ldquo;{search}&rdquo;.
                                </div>
                            ) : (
                                <ul className="divide-y divide-border max-h-72 overflow-y-auto">
                                    {categories.data.slice(0, 5).map((cat) => (
                                        <li key={cat.id}>
                                            <Link
                                                href={`/weapons?category=${encodeURIComponent(cat.slug)}`}
                                                onClick={() => setPreviewOpen(false)}
                                                className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F6F8FA] transition-colors"
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-[6px] bg-bg text-navy-700 shrink-0">
                                                        #{String(cat.id).padStart(2, '0')}
                                                    </span>
                                                    <span className="text-[13px] font-bold text-navy truncate">
                                                        {cat.name}
                                                    </span>
                                                </div>
                                                <Badge tone="navy">{cat.weapons_count} jenis</Badge>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
                </div>
            </Card>

            {categories.data.length === 0 ? (
                <Card className="animate-fade-up rounded-[10px]">
                    <EmptyState
                        title="Kategori tidak ditemukan"
                        description="Tidak ada kategori yang cocok dengan kata kunci tersebut."
                        actionLabel="Reset Pencarian"
                        onAction={handleReset}
                        icon={<MagnifierBoldDuotone size={22} />}
                    />
                </Card>
            ) : (
                <>
                    <Card className="animate-fade-up p-0 overflow-hidden rounded-[10px]">
                        <div className="px-5 py-3 bg-[#F6F8FA] border-b border-border flex items-center justify-between">
                            <div className="flex items-center gap-2 text-[13px] font-semibold text-navy">
                                <LayersBoldDuotone size={18} className="text-navy-700" />
                                <span>Daftar Kategori ({categories.total})</span>
                            </div>
                            <span className="text-[12px] font-medium text-text-secondary">
                                Klik baris untuk melihat senjata
                            </span>
                        </div>

                        <ul className="divide-y divide-border">
                            {categories.data.map((cat) => (
                                <li key={cat.id}>
                                    <Link
                                        href={`/weapons?category=${encodeURIComponent(cat.slug)}`}
                                        className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-[#F6F8FA] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-navy-700"
                                    >
                                        <div className="flex items-center gap-3.5 min-w-0">
                                            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-[6px] bg-bg text-navy-700 shrink-0">
                                                #{String(cat.id).padStart(2, '0')}
                                            </span>
                                            <span className="text-[14px] font-semibold text-navy truncate">
                                                {cat.name}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3 shrink-0">
                                            <Badge tone="navy">{cat.weapons_count} jenis</Badge>
                                            <ArrowRightBoldDuotone size={16} className="text-text-secondary" />
                                        </div>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Card>

                    {categories.last_page > 1 && (
                        <nav
                            aria-label="Pagination"
                            className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface border border-border rounded-[8px] px-4 py-2.5 shadow-[var(--shadow-card)]"
                        >
                            <p className="text-[13px] text-text-secondary tabular-nums">
                                Menampilkan <span className="font-semibold text-navy">{categories.from ?? 0}</span>
                                {' '}–{' '}
                                <span className="font-semibold text-navy">{categories.to ?? 0}</span> dari{' '}
                                <span className="font-semibold text-navy">{categories.total}</span> kategori
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {categories.links.map((link, idx) => {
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
