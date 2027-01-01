import { Badge } from '@/Components/Badge';
import { Card } from '@/Components/Card';
import { AppLayout } from '@/Layouts/AppLayout';
import { AltArrowRightLinear, LayersBoldDuotone } from '@icons-d2/react';
import { Link } from '@inertiajs/react';

interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    weapons_count: number;
}

interface CategoriesIndexProps {
    categories: CategoryItem[];
    totalWeapons: number;
}

export default function CategoriesIndex({ categories, totalWeapons }: CategoriesIndexProps) {
    return (
        <AppLayout
            title="Kategori"
            heading="Kategori Senjata"
            actions={
                <Badge tone="olive" className="px-3.5 py-1.5 text-[12px]">
                    {categories.length} Kategori • {totalWeapons} Jenis
                </Badge>
            }
        >
            <Card className="animate-fade-up p-0 overflow-hidden rounded-[10px]">
                <div className="px-5 py-3.5 bg-[#F6F8FA] border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[13px] font-semibold text-navy">
                        <LayersBoldDuotone size={18} className="text-navy-700" />
                        <span>Daftar Kategori</span>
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
                                    <AltArrowRightLinear size={16} className="text-text-secondary" />
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            </Card>
        </AppLayout>
    );
}
