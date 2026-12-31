import { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'surface' | 'header' | 'ghost';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary:
        'bg-navy text-white hover:bg-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700 disabled:bg-navy/40',
    secondary:
        'bg-bg text-navy border border-border hover:bg-border/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700 disabled:opacity-50',
    surface:
        'bg-surface text-navy hover:bg-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60',
    header:
        'bg-navy-700/70 text-white border border-white/12 hover:bg-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50',
    ghost:
        'bg-transparent text-text-secondary hover:bg-bg hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700 disabled:opacity-40',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: 'h-9 px-4 text-[13px]',
    md: 'h-10 px-5 text-[14px]',
};

export function Button({
    variant = 'primary',
    size = 'md',
    type = 'button',
    className = '',
    children,
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={[
                'btn-press inline-flex items-center justify-center gap-2 rounded-full font-semibold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap',
                VARIANT_CLASSES[variant],
                SIZE_CLASSES[size],
                className,
            ].join(' ')}
            {...props}
        >
            {children}
        </button>
    );
}
