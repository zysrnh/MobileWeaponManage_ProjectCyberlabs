import { Badge } from '@/Components/Badge';
import { Card } from '@/Components/Card';
import { AppLayout } from '@/Layouts/AppLayout';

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
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {categories.map((cat, index) => (
                    <Card
                        key={cat.id}
                        href={`/weapons?category=${encodeURIComponent(cat.slug)}`}
                        className="animate-fade-up flex flex-col justify-between h-full"
                        style={{ animationDelay: `${Math.min(index * 30, 240)}ms` }}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-bg text-navy-700">
                                #{String(cat.id).padStart(2, '0')}
                            </span>
                            <Badge tone="navy">{cat.weapons_count} jenis</Badge>
                        </div>

                        <div className="mt-5">
                            <h2 className="text-[16px] font-semibold text-navy leading-snug">
                                {cat.name}
                            </h2>
                            <p className="mt-1 font-mono text-[12px] text-text-secondary truncate">
                                {cat.slug}
                            </p>
                        </div>
                    </Card>
                ))}
            </section>
        </AppLayout>
    );
}
