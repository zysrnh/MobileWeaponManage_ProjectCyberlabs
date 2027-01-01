import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { QrCode } from '@/Components/QrCode';
import { AppLayout } from '@/Layouts/AppLayout';
import { router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface WeaponItem {
    id: number;
    name: string;
    unit: string;
    code_prefix: string;
    qr_code: string;
    image_path: string | null;
    category: {
        id: number;
        name: string;
        slug: string;
    };
}

interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    weapons_count: number;
}

interface WeaponsIndexProps {
    weapons: WeaponItem[];
    categories: CategoryItem[];
    filters: {
        search: string;
        category: string;
    };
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
                    {weapons.length.toLocaleString('id-ID')} ID Card
                </Badge>
            }
        >
            {/* Filter Toolbar Card */}
            <Card className="animate-fade-up mb-5 p-4 sm:p-5">
                <form
                    onSubmit={handleSearchSubmit}
                    className="flex flex-col md:flex-row md:items-center gap-3"
                >
                    <div className="relative flex-1">
                        <svg
                            className="w-4 h-4 text-text-secondary absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama senjata, prefix, atau kode QR..."
                            className="w-full h-10 pl-10 pr-4 rounded-full bg-[#F6F8FA] border border-border text-[14px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white transition-colors"
                        />
                    </div>

                    <select
                        value={category}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        aria-label="Filter kategori"
                        className="h-10 px-4 rounded-full bg-[#F6F8FA] border border-border text-[13px] font-medium text-navy outline-none focus:border-navy-700 focus:bg-white md:w-72"
                    >
                        <option value="">Semua Kategori ({categories.length})</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.slug}>
                                {cat.name} ({cat.weapons_count})
                            </option>
                        ))}
                    </select>

                    <div className="flex items-center gap-2">
                        <Button type="submit" size="sm" className="h-10 px-5">
                            Cari
                        </Button>
                        {(filters.search || filters.category) && (
                            <Button type="button" variant="secondary" size="sm" className="h-10" onClick={handleReset}>
                                Reset
                            </Button>
                        )}
                    </div>
                </form>
            </Card>

            {/* ID-Card Grid */}
            {weapons.length === 0 ? (
                <Card className="animate-fade-up">
                    <EmptyState
                        title="Data senjata tidak ditemukan"
                        description="Coba ubah kata kunci pencarian atau reset filter kategori."
                        actionLabel="Reset Filter"
                        onAction={handleReset}
                        icon={
                            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        }
                    />
                </Card>
            ) : (
                <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {weapons.map((weapon, index) => (
                        <article
                            key={weapon.id}
                            className="animate-fade-up card-interactive bg-surface rounded-[20px] border border-border shadow-[var(--shadow-card)] overflow-hidden flex flex-col"
                            style={{ animationDelay: `${Math.min(index * 20, 240)}ms` }}
                        >
                            {/* Top ID-Card Bar */}
                            <div className="bg-navy text-white px-5 py-2.5 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                    <span className="px-2 py-0.5 rounded-full bg-white/12 text-[10px] font-bold tracking-[0.14em] uppercase shrink-0">
                                        ID-Card
                                    </span>
                                    <span className="text-[11px] font-medium text-white/80 truncate">
                                        {weapon.category.name}
                                    </span>
                                </div>
                                <span className="font-mono text-[11px] font-bold text-[#DCE6EC] shrink-0">
                                    #{String(weapon.id).padStart(3, '0')}
                                </span>
                            </div>

                            {/* Body: Left Metadata + Right Silhouette Frame */}
                            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                                <div className="grid grid-cols-12 gap-3.5 items-stretch">
                                    <div className="col-span-7 flex flex-col justify-between space-y-2.5 min-w-0">
                                        <div>
                                            <div className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                                Nama Senjata
                                            </div>
                                            <h2 className="mt-0.5 text-[15px] font-bold text-navy leading-snug line-clamp-2">
                                                {weapon.name}
                                            </h2>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 pt-1">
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

                                    {/* Right Silhouette Slot */}
                                    <div className="col-span-5 rounded-[12px] bg-[#F6F8FA] border border-border flex items-center justify-center p-2 min-h-[88px]">
                                        {weapon.image_path ? (
                                            <img
                                                src={weapon.image_path}
                                                alt={weapon.name}
                                                className="w-full h-full object-contain max-h-[76px]"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <svg
                                                className="w-8 h-8 text-text-secondary/45"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.6"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <rect x="3" y="3" width="18" height="18" rx="3" />
                                                <circle cx="8.5" cy="8.5" r="1.5" />
                                                <polyline points="21 15 16 10 5 21" />
                                            </svg>
                                        )}
                                    </div>
                                </div>

                                {/* Bottom QR Strip */}
                                <div className="pt-3.5 border-t border-border flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                                            Kode QR
                                        </div>
                                        <div className="mt-0.5 font-mono text-[13px] font-bold text-navy truncate">
                                            {weapon.qr_code}
                                        </div>
                                        <div className="mt-1">
                                            <Badge tone="neutral">Stok: 0</Badge>
                                        </div>
                                    </div>

                                    <QrCode value={weapon.qr_code} size={74} />
                                </div>
                            </div>
                        </article>
                    ))}
                </section>
            )}
        </AppLayout>
    );
}
