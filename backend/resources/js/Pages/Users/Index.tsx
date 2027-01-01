import { Badge } from '@/Components/Badge';
import { Button } from '@/Components/Button';
import { Card } from '@/Components/Card';
import { EmptyState } from '@/Components/EmptyState';
import { Pager } from '@/Components/Pager';
import { SelectDropdown } from '@/Components/SelectDropdown';
import { AppLayout } from '@/Layouts/AppLayout';
import {
    AddCircleBoldDuotone,
    CheckCircleBoldDuotone,
    CloseLinear,
    DangerTriangleBoldDuotone,
    MagnifierBoldDuotone,
    ShieldUserBoldDuotone,
    TrashBinTrashBoldDuotone,
} from '@icons-d2/react';
import { router, usePage } from '@inertiajs/react';
import { FormEvent, useEffect, useRef, useState } from 'react';

type RoleKey = 'super_admin' | 'admin' | 'petugas' | 'petinggi';

interface UserRow {
    id: number;
    name: string;
    email: string;
    role: RoleKey;
    access: string;
    created_at: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface UsersIndexProps {
    users: {
        data: UserRow[];
        current_page: number;
        last_page: number;
        from: number | null;
        to: number | null;
        total: number;
        links: PaginationLink[];
    };
    summary: {
        total: number;
        super_admin: number;
        admin: number;
        petugas: number;
        petinggi: number;
    };
    filters: {
        search: string;
        role: string;
    };
}

const ROLE_META: Record<
    RoleKey,
    { label: string; tone: 'navy' | 'olive' | 'steel' | 'neutral' }
> = {
    super_admin: { label: 'Super Admin', tone: 'navy' },
    admin: { label: 'Admin Gudang', tone: 'olive' },
    petugas: { label: 'Petugas Scan', tone: 'steel' },
    petinggi: { label: 'Petinggi', tone: 'neutral' },
};

const ROLE_OPTIONS = [
    { value: 'super_admin', label: 'Super Admin (Web Penuh + Kelola Akun)' },
    { value: 'admin', label: 'Admin Gudang (Web Inventaris)' },
    { value: 'petugas', label: 'Petugas Scan (Mobile App)' },
    { value: 'petinggi', label: 'Petinggi (Mobile Monitoring)' },
];

export default function UsersIndex({ users, summary, filters }: UsersIndexProps) {
    const page = usePage<{
        auth: { user: { id: number; role: string } | null };
        flash?: { success?: string | null };
        errors?: Record<string, string>;
    }>();
    const currentUserId = page.props.auth.user?.id;

    const [search, setSearch] = useState(filters.search);
    const [roleFilter, setRoleFilter] = useState(filters.role);
    const isFirstRender = useRef(true);

    // Modal state
    const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
    const [editingUser, setEditingUser] = useState<UserRow | null>(null);
    const [formName, setFormName] = useState('');
    const [formEmail, setFormEmail] = useState('');
    const [formRole, setFormRole] = useState<RoleKey>('admin');
    const [formPassword, setFormPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            const trimmed = search.trim();
            router.get(
                '/users',
                {
                    ...(trimmed ? { search: trimmed } : {}),
                    ...(roleFilter ? { role: roleFilter } : {}),
                },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 220);

        return () => clearTimeout(timer);
    }, [search, roleFilter]);

    const openCreateModal = () => {
        setModalMode('create');
        setEditingUser(null);
        setFormName('');
        setFormEmail('');
        setFormRole('admin');
        setFormPassword('');
    };

    const openEditModal = (u: UserRow) => {
        setModalMode('edit');
        setEditingUser(u);
        setFormName(u.name);
        setFormEmail(u.email);
        setFormRole(u.role);
        setFormPassword('');
    };

    const closeModal = () => {
        setModalMode(null);
        setEditingUser(null);
        setFormPassword('');
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (submitting) return;

        setSubmitting(true);
        if (modalMode === 'create') {
            router.post(
                '/users',
                {
                    name: formName,
                    email: formEmail,
                    role: formRole,
                    password: formPassword,
                },
                {
                    preserveScroll: true,
                    onSuccess: () => closeModal(),
                    onFinish: () => setSubmitting(false),
                },
            );
        } else if (modalMode === 'edit' && editingUser) {
            router.put(
                `/users/${editingUser.id}`,
                {
                    name: formName,
                    email: formEmail,
                    role: formRole,
                    ...(formPassword.trim() ? { password: formPassword } : {}),
                },
                {
                    preserveScroll: true,
                    onSuccess: () => closeModal(),
                    onFinish: () => setSubmitting(false),
                },
            );
        } else {
            setSubmitting(false);
        }
    };

    const handleDelete = (u: UserRow) => {
        if (u.id === currentUserId) return;
        if (!window.confirm(`Hapus akun "${u.name}" (${u.email})?`)) return;
        router.delete(`/users/${u.id}`, { preserveScroll: true });
    };

