import { Pager } from '@/Components/Pager';
import { WeaponImage } from '@/Components/WeaponImage';
import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    AddCircleBoldDuotone,
    ArrowLeftBoldDuotone,
    CheckCircleBoldDuotone,
    CheckReadBoldDuotone,
    DangerTriangleBoldDuotone,
    MagnifierBoldDuotone,
    TrashBinTrashBoldDuotone,
} from '@icons-d2/react';
import { Link, router, usePage } from '@inertiajs/react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';

interface UnitRow {
    id: number;
    code: string;
    status: 'tersedia' | 'keluar';
    last_transaction_at: string | null;
}

interface StockProps {
    weapon: {
        id: number;
        name: string;
        unit: string;
        code_prefix: string;
        image_path: string | null;
        category: {
            id: number;
            name: string;
            slug: string;
        };
    };
    units: UnitRow[];
    existingCodes: string[];
}

interface PageProps {
    flash?: {
        success?: string | null;
    };
    errors?: Record<string, string>;
    [key: string]: unknown;
}

export default function WeaponStock({ weapon, units, existingCodes }: StockProps) {
    const { flash, errors } = usePage<PageProps>().props;

    // Tambah stok state (ADM-01 & ADM-02)
    const [targetCount, setTargetCount] = useState<number>(1);
    const [rawCodes, setRawCodes] = useState<string>('');
    const [isManualEdit, setIsManualEdit] = useState<boolean>(false);
    const [submittingAdd, setSubmittingAdd] = useState(false);

    // Kurangi stok state
    const [filterCode, setFilterCode] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [submittingDelete, setSubmittingDelete] = useState(false);

    const existingSet = useMemo(() => new Set(existingCodes), [existingCodes]);

    const validation = useMemo(() => {
        const lines = rawCodes.split(/\r?\n/);
        const seen = new Set<string>();
        const validCodes: string[] = [];
        const dupInInput: string[] = [];
        const dupInDb: string[] = [];
        let emptyLines = 0;

        for (const raw of lines) {
            const code = raw.trim().replace(/\s+/g, ' ');
            if (code === '') {
                emptyLines += 1;
                continue;
            }
            if (seen.has(code)) {
                dupInInput.push(code);
                continue;
            }
            seen.add(code);
            if (existingSet.has(code)) {
                dupInDb.push(code);
                continue;
            }
            validCodes.push(code);
        }

        const isMatch =
            targetCount >= 1 &&
            validCodes.length === targetCount &&
            dupInInput.length === 0 &&
            dupInDb.length === 0;

        return {
            validCodes,
            dupInInput,
            dupInDb,
            emptyLines,
            isMatch,
        };
    }, [rawCodes, targetCount, existingSet]);

    const buildSequentialCodes = useCallback(
        (count: number) => {
            const safeCount = Math.max(0, Math.min(count || 0, 2000));
            if (safeCount === 0) return '';
            const generated: string[] = [];
            let num = 1;
            while (generated.length < safeCount) {
                const candidate = `${weapon.code_prefix}-${String(num).padStart(4, '0')}`;
                if (!existingSet.has(candidate)) {
                    generated.push(candidate);
                }
                num += 1;
            }
            return generated.join('\n');
        },
        [weapon.code_prefix, existingSet],
    );

    useEffect(() => {
        if (!isManualEdit) {
            setRawCodes(buildSequentialCodes(targetCount));
        }
    }, [targetCount, isManualEdit, buildSequentialCodes]);

    const handleResetAuto = () => {
        setIsManualEdit(false);
        setRawCodes(buildSequentialCodes(targetCount));
    };

    const handleAddSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validation.isMatch || submittingAdd) return;

        setSubmittingAdd(true);
        router.post(
            `/weapons/${weapon.id}/units`,
            {
                target_count: targetCount,
                codes: validation.validCodes,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsManualEdit(false);
                    setTargetCount(1);
                },
                onFinish: () => setSubmittingAdd(false),
            },
        );
    };

    const filteredUnits = useMemo(() => {
        const q = filterCode.trim().toLowerCase();
        if (!q) return units;
        return units.filter((u) => u.code.toLowerCase().includes(q));
    }, [units, filterCode]);

    const [unitPage, setUnitPage] = useState(1);
    const pageSize = 5;
    const pageCount = Math.max(1, Math.ceil(filteredUnits.length / pageSize));
    const currentPage = Math.min(unitPage, pageCount);
    const visibleUnits = filteredUnits.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const availableVisibleIds = visibleUnits.filter(u => u.status === 'tersedia').map(u => u.id);

    const toggleId = (id: number) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        );
    };

    const toggleAllAvailable = () => {
        const allSelected =
            availableVisibleIds.length > 0 &&
            availableVisibleIds.every((id) => selectedIds.includes(id));

        if (allSelected) {
            setSelectedIds((prev) => prev.filter((id) => !availableVisibleIds.includes(id)));
        } else {
            setSelectedIds((prev) => Array.from(new Set([...prev, ...availableVisibleIds])));
        }
    };

    const handleDeleteSelected = () => {
        if (selectedIds.length === 0 || submittingDelete) return;

        if (!window.confirm(`Hapus ${selectedIds.length} unit terpilih dari seluruh halaman? Tindakan ini tidak bisa dibatalkan.`)) return;
        setSubmittingDelete(true);
        router.delete(`/weapons/${weapon.id}/units`, {
            data: { unit_ids: selectedIds },
            preserveScroll: true,
            onSuccess: () => setSelectedIds([]),
            onFinish: () => setSubmittingDelete(false),
        });
    };

    return (
        <AppLayout
            title={`Kelola Stok — ${weapon.name}`}
            heading={weapon.name}
            actions={
                <>
                    <Link href="/stock" className="action sm secondary">
                        <span>Pilih Senjata Lain</span>
                    </Link>
                    <Link href={`/weapons/${weapon.id}`} className="action sm secondary">
                        <ArrowLeftBoldDuotone aria-hidden="true" size={18} />
                        <span>Kembali ke Detail</span>
                    </Link>
                </>
            }
        >
            <section className="stock-summary">
                <WeaponImage variant="putih" src={weapon.image_path} alt={weapon.name} />
                <div>
                    <div className="eyebrow">Kelola stok</div>
                    <h2>{weapon.category.name}</h2>
                    <code>{weapon.code_prefix}</code>
                </div>
                <div><strong>{units.length.toLocaleString('id-ID')}</strong><span>Total unit</span></div>
                <div><strong>{units.filter(unit => unit.status === 'tersedia').length.toLocaleString('id-ID')}</strong><span>Tersedia</span></div>
            </section>
            {/* Feedback Banner */}
            {flash?.success && (
                <div className="animate-fade-up mb-5 rounded-[10px] bg-olive text-white px-4 py-3 flex items-center gap-2.5 text-[14px] font-semibold shadow-[var(--shadow-card)]">
                    <CheckCircleBoldDuotone aria-hidden="true" size={20} className="shrink-0" />
                    <span>{flash.success}</span>
                </div>
            )}

            {(errors?.codes || errors?.unit_ids) && (
                <div className="animate-fade-up mb-5 rounded-[10px] bg-red-700 text-white px-4 py-3 flex items-center gap-2.5 text-[14px] font-semibold shadow-[var(--shadow-card)]">
                    <DangerTriangleBoldDuotone aria-hidden="true" size={20} className="shrink-0" />
                    <span>{errors.codes || errors.unit_ids}</span>
                </div>
            )}

            <div className="stock-forms grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column: Tambah Stok (ADM-01 & ADM-02) */}
                <Card className="lg:col-span-6 stock-form">
                    <div className="flex items-center justify-between gap-2 pb-4 border-b border-border">
                        <div className="flex items-center gap-2">
                            <AddCircleBoldDuotone aria-hidden="true" size={20} className="text-olive" />
                            <h2 className="text-[16px] font-bold text-navy">Tambah Unit Stok</h2>
                        </div>
                        <Badge tone="neutral" className="font-mono">
                            {weapon.code_prefix}
                        </Badge>
                    </div>

                    <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                            <div className="flex-1">
                                <label
                                    htmlFor="targetCount"
                                    className="block text-[12px] font-semibold text-navy mb-1.5"
                                >
                                    Jumlah unit baru ({weapon.unit})
                                </label>
                                <input
                                    id="targetCount"
                                    type="number"
                                    min={1}
                                    max={2000}
                                    value={targetCount === 0 ? '' : targetCount}
                                    onChange={(e) => {
                                        const raw = e.target.value;
                                        if (raw === '') {
                                            setTargetCount(0);
                                            return;
                                        }
                                        const parsed = Math.min(2000, Math.max(1, Number(raw) || 1));
                                        setTargetCount(parsed);
                                    }}
                                    placeholder="Masukkan jumlah..."
                                    className="w-full h-10 px-3.5 rounded-[8px] bg-[#F6F8FA] border border-border text-[14px] font-bold text-navy tabular-nums outline-none focus:border-navy-700 focus:bg-white"
                                />
                            </div>

                            {isManualEdit && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    className="h-10 rounded-[8px]"
                                    onClick={handleResetAuto}
                                >
                                    <CheckReadBoldDuotone aria-hidden="true" size={16} />
                                    <span>Reset Urut Otomatis</span>
                                </Button>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <label
                                    htmlFor="rawCodes"
                                    className="block text-[12px] font-semibold text-navy"
                                >
                                    Kode unit (bisa diedit)
                                </label>
                                <span className="text-[11px] font-medium text-text-secondary">
                                    {isManualEdit ? 'Mode Edit Manual' : 'Otomatis'}
                                </span>
                            </div>
                            <textarea
                                id="rawCodes"
                                rows={8}
                                value={rawCodes}
                                onChange={(e) => {
                                    setIsManualEdit(true);
                                    setRawCodes(e.target.value);
                                }}
                                placeholder={`${weapon.code_prefix}-0001\n${weapon.code_prefix}-0002\n...`}
                                className="w-full p-3.5 rounded-[8px] bg-[#F6F8FA] border border-border font-mono text-[13px] text-navy placeholder-text-secondary/60 outline-none focus:border-navy-700 focus:bg-white"
                            />
                        </div>

                        {/* Live Validation Summary (ADM-02) */}
                        <div className="grid grid-cols-3 gap-2.5 text-center">
                            <div className="rounded-[8px] bg-[#F6F8FA] border border-border p-2.5">
                                <div className="text-[11px] font-medium text-text-secondary">Valid</div>
                                <div
                                    className={`text-[18px] font-bold tabular-nums ${
                                        validation.validCodes.length === targetCount
                                            ? 'text-olive'
                                            : 'text-navy'
                                    }`}
                                >
                                    {validation.validCodes.length} / {targetCount}
                                </div>
                            </div>
                            <div className="rounded-[8px] bg-[#F6F8FA] border border-border p-2.5">
                                <div className="text-[11px] font-medium text-text-secondary">Duplikat</div>
                                <div
                                    className={`text-[18px] font-bold tabular-nums ${
                                        validation.dupInInput.length > 0 ? 'text-red-700' : 'text-navy'
                                    }`}
                                >
                                    {validation.dupInInput.length}
                                </div>
                            </div>
                            <div className="rounded-[8px] bg-[#F6F8FA] border border-border p-2.5">
                                <div className="text-[11px] font-medium text-text-secondary">Terdaftar</div>
                                <div
                                    className={`text-[18px] font-bold tabular-nums ${
                                        validation.dupInDb.length > 0 ? 'text-red-700' : 'text-navy'
                                    }`}
                                >
                                    {validation.dupInDb.length}
                                </div>
                            </div>
                        </div>

                        {(validation.dupInInput.length > 0 || validation.dupInDb.length > 0) && (
                            <div className="rounded-[8px] bg-red-50 border border-red-200 px-3.5 py-2.5 text-[12px] text-red-800 space-y-1">
                                {validation.dupInInput.length > 0 && (
                                    <p>
                                        <strong>Ganda di input:</strong> {validation.dupInInput.slice(0, 5).join(', ')}
                                    </p>
                                )}
                                {validation.dupInDb.length > 0 && (
                                    <p>
                                        <strong>Sudah terdaftar di DB:</strong> {validation.dupInDb.slice(0, 5).join(', ')}
                                    </p>
                                )}
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={!validation.isMatch || submittingAdd}
                            className="w-full h-11 rounded-[8px]"
                        >
                            <AddCircleBoldDuotone aria-hidden="true" size={18} />
                            <span>
                                {submittingAdd
                                    ? 'Menyimpan...'
                                    : validation.isMatch
                                      ? `Simpan ${targetCount} Unit ke Stok`
                                      : `Lengkapi ${targetCount} Kode Valid untuk Menyimpan`}
                            </span>
                        </Button>
                    </form>
                </Card>

                {/* Right Column: Kurangi / Hapus Stok */}
                <Card className="lg:col-span-6 stock-form">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border">
                        <div className="flex items-center gap-2">
                            <TrashBinTrashBoldDuotone aria-hidden="true" size={20} className="text-red-700" />
                            <h2 className="text-[16px] font-bold text-navy">
                                Kurangi / Hapus Stok ({units.length})
                            </h2>
                        </div>

                        {selectedIds.length > 0 && (
                            <button
                                type="button"
                                disabled={submittingDelete}
                                onClick={handleDeleteSelected}
                                className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-red-700 hover:bg-red-800 text-white text-[12px] font-semibold cursor-pointer disabled:opacity-50"
                            >
                                <TrashBinTrashBoldDuotone aria-hidden="true" size={16} />
                                <span>
                                    {submittingDelete ? 'Menghapus...' : `Hapus (${selectedIds.length})`}
                                </span>
                            </button>
                        )}
                    </div>

                    <div className="mt-4 flex items-center gap-2.5">
                        <div className="relative flex-1 min-w-0">
                            <MagnifierBoldDuotone aria-hidden="true"
                                size={16}
                                className="text-text-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            />
                            <input
                                type="text"
                                aria-label="Cari kode unit"
                                value={filterCode}
                                onChange={(e) => { setFilterCode(e.target.value); setUnitPage(1); }}
                                placeholder="Filter kode unit..."
                                className="w-full h-9 pl-9 pr-3 rounded-[8px] bg-[#F6F8FA] border border-border text-[13px] text-navy outline-none focus:border-navy-700 focus:bg-white"
                            />
                        </div>

                        {availableVisibleIds.length > 0 && (
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="rounded-[8px]"
                                onClick={toggleAllAvailable}
                            >
                                {availableVisibleIds.every((id) => selectedIds.includes(id))
                                    ? 'Batal Pilih'
                                    : 'Pilih di halaman ini'}
                            </Button>
                        )}
                    </div>

                    {filteredUnits.length === 0 ? (
                        <div className="mt-4">
                            <EmptyState
                                title={filterCode ? "Kode tidak ditemukan" : "Belum ada unit terdaftar"}
                                description={filterCode ? "Coba kode unit lain." : "Tambahkan unit melalui formulir Tambah Unit Stok."}
                                icon={<TrashBinTrashBoldDuotone aria-hidden="true" size={24} />}
                            />
                        </div>
                    ) : (
                        <ul className="unit-checklist mt-4 divide-y divide-border border border-border rounded-[8px]">
                            {visibleUnits.map((unit) => {
                                const isOut = unit.status === 'keluar';
                                const checked = selectedIds.includes(unit.id);
                                return (
                                    <li
                                        key={unit.id}
                                        className={`flex items-center justify-between gap-3 px-3.5 py-2.5 ${
                                            isOut ? 'bg-[#F6F8FA]/60 opacity-75' : 'hover:bg-[#F6F8FA]'
                                        }`}
                                    >
                                        <label
                                            className={`flex items-center gap-3 min-w-0 flex-1 ${
                                                isOut ? 'cursor-not-allowed' : 'cursor-pointer'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                disabled={isOut}
                                                checked={checked}
                                                onChange={() => toggleId(unit.id)}
                                                className="w-4 h-4 accent-navy"
                                            />
                                            <span className="font-mono text-[13px] font-bold text-navy truncate">
                                                {unit.code}
                                            </span>
                                        </label>

                                        <div className="flex items-center gap-2 shrink-0">
                                            {isOut ? (
                                                <Badge tone="steel">Keluar (Terkunci)</Badge>
                                            ) : (
                                                <Badge tone="olive">Tersedia</Badge>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    <Pager current={currentPage} pages={pageCount} onChange={setUnitPage} label="Halaman kode unit" />
                </Card>
            </div>
        </AppLayout>
    );
}
