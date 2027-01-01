import { ReactNode } from 'react';
import { Button } from './Button';

interface EmptyStateProps {
    icon: ReactNode;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
    className?: string;
}

export function EmptyState({
    icon,
    title,
    description,
    actionLabel,
    onAction,
    className = '',
}: EmptyStateProps) {
    return (
        <div
            className={`flex-1 empty-state flex flex-col items-center justify-center text-center px-6 py-8 ${className}`}
        >
            <div className="size-12 rounded-xl bg-surface border border-border text-navy-700 flex items-center justify-center mb-3">
                {icon}
            </div>
            <p className="text-base font-bold text-navy">{title}</p>
            <p className="mt-1 text-[13px] font-normal text-text-secondary max-w-xs">
                {description}
            </p>
            {actionLabel && onAction && (
                <div className="mt-4">
                    <Button variant="secondary" size="sm" onClick={onAction}>
                        {actionLabel}
                    </Button>
                </div>
            )}
        </div>
    );
}
