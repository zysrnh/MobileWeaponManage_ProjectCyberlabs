import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    ArrowRightBoldDuotone,
    LayersBoldDuotone,
    MagnifierBoldDuotone,
    RestartBoldDuotone,
} from '@icons-d2/react';
import { Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    weapons_count: number;
}

interface CategoriesIndexProps {
    categories: CategoryItem[];
    totalCategories: number;
    totalWeapons: number;
    filters: {
        search: string;
    };
}

export default function CategoriesIndex({
    categories,
    totalCategories,
    totalWeapons,
    filters,
}: CategoriesIndexProps) {
    const [search, setSearch] = useState(filters.search);

    const applySearch = (value: string) => {
        router.get(
            '/categories',
            value.trim() ? { search: value.trim() } : {},
            { preserveState: true, replace: true },
        );
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        applySearch(search);
    };

    const handleReset = () => {
        setSearch('');
        applySearch('');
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
            {/* Search Filter */}
            <Card className="animate-fade-up mb-5 p-4 sm:p-5 rounded-[10px]">
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col sm:flex-row sm:items-center gap-3"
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
                            placeholder="Cari nama kategori senjata..."
                            className="w-full h-10 pl-10 pr-4 rounded-[8px] bg-[#F6F8FA] border border-border text-[14px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white transition-colors"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Button type="submit" size="sm" className="h-10 px-5 rounded-[8px]">
                            <MagnifierBoldDuotone size={16} />
                            <span>Cari</span>
                        </Button>
                        {filters.search && (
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

            {categories.length === 0 ? (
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
                <Card className="animate-fade-up p-0 overflow-hidden rounded-[10px]">
                    <div className="px-5 py-3.5 bg-[#F6F8FA] border-b border-border flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[13px] font-semibold text-navy">
                            <LayersBoldDuotone size={18} className="text-navy-700" />
                            <span>Daftar Kategori ({categories.length})</span>
                        </div>
                        <span className="text-[12px] font-medium text-text-secondary">
                            Klik baris untuk melihat senjata
                        </span>
                    </div>

                    <ul className="divide-y divide-border">
                        {categories.map((cat) => (
                            <li key={cat.id}>
                                <Link
                                    href={`/weapons?category=${encodeURIComponent(cat.slug)}`}
                                    className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-[#F6F8FA] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-navy-700"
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
            )}
        </AppLayout>
    );
}
