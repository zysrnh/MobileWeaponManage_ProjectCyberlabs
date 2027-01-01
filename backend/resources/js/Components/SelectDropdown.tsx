import { AltArrowDownBoldDuotone, CheckCircleBoldDuotone } from '@icons-d2/react';
import { useEffect, useRef, useState } from 'react';

export interface SelectOption {
    value: string;
    label: string;
}

interface SelectDropdownProps {
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
    ariaLabel?: string;
    className?: string;
}

export function SelectDropdown({
    value,
    onChange,
    options,
    placeholder = 'Pilih...',
    ariaLabel,
    className = '',
}: SelectDropdownProps) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    const selected = options.find((opt) => opt.value === value);

    useEffect(() => {
        if (!open) return;

        const handleOutside = (event: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        const handleKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleKey);
        };
    }, [open]);

    return (
        <div ref={rootRef} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} className={`relative min-w-0 ${className}`}>
            <button
                type="button"
                aria-label={ariaLabel}
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
                className="w-full h-11 px-3.5 rounded-[8px] bg-[#F6F8FA] hover:bg-white border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700 text-[13px] font-medium text-navy flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
                <span className="truncate">{selected ? selected.label : placeholder}</span>
                <AltArrowDownBoldDuotone
                    size={16}
                    className={`text-text-secondary shrink-0 transition-transform duration-150 ${
                        open ? 'rotate-180' : ''
                    }`}
                />
            </button>

            {open && (
                <div className="animate-dropdown-in absolute left-0 right-0 mt-1.5 max-h-72 overflow-y-auto rounded-[10px] bg-surface border border-border shadow-[var(--shadow-card-hover)] py-1.5 z-40">
                    {options.map((opt) => {
                        const isSelected = opt.value === value;
                        return (
                            <button
                                key={opt.value || '__all__'}
                                type="button"
                                onClick={() => {
                                    onChange(opt.value);
                                    setOpen(false);
                                }}
                                className={`w-full min-h-11 px-3.5 py-2 text-left text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                    isSelected
                                        ? 'bg-navy text-white font-semibold'
                                        : 'text-navy hover:bg-[#F6F8FA] font-medium'
                                }`}
                            >
                                <span className="truncate">{opt.label}</span>
                                {isSelected && (
                                    <CheckCircleBoldDuotone size={16} className="text-orange shrink-0" />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
