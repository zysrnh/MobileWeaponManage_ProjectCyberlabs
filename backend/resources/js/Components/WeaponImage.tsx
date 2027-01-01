import { GalleryBoldDuotone } from '@icons-d2/react';
import { useState } from 'react';

const variants = ['biru', 'hitam', 'putih'] as const;
type Variant = typeof variants[number];
const preferenceKey = 'armorysync.image';

export function useWeaponVariant() {
    const [variant, setVariant] = useState<Variant>(() => {
        try {
            const saved = localStorage.getItem(preferenceKey);
            return variants.find(v => v === saved) ?? 'biru';
        } catch {
            return 'biru';
        }
    });

    const picker = (
        <div className="variant-picker" role="group" aria-label="Warna gambar senjata">
            {variants.map(v => (
                <button key={v} type="button" aria-pressed={v === variant} onClick={() => {
                    setVariant(v);
                    try { localStorage.setItem(preferenceKey, v); } catch { /* Session only */ }
                }}>
                    <i className={v} aria-hidden="true" />{v}
                </button>
            ))}
        </div>
    );
    return { variant, picker };
}

interface ImageProps {
    src: string | null;
    alt: string;
    variant?: Variant;
    lazy?: boolean;
    className?: string;
}

export function WeaponImage({ src, alt, variant = 'biru', lazy, className = '' }: ImageProps) {
    const [failed, setFailed] = useState('');
    const path = src?.replace(/^\/images\/weapons\/(?:hitam\/|putih\/)?/,
        variant === 'biru' ? '/images/weapons/' : '/images/weapons/' + variant + '/');
    return (
        <div className={`weapon-image ${variant} ${className}`}>
            {path && failed !== path ? (
                <img key={path} src={path} alt={alt} loading={lazy ? 'lazy' : 'eager'}
                    onError={() => setFailed(path)} />
            ) : (
                <span role="img" aria-label={'Gambar tidak tersedia untuk ' + alt}>
                    <GalleryBoldDuotone size={24} aria-hidden="true" />
                </span>
            )}
        </div>
    );
}