    const filterRoleOptions = [
        { value: '', label: `Semua Role (${summary.total})` },
        { value: 'super_admin', label: `Super Admin (${summary.super_admin})` },
        { value: 'admin', label: `Admin Gudang (${summary.admin})` },
        { value: 'petugas', label: `Petugas Scan (${summary.petugas})` },
        { value: 'petinggi', label: `Petinggi (${summary.petinggi})` },
    ];

    const firstError = page.props.errors ? Object.values(page.props.errors)[0] : undefined;

    return (
        <AppLayout
            title="Pengguna & Role"
            heading="Manajemen Akun & Role"
            actions={
                <Button type="button" variant="primary" size="sm" onClick={openCreateModal}>
                    <AddCircleBoldDuotone size={16} />
                    <span>Tambah Akun</span>
                </Button>
            }
        >
            {/* Feedback Banner */}
            {page.props.flash?.success && (
                <div className="animate-fade-up mb-3 rounded-[10px] bg-olive text-white px-4 py-2.5 flex items-center gap-2 text-[13px] font-semibold">
                    <CheckCircleBoldDuotone size={18} className="shrink-0" />
                    <span>{page.props.flash.success}</span>
                </div>
            )}

            {firstError && (
                <div className="animate-fade-up mb-3 rounded-[10px] bg-red-700 text-white px-4 py-2.5 flex items-center gap-2 text-[13px] font-semibold">
                    <DangerTriangleBoldDuotone size={18} className="shrink-0" />
                    <span>{firstError}</span>
                </div>
            )}

            {/* Summary Strip */}
            <section className="animate-fade-up grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                <Card className="p-3 rounded-[10px]">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-text-secondary">
                        Super Admin
                    </div>
                    <div className="mt-0.5 text-[20px] font-bold text-navy tabular-nums">
                        {summary.super_admin}
                    </div>
                </Card>
                <Card className="p-3 rounded-[10px]">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-text-secondary">
                        Admin Gudang
                    </div>
                    <div className="mt-0.5 text-[20px] font-bold text-olive tabular-nums">
                        {summary.admin}
                    </div>
                </Card>
                <Card className="p-3 rounded-[10px]">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-text-secondary">
                        Petugas Scan
                    </div>
                    <div className="mt-0.5 text-[20px] font-bold text-navy-700 tabular-nums">
                        {summary.petugas}
                    </div>
                </Card>
                <Card className="p-3 rounded-[10px]">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wider text-text-secondary">
                        Petinggi
                    </div>
                    <div className="mt-0.5 text-[20px] font-bold text-navy tabular-nums">
                        {summary.petinggi}
                    </div>
                </Card>
            </section>

            {/* Filter Bar */}
            <Card className="relative z-30 animate-fade-up mb-3 p-3 rounded-[10px]">
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                    <div className="relative flex-1">
                        <MagnifierBoldDuotone
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama atau email pengguna..."
                            className="w-full h-10 pl-10 pr-9 rounded-[8px] bg-[#F6F8FA] border border-border text-[13.5px] text-navy placeholder-text-secondary/70 outline-none focus:border-navy-700 focus:bg-white"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-text-secondary hover:text-navy hover:bg-border/60 cursor-pointer"
                                aria-label="Hapus pencarian"
                            >
                                <CloseLinear size={14} />
                            </button>
                        )}
                    </div>

                    <SelectDropdown
                        value={roleFilter}
                        onChange={setRoleFilter}
                        options={filterRoleOptions}
                        ariaLabel="Filter role pengguna"
                        className="md:w-72"
                    />
                </div>
            </Card>

            {/* Users Table */}
            {users.data.length === 0 ? (
                <Card className="rounded-[10px]">
                    <EmptyState
                        icon={<ShieldUserBoldDuotone size={24} />}
                        title="Akun tidak ditemukan"
                        description="Coba ubah kata kunci pencarian atau filter role."
                        actionLabel="Reset Filter"
                        onAction={() => {
                            setSearch('');
                            setRoleFilter('');
                        }}
                    />
                </Card>
            ) : (
                <>
                    <Card className="animate-fade-up rounded-[10px] p-0 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#F6F8FA] border-b border-border text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                                        <th className="py-2.5 px-4">Nama Pengguna</th>
                                        <th className="py-2.5 px-4">Email</th>
                                        <th className="py-2.5 px-4">Role</th>
                                        <th className="py-2.5 px-4">Akses</th>
                                        <th className="py-2.5 px-4">Dibuat</th>
                                        <th className="py-2.5 px-4 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border text-[13px]">
                                    {users.data.map((u) => {
                                        const meta = ROLE_META[u.role] ?? {
                                            label: u.role,
                                            tone: 'neutral' as const,
                                        };
                                        const isSelf = u.id === currentUserId;
                                        return (
                                            <tr key={u.id} className="hover:bg-[#FAFBFD] transition-colors">
                                                <td className="py-2 px-4 font-semibold text-navy">
                                                    <span>{u.name}</span>
                                                    {isSelf && (
                                                        <span className="ml-2 text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[#EEF2F5] text-navy-700">
                                                            Anda
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-2 px-4 font-mono text-[12.5px] text-text-secondary">
                                                    {u.email}
                                                </td>
                                                <td className="py-2 px-4">
                                                    <Badge tone={meta.tone}>{meta.label}</Badge>
                                                </td>
                                                <td className="py-2 px-4 text-[12px] font-medium text-text-secondary">
                                                    {u.access}
                                                </td>
                                                <td className="py-2 px-4 text-[12px] text-text-secondary tabular-nums">
                                                    {u.created_at ?? '-'}
                                                </td>
                                                <td className="py-2 px-4 text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() => openEditModal(u)}
                                                        >
                                                            <span>Edit / Role</span>
                                                        </Button>
                                                        {!isSelf && (
                                                            <Button
                                                                type="button"
                                                                variant="secondary"
                                                                size="sm"
                                                                className="text-red-700 hover:bg-red-50"
                                                                onClick={() => handleDelete(u)}
                                                                aria-label={`Hapus ${u.name}`}
                                                            >
                                                                <TrashBinTrashBoldDuotone size={15} />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    {users.last_page > 1 && (
                        <Pager
                            links={users.links}
                            current={users.current_page}
                            pages={users.last_page}
                            label={`${users.from ?? 0}–${users.to ?? 0} dari ${users.total} akun`}
                        />
                    )}
                </>
            )}

            {/* Modal Tambah / Edit Akun */}
            {modalMode && (
                <div className="fixed inset-0 z-50 bg-navy/50 flex items-center justify-center p-4">
                    <Card className="w-full max-w-[460px] rounded-[12px] p-5 space-y-4">
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                            <div>
                                <h3 className="text-[16px] font-bold text-navy">
                                    {modalMode === 'create'
                                        ? 'Tambah Akun Pengguna Baru'
                                        : `Edit Akun: ${editingUser?.name}`}
                                </h3>
                                <p className="text-[12px] text-text-secondary">
                                    Atur identitas, role, dan password akses sistem.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="w-8 h-8 rounded-full flex items-center justify-center text-text-secondary hover:text-navy hover:bg-[#F6F8FA] cursor-pointer"
                            >
                                <CloseLinear size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div>
                                <label className="block text-[12px] font-semibold text-navy mb-1">
                                    Nama Lengkap *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formName}
                                    onChange={(e) => setFormName(e.target.value)}
                                    placeholder="Contoh: Lettu Andi Wijaya"
                                    className="w-full h-10 px-3 rounded-[8px] bg-[#F6F8FA] border border-border text-[13.5px] text-navy outline-none focus:border-navy-700 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[12px] font-semibold text-navy mb-1">
                                    Email Login *
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={formEmail}
                                    onChange={(e) => setFormEmail(e.target.value)}
                                    placeholder="contoh@weapon.local"
                                    className="w-full h-10 px-3 rounded-[8px] bg-[#F6F8FA] border border-border text-[13.5px] text-navy outline-none focus:border-navy-700 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="block text-[12px] font-semibold text-navy mb-1">
                                    Role &amp; Hak Akses *
                                </label>
                                <SelectDropdown
                                    value={formRole}
                                    onChange={(val) => setFormRole(val as RoleKey)}
                                    options={ROLE_OPTIONS}
                                    ariaLabel="Pilih role akun"
                                />
                            </div>

                            <div>
                                <label className="block text-[12px] font-semibold text-navy mb-1">
                                    {modalMode === 'create'
                                        ? 'Password * (minimal 8 karakter)'
                                        : 'Password Baru (kosongkan jika tidak diganti)'}
                                </label>
                                <input
                                    type="password"
                                    required={modalMode === 'create'}
                                    minLength={8}
                                    value={formPassword}
                                    onChange={(e) => setFormPassword(e.target.value)}
                                    placeholder={
                                        modalMode === 'create'
                                            ? 'Minimal 8 karakter'
                                            : 'Biarkan kosong jika tetap'
                                    }
                                    className="w-full h-10 px-3 rounded-[8px] bg-[#F6F8FA] border border-border text-[13.5px] text-navy outline-none focus:border-navy-700 focus:bg-white"
                                />
                            </div>

                            <div className="pt-2 flex items-center justify-end gap-2">
                                <Button type="button" variant="secondary" size="sm" onClick={closeModal}>
                                    Batal
                                </Button>
                                <Button type="submit" variant="primary" size="sm" disabled={submitting}>
                                    {submitting
                                        ? 'Menyimpan...'
                                        : modalMode === 'create'
                                          ? 'Simpan Akun'
                                          : 'Simpan Perubahan'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </AppLayout>
    );
}
