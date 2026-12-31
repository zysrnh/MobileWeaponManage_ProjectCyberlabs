import { Link } from '@inertiajs/react';
import { CSSProperties, ReactNode, useEffect, useState } from 'react';

interface StatCardProps {
    label: string;
    value: number;
    unit?: string;
    badge?: string;
    badgeTone?: 'olive' | 'navy' | 'neutral';
    icon: ReactNode;
    iconTone?: 'navy' | 'olive' | 'steel' | 'soft';
    href?: string;
    onClick?: () => void;
    className?: string;
    style?: CSSProperties;
}

const ICON_TONES: Record<NonNullable<StatCardProps['iconTone']>, string> = {
    navy: 'bg-bg text-navy',
    olive: 'bg-olive/15 text-olive',
    steel: 'bg-navy-700/12 text-navy-700',
    soft: 'bg-navy/6 text-navy-700',
};

const BADGE_TONES: Record<NonNullable<StatCardProps['badgeTone']>, string> = {
    olive: 'bg-olive text-white',
    navy: 'bg-navy-700 text-white',
    neutral: 'bg-bg text-text-secondary',
};

function useCountUp(target: number, duration = 500): number {
    const [display, setDisplay] = useState(target > 0 ? 0 : target);

    useEffect(() => {
        if (target <= 0) {
            setDisplay(target);
            return;
        }

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            setDisplay(target);
            return;
        }

        let rafId = 0;
        const start = performance.now();

        const tick = (now: number) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(target * eased));
            if (progress < 1) {
                rafId = requestAnimationFrame(tick);
            }
        };

        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [target, duration]);

    return display;
}

export function StatCard({
    label,
    value,
    unit,
    badge,
    badgeTone = 'neutral',
    icon,
    iconTone = 'navy',
    href,
    onClick,
    className = '',
    style,
}: StatCardProps) {
    const animatedValue = useCountUp(value);
    const isInteractive = Boolean(href || onClick);

    const classes = [
        'bg-surface rounded-[20px] p-6 border border-border shadow-[var(--shadow-card)] flex flex-col justify-between text-left w-full',
        isInteractive ? 'card-interactive cursor-pointer' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const content = (
        <>
            <div className="flex items-center justify-between gap-3">
                <div
                    className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${ICON_TONES[iconTone]}`}
                >
                    {icon}
                </div>
                {badge && (
                    <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${BADGE_TONES[badgeTone]}`}
                    >
                        {badge}
                    </span>
                )}
            </div>

            <div className="mt-5">
                <div className="flex items-baseline gap-2">
                    <span className="text-[32px] font-bold leading-none tracking-[-0.03em] text-navy tabular-nums">
                        {animatedValue.toLocaleString('id-ID')}
                    </span>
                    {unit && (
                        <span className="text-[13px] font-medium text-text-secondary">
                            {unit}
                        </span>
                    )}
                </div>
                <p className="mt-1.5 text-[14px] font-normal text-text-secondary">
                    {label}
                </p>
            </div>
        </>
    );

    if (href) {
        return (
            <Link href={href} className={classes} style={style}>
                {content}
            </Link>
        );
    }

    if (onClick) {
        return (
            <button type="button" onClick={onClick} className={classes} style={style}>
                {content}
            </button>
        );
    }

    return (
        <div className={classes} style={style}>
            {content}
        </div>
    );
}
