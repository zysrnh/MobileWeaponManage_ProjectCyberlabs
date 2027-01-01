import { Pager } from '@/Components/Pager';
import { WeaponImage, useWeaponVariant } from '@/Components/WeaponImage';
import { Badge } from '@/Components/Badge';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { SelectDropdown } from '@/Components/SelectDropdown';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    AddCircleBoldDuotone,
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

export default function WeaponsIndex({ weapons, categories, filters }: WeaponsIndexProps) {
    const { variant, picker } = useWeaponVariant();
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
            actions={<><Badge tone="neutral">{weapons.total.toLocaleString('id-ID')} jenis</Badge>{picker}</>}
        >
            {/* Live Search + Preview Dropdown + Custom Category Select */}
            <Card className="animate-fade-up relative z-30 mb-5 p-3 rounded-[10px]">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <div ref={searchBoxRef} className="relative flex-1">
                        <MagnifierBoldDuotone aria-hidden="true"
                            size={18}
                            className="text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        />
                        <input
                            type="text"
                            aria-label="Cari senjata"
                            value={search}
                            onFocus={() => setPreviewOpen(true)}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPreviewOpen(true);
                            }}
                            placeholder="Cari nama atau kode"
                            className="w-full h-10 pl-10 pr-10 rounded-[8px] bg-[#F6F8FA] border border-border text-[14px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white transition-colors"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Hapus pencarian"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-navy cursor-pointer"
                            >
                                <CloseLinear aria-hidden="true" size={16} />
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
                                                                <GalleryBoldDuotone aria-hidden="true" size={16} className="text-text-secondary/50" />
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="text-[14px] font-bold text-navy truncate">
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
                                                        <ArrowRightBoldDuotone aria-hidden="true" size={16} className="text-text-secondary" />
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
                        icon={<MagnifierBoldDuotone aria-hidden="true" size={24} />}
                    />
                </Card>
            ) : (
                <>
                    <section className="model-grid" aria-label="Daftar senjata">
                        {weapons.data.map(weapon => (
                            <article key={weapon.id} className="model-card card-interactive">
                                <Link href={`/weapons/${weapon.id}`} className="model-link" aria-label={`Detail ${weapon.name}`}>
                                    <WeaponImage src={weapon.image_path} alt={weapon.name}
                                        variant={variant} lazy className="model-art" />
                                    <div className="p-4">
                                        <div className="flex items-center justify-between gap-2 text-xs text-text-secondary">
                                            <span className="truncate" title={weapon.category.name}>{weapon.category.name}</span>
                                            <span className="font-mono font-bold">{weapon.code_prefix}</span>
                                        </div>
                                        <h2 title={weapon.name}>{weapon.name}</h2>
                                    </div>
                                </Link>
                                <div className="model-counts">
                                    <strong>{weapon.units_count} {weapon.unit}</strong>
                                    <span>{weapon.available_units_count} tersedia</span>
                                    <span>{weapon.out_units_count} keluar</span>
                                </div>
                                <div className="model-actions">
                                    <Link href={`/weapons/${weapon.id}/stock`} className="action secondary sm" aria-label={`Kelola stok ${weapon.name}`}>
                                        <AddCircleBoldDuotone aria-hidden="true" size={18} />Kelola Stok
                                    </Link>
                                    <Link href={`/weapons/${weapon.id}`} className="action sm" aria-label={`Lihat detail ${weapon.name}`}>
                                        <EyeBoldDuotone aria-hidden="true" size={18} />Detail
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </section>

                    {/* Pagination */}
                    <Pager current={weapons.current_page} pages={weapons.last_page} links={weapons.links} label="Halaman jenis">
                        {weapons.from}–{weapons.to} dari {weapons.total} jenis
                    </Pager>
                </>
            )}
        </AppLayout>
    );
}
