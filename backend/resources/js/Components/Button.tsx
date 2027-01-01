import { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost';
    size?: 'sm' | 'md';
}

export function Button({
    variant = 'primary',
    size = 'md',
    type = 'button',
    className = '',
    ...props
}: ButtonProps) {
    return <button type={type} className={`action ${variant} ${size} ${className}`} {...props} />;
}
