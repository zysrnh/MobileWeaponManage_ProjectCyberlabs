import { Link } from '@inertiajs/react';
import { CSSProperties, ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
    href?: string;
    onClick?: () => void;
    style?: CSSProperties;
}

export function Card({ children, className = '', href, onClick, style }: CardProps) {
    const isInteractive = Boolean(href || onClick);
    const baseClasses = [
        'bg-surface rounded-[20px] p-6 border border-border shadow-[var(--shadow-card)]',
        isInteractive ? 'card-interactive block text-left w-full cursor-pointer' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    if (href) {
        return (
            <Link href={href} className={baseClasses} style={style}>
                {children}
            </Link>
        );
    }

    if (onClick) {
        return (
            <button type="button" onClick={onClick} className={baseClasses} style={style}>
                {children}
            </button>
        );
    }

    return (
        <div className={baseClasses} style={style}>
            {children}
        </div>
    );
}
