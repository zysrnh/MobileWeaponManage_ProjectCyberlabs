import { ReactNode } from 'react';
import { Badge } from './Badge';

interface StatCardProps {
    label: string;
    value: number;
    badge?: string;
    tone?: 'olive' | 'steel' | 'navy';
    icon: ReactNode;
}

export function StatCard({ label, value, badge, tone = 'navy', icon }: StatCardProps) {
    return (
        <div className={`metric metric-${tone}`}>
            <div className="metric-label"><span aria-hidden="true">{icon}</span>{label}</div>
            <div className="flex items-center justify-between gap-1 flex-wrap">
                <strong>{value.toLocaleString('id-ID')}</strong>
                {badge && <Badge tone={tone}>{badge}</Badge>}
            </div>
        </div>
    );
}
