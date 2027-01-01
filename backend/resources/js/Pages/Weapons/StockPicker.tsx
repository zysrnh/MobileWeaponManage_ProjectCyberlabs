import { Badge } from '@/Components/Badge';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { SelectDropdown } from '@/Components/SelectDropdown';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    AddCircleBoldDuotone,
    BoxBoldDuotone,
    CloseLinear,
    GalleryBoldDuotone,
    MagnifierBoldDuotone,
} from '@icons-d2/react';
import { Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';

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
            <Card className="animate-fade-up mb-5 p-4 rounded-[10px]">
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                    <div className="relative flex-1">
                        <MagnifierBoldDuotone
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari senjata atau prefix kode untuk input / hapus stok..."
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
                <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredWeapons.map((weapon) => (
                        <Link
                            key={weapon.id}
                            href={`/weapons/${weapon.id}/stock`}
                            className="card-interactive bg-surface rounded-[8px] border border-border shadow-[var(--shadow-card)] p-4 flex items-center gap-3.5 hover:border-navy-700"
                        >
                            <div className="w-20 h-16 rounded-[6px] bg-[#F6F8FA] border border-border p-1.5 flex items-center justify-center shrink-0">
                                {weapon.image_path ? (
                                    <img
                                        src={weapon.image_path}
                                        alt={weapon.name}
                                        className="max-h-12 w-full object-contain"
                                        loading="lazy"
                                    />
                                ) : (
                                    <GalleryBoldDuotone
                                        size={22}
                                        className="text-text-secondary/45"
                                    />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="text-[11px] font-medium text-text-secondary truncate">
                                    {weapon.category.name}
                                </div>
                                <div className="text-[14.5px] font-bold text-navy truncate">
                                    {weapon.name}
                                </div>
                                <div className="mt-1.5 flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-mono text-[11px] font-bold text-navy-700 bg-[#EEF2F5] px-1.5 py-0.5 rounded-[4px]">
                                            {weapon.code_prefix}
                                        </span>
                                        <span className="text-[11.5px] font-semibold text-text-secondary tabular-nums">
                                            {weapon.units_count} {weapon.unit}
                                        </span>
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-olive shrink-0">
                                        <AddCircleBoldDuotone size={15} />
                                        <span>Input / Kelola</span>
                                    </span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </section>
            )}
        </AppLayout>
    );
}
