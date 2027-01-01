import QRCode from 'qrcode';

export interface ZipFileEntry {
    path: string;
    data: Uint8Array;
}

const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let j = 0; j < 8; j++) {
            c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }
        table[i] = c >>> 0;
    }
    return table;
})();

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
        crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Minimal pure-TS ZIP archive builder (STORE method, zero external dependencies).
 */
export function buildZipBlob(entries: ZipFileEntry[]): Blob {
    const encoder = new TextEncoder();
    const localParts: Uint8Array[] = [];
    const centralParts: Uint8Array[] = [];
    let offset = 0;

    for (const entry of entries) {
        const nameBytes = encoder.encode(entry.path.replace(/^\/+/, ''));
        const data = entry.data;
        const crc = crc32(data);

        // Local file header (30 bytes + filename)
        const localHeader = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(localHeader.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true); // version needed
        lv.setUint16(6, 0x0800, true); // UTF-8 flag
        lv.setUint16(8, 0, true); // compression: STORE
        lv.setUint16(10, 0, true);
        lv.setUint16(12, 0, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, data.length, true);
        lv.setUint32(22, data.length, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        localHeader.set(nameBytes, 30);

        localParts.push(localHeader, data);

        // Central directory header (46 bytes + filename)
        const centralHeader = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(centralHeader.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true); // UTF-8 flag
        cv.setUint16(10, 0, true); // STORE
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, data.length, true);
        cv.setUint32(24, data.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        centralHeader.set(nameBytes, 46);

        centralParts.push(centralHeader);
        offset += localHeader.length + data.length;
    }

    const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd] as BlobPart[], {
        type: 'application/zip',
    });
}

export function sanitizeFolderName(name: string): string {
    return name
        .replace(/[<>:"/\\|?*]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export async function renderQrStickerPng(params: {
    code: string;
    weaponName: string;
    sizeKey: 'L' | 'M' | 'S';
}): Promise<Uint8Array> {
    const scaleConfig = {
        L: { width: 340, height: 400, qr: 240, nameSize: 20, codeSize: 24, pad: 24 },
        M: { width: 260, height: 315, qr: 176, nameSize: 16, codeSize: 19, pad: 18 },
        S: { width: 190, height: 235, qr: 120, nameSize: 12, codeSize: 14, pad: 14 },
    }[params.sizeKey];

    const canvas = document.createElement('canvas');
    canvas.width = scaleConfig.width;
    canvas.height = scaleConfig.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return new Uint8Array();
    }

    // White background + dashed cut border
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#7D93A3';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
    ctx.setLineDash([]);

    // Size tag top-right
    ctx.fillStyle = '#557083';
    ctx.font = `bold ${Math.max(11, Math.round(scaleConfig.nameSize * 0.75))}px sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(params.sizeKey, canvas.width - 10, 20);

    // QR Code canvas
    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, params.code, {
        width: scaleConfig.qr,
        margin: 1,
        color: { dark: '#0C2435', light: '#FFFFFF' },
    });

    const qrX = Math.round((canvas.width - scaleConfig.qr) / 2);
    const qrY = scaleConfig.pad;
    ctx.drawImage(qrCanvas, qrX, qrY, scaleConfig.qr, scaleConfig.qr);

    // Weapon Name (truncated cleanly if too long)
    ctx.fillStyle = '#0C2435';
    ctx.font = `600 ${scaleConfig.nameSize}px sans-serif`;
    ctx.textAlign = 'center';
    const maxTextWidth = canvas.width - 20;
    let displayName = params.weaponName;
    while (ctx.measureText(displayName).width > maxTextWidth && displayName.length > 4) {
        displayName = `${displayName.slice(0, -2)}…`;
    }
    const nameY = qrY + scaleConfig.qr + scaleConfig.nameSize + 12;
    ctx.fillText(displayName, canvas.width / 2, nameY);

    // Unit Code
    ctx.font = `bold ${scaleConfig.codeSize}px monospace`;
    ctx.fillText(params.code, canvas.width / 2, nameY + scaleConfig.codeSize + 8);

    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png'),
    );
    if (!blob) {
        return new Uint8Array();
    }
    return new Uint8Array(await blob.arrayBuffer());
}
