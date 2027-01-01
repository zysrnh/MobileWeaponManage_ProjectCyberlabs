import { ReactNode } from 'react';

interface BadgeProps {
    tone?: 'olive' | 'navy' | 'steel' | 'neutral';
    children: ReactNode;
    className?: string;
}

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
    return <span className={`badge badge-${tone} ${className}`}>{children}</span>;
}
