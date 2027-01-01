import { ArrowLeftBoldDuotone, ArrowRightBoldDuotone } from '@icons-d2/react';
import { Link } from '@inertiajs/react';
import { ReactNode } from 'react';

interface PageLink {
    label: string;
    url: string | null;
}

type PagerProps = {
    current: number;
    pages: number;
    label: string;
    children?: ReactNode;
} & ({ links: PageLink[]; onChange?: never } | { links?: never; onChange: (page: number) => void });

export function Pager({ current, pages, label, children, links, onChange }: PagerProps) {
    if (pages <= 1) return null;

    function control(page: number, name: string, content: ReactNode) {
        const props = {
            'aria-label': name,
            'aria-current': page === current ? 'page' as const : undefined,
        };
        const url = links?.find(link => Number(link.label) === page)?.url;
        return url ? (
            <Link key={name} href={url} {...props}>{content}</Link>
        ) : (
            <button key={name} type="button" {...props}
                disabled={!onChange || page < 1 || page > pages}
                onClick={() => onChange?.(page)}>
                {content}
            </button>
        );
    }

    const start = Math.max(1, Math.min(current - 2, pages - 4));
    const numbers = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);
    return (
        <nav className="pager" aria-label={label}>
            {children && <span>{children}</span>}
            <div>
                {control(current - 1, 'Sebelumnya', <ArrowLeftBoldDuotone size={18} />)}
                {numbers.map(n => control(n, 'Halaman ' + n, n))}
                {control(current + 1, 'Berikutnya', <ArrowRightBoldDuotone size={18} />)}
            </div>
            <span aria-live="polite">{current} / {pages}</span>
        </nav>
    );
}
