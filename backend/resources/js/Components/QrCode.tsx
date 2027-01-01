import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface QrCodeProps {
    value: string;
    size?: number;
    className?: string;
}

export function QrCode({ value, size = 76, className = '' }: QrCodeProps) {
    const [svgMarkup, setSvgMarkup] = useState<string>('');

    useEffect(() => {
        let active = true;

        QRCode.toString(value, {
            type: 'svg',
            margin: 1,
            width: size,
            color: {
                dark: '#0C2435',
                light: '#FFFFFF',
            },
        })
            .then((svg) => {
                if (active) {
                    setSvgMarkup(svg);
                }
            })
            .catch(() => {
                if (active) {
                    setSvgMarkup('');
                }
            });

        return () => {
            active = false;
        };
    }, [value, size]);

    return (
        <div
            className={`inline-flex items-center justify-center bg-white rounded-[8px] border border-border overflow-hidden shrink-0 ${className}`}
            style={{ width: size, height: size }}
            aria-label={`QR Code ${value}`}
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
    );
}
