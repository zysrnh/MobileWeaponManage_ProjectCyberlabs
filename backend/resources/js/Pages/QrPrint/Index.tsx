import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { QrCode } from '@/Components/QrCode';
import { SelectDropdown } from '@/Components/SelectDropdown';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    buildZipBlob,
    renderQrStickerPng,
    sanitizeFolderName,
    ZipFileEntry,
} from '@/utils/zipBuilder';
import {
    ArrowLeftBoldDuotone,
    ArrowRightBoldDuotone,
    CheckCircleBoldDuotone,
    CloseLinear,
    DownloadBoldDuotone,
    GalleryBoldDuotone,
    LayersBoldDuotone,
    MagnifierBoldDuotone,
    Printer2BoldDuotone,
    QrCodeBoldDuotone,
    ScissorsBoldDuotone,
    ShieldBoldDuotone,
    TagBoldDuotone,
} from '@icons-d2/react';
import { router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';

type PrintMode = 'weapon' | 'category' | 'all';
type LabelSizeKey = 'L' | 'M' | 'S';
type PrintSplitMode = 'combined' | 'by_size' | 'by_weapon';
type ViewStep = 'select' | 'preview';

interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    weapons_count: number;
}

interface WeaponItem {
    id: number;
    category_id: number;
    name: string;
    unit: string;
    code_prefix: string;
    image_path: string | null;
    units_count: number;
    category: {
        id: number;
        name: string;
        slug: string;
    };
}

interface PrintableUnit {
    id: number;
    weapon_id: number;
    code: string;
    status: 'tersedia' | 'keluar';
    weapon_name: string;
    weapon_prefix: string;
    category_name: string;
}

interface QrPrintProps {
    categories: CategoryItem[];
    weapons: WeaponItem[];
    units: PrintableUnit[];
    selection: {
        mode: PrintMode;
        weapon_id: number | null;
        category_id: number | null;
    };
}

const SIZE_CONFIG: Record<
    LabelSizeKey,
    {
        label: string;
        folder: string;
        short: string;
        qrSize: number;
        boxClass: string;
        nameClass: string;
        codeClass: string;
    }
> = {
    L: {
        label: 'Besar (L)',
        folder: 'Besar_L',
        short: 'L',
        qrSize: 108,
        boxClass: 'w-[164px] p-3',
        nameClass: 'text-[11px] leading-[1.25] line-clamp-2',
        codeClass: 'text-[12.5px] font-bold',
    },
    M: {
        label: 'Sedang (M)',
        folder: 'Sedang_M',
        short: 'M',
        qrSize: 78,
        boxClass: 'w-[130px] p-2.5',
        nameClass: 'text-[10px] leading-[1.2] line-clamp-2',
        codeClass: 'text-[11px] font-bold',
    },
    S: {
        label: 'Kecil (S)',
        folder: 'Kecil_S',
        short: 'S',
        qrSize: 54,
        boxClass: 'w-[98px] p-2',
        nameClass: 'text-[9px] leading-[1.15] line-clamp-1',
        codeClass: 'text-[10px] font-bold',
    },
};

