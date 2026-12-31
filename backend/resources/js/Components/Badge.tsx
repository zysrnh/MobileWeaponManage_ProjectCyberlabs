import { ReactNode } from 'react';

type BadgeTone = 'olive' | 'navy' | 'steel' | 'neutral';

interface BadgeProps {
    tone?: BadgeTone;
    children: ReactNode;
    className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
    olive: 'bg-olive text-white',
    navy: 'bg-navy text-white',
    steel: 'bg-navy-700 text-white',
    neutral: 'bg-bg text-text-secondary',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${TONE_CLASSES[tone]} ${className}`}
        >
            {children}
        </span>
    );
}