export default function QrPrintIndex({ categories, weapons, units, selection }: QrPrintProps) {
    const hasInitialTarget =
        (selection.mode === 'weapon' && Boolean(selection.weapon_id)) ||
        (selection.mode === 'category' && Boolean(selection.category_id)) ||
        selection.mode === 'all';

    const [viewStep, setViewStep] = useState<ViewStep>(hasInitialTarget ? 'preview' : 'select');
    const [weaponSearch, setWeaponSearch] = useState('');
    const [weaponCategoryFilter, setWeaponCategoryFilter] = useState('');
    const [selectedUnitIds, setSelectedUnitIds] = useState<number[]>([]);
    const [enabledSizes, setEnabledSizes] = useState<LabelSizeKey[]>(['L', 'M', 'S']);
    const [splitMode, setSplitMode] = useState<PrintSplitMode>('combined');
    const [splitPageBreak, setSplitPageBreak] = useState<boolean>(true);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [weaponPage, setWeaponPage] = useState(1);
    const [showUnitChecklist, setShowUnitChecklist] = useState(false);
    const [zipProgress, setZipProgress] = useState<{ current: number; total: number } | null>(null);
    const searchBoxRef = useRef<HTMLDivElement>(null);

    const weaponsPerPage = 8;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
                setPreviewOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Default-select all loaded units whenever the unit list changes
    useEffect(() => {
        setSelectedUnitIds(units.map((u) => u.id));
    }, [units]);

    const filteredWeapons = useMemo(() => {
        const q = weaponSearch.trim().toLowerCase();
        return weapons.filter((w) => {
            if (weaponCategoryFilter && w.category.slug !== weaponCategoryFilter) {
                return false;
            }
            if (!q) return true;
            return (
                w.name.toLowerCase().includes(q) ||
                w.code_prefix.toLowerCase().includes(q) ||
                w.category.name.toLowerCase().includes(q)
            );
        });
    }, [weapons, weaponSearch, weaponCategoryFilter]);

    const totalWeaponPages = Math.max(1, Math.ceil(filteredWeapons.length / weaponsPerPage));
    const safeWeaponPage = Math.min(weaponPage, totalWeaponPages);
    const paginatedWeapons = useMemo(() => {
        const start = (safeWeaponPage - 1) * weaponsPerPage;
        return filteredWeapons.slice(start, start + weaponsPerPage);
    }, [filteredWeapons, safeWeaponPage]);

    useEffect(() => {
        setWeaponPage(1);
    }, [weaponSearch, weaponCategoryFilter]);

    const selectedWeapon = useMemo(
        () => weapons.find((w) => w.id === selection.weapon_id) ?? null,
        [weapons, selection.weapon_id],
    );

    const activeUnits = useMemo(
        () => units.filter((u) => selectedUnitIds.includes(u.id)),
        [units, selectedUnitIds],
    );

    const switchMode = (mode: PrintMode) => {
        if (mode === 'all') {
            router.get(
                '/qr-print',
                { mode: 'all' },
                {
                    preserveState: true,
                    preserveScroll: true,
                    onSuccess: () => setViewStep('preview'),
                },
            );
            return;
        }
        if (mode === 'category') {
            const targetCat = selection.category_id ?? categories[0]?.id ?? '';
            router.get(
                '/qr-print',
                { mode: 'category', ...(targetCat ? { category_id: targetCat } : {}) },
                {
                    preserveState: true,
                    preserveScroll: true,
                    onSuccess: () => setViewStep('preview'),
                },
            );
            return;
        }
        router.get(
            '/qr-print',
            { mode: 'weapon', ...(selection.weapon_id ? { weapon_id: selection.weapon_id } : {}) },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setViewStep('select'),
            },
        );
    };

    const selectWeapon = (weaponId: number) => {
        router.get(
            '/qr-print',
            { mode: 'weapon', weapon_id: weaponId },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setViewStep('preview'),
            },
        );
    };

    const selectCategory = (categoryIdStr: string) => {
        router.get(
            '/qr-print',
            { mode: 'category', category_id: Number(categoryIdStr) },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setViewStep('preview'),
            },
        );
    };

    const toggleUnit = (id: number) => {
        setSelectedUnitIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        );
    };

    const toggleAllUnits = () => {
        if (selectedUnitIds.length === units.length) {
            setSelectedUnitIds([]);
        } else {
            setSelectedUnitIds(units.map((u) => u.id));
        }
    };

    const toggleSize = (size: LabelSizeKey) => {
        setEnabledSizes((prev) => {
            if (prev.includes(size)) {
                if (prev.length === 1) return prev;
                return prev.filter((s) => s !== size);
            }
            const order: LabelSizeKey[] = ['L', 'M', 'S'];
            return order.filter((s) => s === size || prev.includes(s));
        });
    };

    const handleDownloadZip = async () => {
        if (activeUnits.length === 0 || zipProgress) return;
        const total = activeUnits.length * enabledSizes.length;
        setZipProgress({ current: 0, total });

        try {
            const entries: ZipFileEntry[] = [];
            let done = 0;

            for (const unit of activeUnits) {
                const catFolder = sanitizeFolderName(unit.category_name);
                const weaponFolder = sanitizeFolderName(unit.weapon_name);
                const safeCode = sanitizeFolderName(unit.code);

                for (const sizeKey of enabledSizes) {
                    const pngBytes = await renderQrStickerPng({
                        code: unit.code,
                        weaponName: unit.weapon_name,
                        sizeKey,
                    });
                    const sizeFolder = SIZE_CONFIG[sizeKey].folder;
                    entries.push({
                        path: `${catFolder}/${weaponFolder}/${sizeFolder}/${safeCode}.png`,
                        data: pngBytes,
                    });
                    done += 1;
                    if (done % 6 === 0 || done === total) {
                        setZipProgress({ current: done, total });
                    }
                }
            }

            const blob = buildZipBlob(entries);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const suffix =
                selection.mode === 'weapon' && selectedWeapon
                    ? sanitizeFolderName(selectedWeapon.code_prefix)
                    : selection.mode === 'category'
                      ? 'Per_Kategori'
                      : 'Semua_Stok';
            a.href = url;
            a.download = `QR_ArmorySync_${suffix}.zip`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        } finally {
            setZipProgress(null);
        }
    };

    const categoryFilterOptions = [
        { value: '', label: `Semua Kategori (${categories.length})` },
        ...categories.map((cat) => ({
            value: cat.slug,
            label: `${cat.name} (${cat.weapons_count})`,
        })),
    ];

    const categoryModeOptions = categories.map((cat) => ({
        value: String(cat.id),
        label: `${cat.name} (${cat.weapons_count} jenis)`,
    }));

    const splitOptions = [
        { value: 'combined', label: 'Gabung (Alir ke Samping)' },
        { value: 'by_size', label: 'Pisah per Ukuran (L / M / S)' },
        { value: 'by_weapon', label: 'Pisah per Senjata' },
    ];

    const totalStickers = activeUnits.length * enabledSizes.length;
    const totalStockAllWeapons = useMemo(
        () => weapons.reduce((acc, w) => acc + w.units_count, 0),
        [weapons],
    );

    const unitsByWeapon = useMemo(() => {
        const groups = new Map<string, { title: string; subtitle: string; items: PrintableUnit[] }>();
        for (const u of activeUnits) {
            const key = String(u.weapon_id);
            const existing = groups.get(key);
            if (existing) {
                existing.items.push(u);
            } else {
                groups.set(key, {
                    title: u.weapon_name,
                    subtitle: `${u.category_name} • ${u.weapon_prefix}`,
                    items: [u],
                });
            }
        }
        return Array.from(groups.values());
    }, [activeUnits]);

    const renderSticker = (unit: PrintableUnit, sizeKey: LabelSizeKey) => {
        const cfg = SIZE_CONFIG[sizeKey];
        return (
            <div
                key={`${unit.id}-${sizeKey}`}
                className={`qr-cut-card relative bg-white border border-dashed border-[#7D93A3] rounded-[4px] flex flex-col items-center justify-between text-center shrink-0 ${cfg.boxClass}`}
            >
                <span className="absolute top-1 right-1.5 text-[8.5px] font-bold text-[#557083]">
                    {cfg.short}
                </span>

                <QrCode
                    value={unit.code}
                    size={cfg.qrSize}
                    className="border-0 rounded-none"
                />

                <div className="mt-1.5 w-full min-w-0">
                    <div className={`font-semibold text-navy break-words ${cfg.nameClass}`}>
                        {unit.weapon_name}
                    </div>
                    <div className={`mt-0.5 font-mono text-navy tracking-tight truncate ${cfg.codeClass}`}>
                        {unit.code}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <AppLayout
            title="Cetak QR"
            heading="Cetak Label QR Stok"
            actions={
                <div className="no-print flex items-center gap-2">
                    <Badge tone="olive" className="text-[12.5px] px-3.5 py-1.5">
                        {totalStockAllWeapons.toLocaleString('id-ID')} Total Unit Terdaftar
                    </Badge>
                </div>
            }
        >
            {/* Top Mode & Action Bar */}
            <Card className="no-print relative z-30 animate-fade-up mb-4 p-4 rounded-[10px] space-y-3">
                <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
                    {/* 3 Mode Cetak */}
                    <div className="inline-flex flex-wrap items-center gap-1.5 bg-[#F6F8FA] p-1 rounded-[10px] border border-border self-start">
                        <button
                            type="button"
                            onClick={() => switchMode('weapon')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-[13px] font-semibold transition-colors cursor-pointer ${
                                selection.mode === 'weapon'
                                    ? 'bg-navy text-white'
                                    : 'text-text-secondary hover:text-navy hover:bg-white'
                            }`}
                        >
                            <ShieldBoldDuotone size={16} />
                            <span>Per Senjata</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => switchMode('category')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-[13px] font-semibold transition-colors cursor-pointer ${
                                selection.mode === 'category'
                                    ? 'bg-navy text-white'
                                    : 'text-text-secondary hover:text-navy hover:bg-white'
                            }`}
                        >
                            <TagBoldDuotone size={16} />
                            <span>Per Kategori</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => switchMode('all')}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-[13px] font-semibold transition-colors cursor-pointer ${
                                selection.mode === 'all'
                                    ? 'bg-navy text-white'
                                    : 'text-text-secondary hover:text-navy hover:bg-white'
                            }`}
                        >
                            <LayersBoldDuotone size={16} />
                            <span>Semua Stok</span>
                        </button>
                    </div>

                    {/* Preview Toolbar Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                        {viewStep === 'preview' && selection.mode === 'weapon' && (
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="h-9 rounded-[8px]"
                                onClick={() => setViewStep('select')}
                            >
                                <ArrowLeftBoldDuotone size={15} />
                                <span>Pilih Senjata Lain</span>
                            </Button>
                        )}

                        <div className="flex items-center gap-1 bg-[#F6F8FA] px-2 py-1 rounded-[8px] border border-border">
                            <span className="text-[11px] font-semibold text-text-secondary mr-1">
                                Ukuran:
                            </span>
                            {(['L', 'M', 'S'] as LabelSizeKey[]).map((sizeKey) => {
                                const active = enabledSizes.includes(sizeKey);
                                return (
                                    <button
                                        key={sizeKey}
                                        type="button"
                                        onClick={() => toggleSize(sizeKey)}
                                        className={`px-2 py-1 rounded-[6px] text-[11.5px] font-semibold transition-colors cursor-pointer ${
                                            active
                                                ? 'bg-navy text-white'
                                                : 'bg-white text-text-secondary border border-border hover:text-navy'
                                        }`}
                                    >
                                        {SIZE_CONFIG[sizeKey].label}
                                    </button>
                                );
                            })}
                        </div>

                        {viewStep === 'preview' && activeUnits.length > 0 && (
                            <>
                                <SelectDropdown
                                    value={splitMode}
                                    onChange={(val) => setSplitMode(val as PrintSplitMode)}
                                    options={splitOptions}
                                    ariaLabel="Layout pemisahan cetak"
                                    className="min-w-[215px]"
                                />

                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    className="h-9 rounded-[8px]"
                                    disabled={Boolean(zipProgress)}
                                    onClick={handleDownloadZip}
                                >
                                    <DownloadBoldDuotone size={16} />
                                    <span>
                                        {zipProgress
                                            ? `ZIP (${zipProgress.current}/${zipProgress.total})...`
                                            : 'Download ZIP'}
                                    </span>
                                </Button>

                                <Button
                                    type="button"
                                    variant="primary"
                                    size="sm"
                                    className="h-9 rounded-[8px]"
                                    onClick={() => window.print()}
                                >
                                    <Printer2BoldDuotone size={16} />
                                    <span>Cetak ({totalStickers})</span>
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {/* Category Selector Row when mode === 'category' */}
                {selection.mode === 'category' && (
                    <div className="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                            <span className="text-[12.5px] font-semibold text-navy shrink-0">
                                Kategori:
                            </span>
                            <SelectDropdown
                                value={selection.category_id ? String(selection.category_id) : ''}
                                onChange={selectCategory}
                                options={categoryModeOptions}
                                placeholder="Pilih kategori senjata..."
                                ariaLabel="Pilih kategori untuk cetak massal"
                                className="sm:min-w-[320px]"
                            />
                        </div>
                        <span className="text-[12.5px] text-text-secondary">
                            Ditemukan <strong className="text-navy">{units.length}</strong> unit stok pada kategori ini.
                        </span>
                    </div>
                )}

                {/* Unit Checklist + Page Break Option in Preview */}
                {viewStep === 'preview' && units.length > 0 && (
                    <div className="pt-2.5 border-t border-border space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="font-semibold text-navy">
                                    {selection.mode === 'weapon' && selectedWeapon
                                        ? `${selectedWeapon.name} (${selectedWeapon.code_prefix})`
                                        : selection.mode === 'category'
                                          ? 'Mode Per Kategori'
                                          : 'Mode Semua Stok'}
                                    {' · '}
                                    <span className="text-olive">
                                        {selectedUnitIds.length} / {units.length} unit dipilih
                                    </span>
                                </span>

                                <button
                                    type="button"
                                    onClick={() => setShowUnitChecklist((v) => !v)}
                                    className="text-navy-700 font-semibold hover:underline cursor-pointer"
                                >
                                    {showUnitChecklist ? 'Sembunyikan Daftar Kode' : 'Pilih Unit Tertentu'}
                                </button>

                                <button
                                    type="button"
                                    onClick={toggleAllUnits}
                                    className="inline-flex items-center gap-1 font-semibold text-navy-700 hover:text-navy cursor-pointer"
                                >
                                    <CheckCircleBoldDuotone size={14} />
                                    <span>
                                        {selectedUnitIds.length === units.length
                                            ? 'Batal Semua'
                                            : 'Pilih Semua'}
                                    </span>
                                </button>
                            </div>

                            {splitMode !== 'combined' && (
                                <label className="inline-flex items-center gap-1.5 text-navy font-medium cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={splitPageBreak}
                                        onChange={(e) => setSplitPageBreak(e.target.checked)}
                                        className="rounded border-border text-navy focus:ring-navy"
                                    />
                                    <span>Pisah Halaman saat Cetak/PDF</span>
                                </label>
                            )}
                        </div>

                        {showUnitChecklist && (
                            <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto pt-1">
                                {units.map((u) => {
                                    const checked = selectedUnitIds.includes(u.id);
                                    return (
                                        <button
                                            key={u.id}
                                            type="button"
                                            onClick={() => toggleUnit(u.id)}
                                            className={`px-2.5 py-1 rounded-[6px] border font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                                                checked
                                                    ? 'bg-navy text-white border-navy'
                                                    : 'bg-[#F6F8FA] text-text-secondary border-border hover:text-navy'
                                            }`}
                                        >
                                            {u.code}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </Card>

            {/* STEP 1: Weapon Picker (only shown when viewStep === 'select') */}
            {viewStep === 'select' && selection.mode === 'weapon' && (
                <Card className="no-print relative z-20 animate-fade-up p-4 rounded-[10px] space-y-3.5">
                    <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                        <div ref={searchBoxRef} className="relative flex-1">
                            <MagnifierBoldDuotone
                                size={17}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                            />
                            <input
                                type="text"
                                value={weaponSearch}
                                onFocus={() => setPreviewOpen(true)}
                                onChange={(e) => {
                                    setWeaponSearch(e.target.value);
                                    setPreviewOpen(true);
                                }}
                                placeholder="Cari senjata yang mau dicetak QR-nya..."
                                className="w-full h-10 pl-10 pr-9 rounded-[8px] bg-[#F6F8FA] border border-border text-[13.5px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white"
                            />
                            {weaponSearch && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setWeaponSearch('');
                                        setPreviewOpen(false);
                                    }}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-text-secondary hover:text-navy hover:bg-border/60 cursor-pointer"
                                    aria-label="Hapus pencarian"
                                >
                                    <CloseLinear size={14} />
                                </button>
                            )}

                            {previewOpen && weaponSearch.trim().length > 0 && (
                                <div className="animate-dropdown-in absolute left-0 right-0 mt-1.5 rounded-[10px] bg-surface border border-border shadow-[var(--shadow-card-hover)] overflow-hidden z-40">
                                    <div className="px-3.5 py-2 bg-[#F6F8FA] border-b border-border flex items-center justify-between text-[11px] font-semibold text-text-secondary">
                                        <span>Preview Senjata ({filteredWeapons.length})</span>
                                        <span>Klik untuk pilih &amp; cetak QR</span>
                                    </div>

                                    {filteredWeapons.length === 0 ? (
                                        <div className="px-4 py-4 text-[13px] text-text-secondary text-center">
                                            Tidak ada senjata yang cocok dengan &ldquo;{weaponSearch}&rdquo;.
                                        </div>
                                    ) : (
                                        <ul className="divide-y divide-border max-h-72 overflow-y-auto">
                                            {filteredWeapons.slice(0, 5).map((item) => (
                                                <li key={item.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setPreviewOpen(false);
                                                            selectWeapon(item.id);
                                                        }}
                                                        className="w-full text-left flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F6F8FA] transition-colors cursor-pointer"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className="w-12 h-9 rounded-[6px] bg-[#F6F8FA] border border-border flex items-center justify-center p-1 shrink-0">
                                                                {item.image_path ? (
                                                                    <img
                                                                        src={item.image_path}
                                                                        alt={item.name}
                                                                        className="w-full h-full object-contain"
                                                                    />
                                                                ) : (
                                                                    <GalleryBoldDuotone
                                                                        size={16}
                                                                        className="text-text-secondary/50"
                                                                    />
                                                                )}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="text-[13px] font-bold text-navy truncate">
                                                                    {item.name}
                                                                </div>
                                                                <div className="text-[11px] text-text-secondary truncate">
                                                                    {item.category.name}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-[6px] bg-bg text-navy-700">
                                                                {item.code_prefix}
                                                            </span>
                                                            <span className="text-[11.5px] font-semibold text-text-secondary tabular-nums">
                                                                {item.units_count} unit
                                                            </span>
                                                        </div>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}
                        </div>

                        <SelectDropdown
                            value={weaponCategoryFilter}
                            onChange={setWeaponCategoryFilter}
                            options={categoryFilterOptions}
                            ariaLabel="Filter kategori senjata"
                            className="sm:min-w-[260px]"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {paginatedWeapons.map((w) => {
                            const isSelected = w.id === selection.weapon_id;
                            return (
                                <button
                                    key={w.id}
                                    type="button"
                                    onClick={() => selectWeapon(w.id)}
                                    className={`text-left rounded-[10px] border p-3 transition-all cursor-pointer flex items-center gap-3 ${
                                        isSelected
                                            ? 'border-navy bg-[#F2F6F9] ring-1 ring-navy'
                                            : 'border-border bg-white hover:border-navy-700/60 hover:bg-[#FAFBFD]'
                                    }`}
                                >
                                    <div className="w-14 h-11 rounded-[6px] bg-[#F6F8FA] border border-border p-1 flex items-center justify-center shrink-0">
                                        {w.image_path ? (
                                            <img
                                                src={w.image_path}
                                                alt={w.name}
                                                className="max-h-9 w-full object-contain"
                                            />
                                        ) : (
                                            <GalleryBoldDuotone
                                                size={18}
                                                className="text-text-secondary/45"
                                            />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-[13px] font-bold text-navy truncate">
                                            {w.name}
                                        </div>
                                        <div className="text-[11px] text-text-secondary truncate">
                                            {w.category.name}
                                        </div>
                                        <div className="mt-1 flex items-center gap-1.5">
                                            <span className="font-mono text-[10.5px] font-semibold text-navy bg-[#EEF2F5] px-1.5 py-0.5 rounded-[4px]">
                                                {w.code_prefix}
                                            </span>
                                            <span
                                                className={`text-[11px] font-semibold ${
                                                    w.units_count > 0
                                                        ? 'text-olive'
                                                        : 'text-text-secondary'
                                                }`}
                                            >
                                                {w.units_count} unit
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {totalWeaponPages > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px]">
                            <span className="text-text-secondary tabular-nums">
                                Halaman <strong className="text-navy">{safeWeaponPage}</strong> dari{' '}
                                <strong className="text-navy">{totalWeaponPages}</strong> ({filteredWeapons.length} senjata)
                            </span>
                            <div className="flex flex-wrap items-center gap-1">
                                <button
                                    type="button"
                                    disabled={safeWeaponPage <= 1}
                                    onClick={() => setWeaponPage((p) => Math.max(1, p - 1))}
                                    className="px-2.5 py-1 rounded-[6px] border border-border bg-white text-navy font-semibold hover:bg-bg disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                                >
                                    <ArrowLeftBoldDuotone size={13} />
                                    <span>Prev</span>
                                </button>
                                {Array.from({ length: totalWeaponPages }, (_, i) => i + 1).map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setWeaponPage(p)}
                                        className={`px-2.5 py-1 rounded-[6px] border font-semibold tabular-nums cursor-pointer ${
                                            p === safeWeaponPage
                                                ? 'bg-navy text-white border-navy'
                                                : 'bg-white text-navy border-border hover:bg-bg'
                                        }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    disabled={safeWeaponPage >= totalWeaponPages}
                                    onClick={() => setWeaponPage((p) => Math.min(totalWeaponPages, p + 1))}
                                    className="px-2.5 py-1 rounded-[6px] border border-border bg-white text-navy font-semibold hover:bg-bg disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer"
                                >
                                    <span>Next</span>
                                    <ArrowRightBoldDuotone size={13} />
                                </button>
                            </div>
                        </div>
                    )}
                </Card>
            )}

            {/* STEP 2: Printable QR Sheet Preview */}
            {viewStep === 'preview' &&
                (units.length === 0 ? (
                    <Card className="no-print rounded-[10px]">
                        <EmptyState
                            icon={<QrCodeBoldDuotone size={26} />}
                            title="Belum ada unit stok untuk dicetak"
                            description={
                                selectedWeapon
                                    ? `${selectedWeapon.name} belum memiliki kode unit stok.`
                                    : 'Belum ada unit stok pada pilihan ini.'
                            }
                            actionLabel={
                                selectedWeapon
                                    ? `Tambah Stok ${selectedWeapon.code_prefix}`
                                    : undefined
                            }
                            onAction={
                                selectedWeapon
                                    ? () => router.visit(`/weapons/${selectedWeapon.id}/stock`)
                                    : undefined
                            }
                        />
                    </Card>
                ) : activeUnits.length === 0 ? (
                    <Card className="no-print rounded-[10px]">
                        <EmptyState
                            icon={<QrCodeBoldDuotone size={26} />}
                            title="Belum ada unit yang dicentang"
                            description="Centang minimal satu kode unit di atas untuk menampilkan preview cetak QR."
                        />
                    </Card>
                ) : (
                    <Card className="qr-print-sheet rounded-[10px] p-5 bg-white">
                        <div className="no-print flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-border">
                            <div className="flex items-center gap-2 text-[13.5px] font-bold text-navy">
                                <ScissorsBoldDuotone size={18} className="text-navy-700" />
                                <span>
                                    Preview Lembar Potong A4 ({activeUnits.length} unit × {enabledSizes.length} ukuran ={' '}
                                    {totalStickers} stiker)
                                </span>
                            </div>
                            <span className="text-[12px] text-text-secondary">
                                Potong mengikuti garis putus-putus · Download ZIP otomatis pisah folder per kategori/senjata/ukuran
                            </span>
                        </div>

                        {/* Layout 1: Gabung (Alir ke Samping penuh dari kiri ke kanan) */}
                        {splitMode === 'combined' && (
                            <div className="flex flex-wrap gap-2.5 items-start">
                                {activeUnits.flatMap((unit) =>
                                    enabledSizes.map((sizeKey) => renderSticker(unit, sizeKey)),
                                )}
                            </div>
                        )}

                        {/* Layout 2: Pisah per Ukuran (Besar L / Sedang M / Kecil S) */}
                        {splitMode === 'by_size' && (
                            <div className="space-y-6">
                                {enabledSizes.map((sizeKey, idx) => (
                                    <section
                                        key={sizeKey}
                                        className={idx > 0 && splitPageBreak ? 'qr-page-break' : ''}
                                    >
                                        <div className="mb-2.5 pb-1.5 border-b border-border flex items-center justify-between">
                                            <h3 className="text-[13px] font-bold text-navy">
                                                Ukuran {SIZE_CONFIG[sizeKey].label} ({activeUnits.length} stiker)
                                            </h3>
                                        </div>
                                        <div className="flex flex-wrap gap-2.5 items-start">
                                            {activeUnits.map((unit) => renderSticker(unit, sizeKey))}
                                        </div>
                                    </section>
                                ))}
                            </div>
                        )}

                        {/* Layout 3: Pisah per Senjata */}
                        {splitMode === 'by_weapon' && (
                            <div className="space-y-6">
                                {unitsByWeapon.map((group, idx) => (
                                    <section
                                        key={group.title}
                                        className={idx > 0 && splitPageBreak ? 'qr-page-break' : ''}
                                    >
                                        <div className="mb-2.5 pb-1.5 border-b border-border flex items-center justify-between">
                                            <div>
                                                <h3 className="text-[13px] font-bold text-navy">
                                                    {group.title}
                                                </h3>
                                                <p className="text-[11px] text-text-secondary">
                                                    {group.subtitle}
                                                </p>
                                            </div>
                                            <span className="text-[11.5px] font-semibold text-text-secondary tabular-nums">
                                                {group.items.length * enabledSizes.length} stiker
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-2.5 items-start">
                                            {group.items.flatMap((unit) =>
                                                enabledSizes.map((sizeKey) => renderSticker(unit, sizeKey)),
                                            )}
                                        </div>
                                    </section>
                                ))}
                            </div>
                        )}
                    </Card>
                ))}
        </AppLayout>
    );
}
