import { Head, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Login Admin" />

            <div className="min-h-screen bg-[#DCE6EC] flex flex-col lg:flex-row">
                {/* Panel Kiri: Identitas Sistem (Navy Blue Solid) */}
                <aside className="bg-[#0B2534] text-white lg:w-[46%] p-8 sm:p-12 flex flex-col justify-between border-b-4 lg:border-b-0 lg:border-r-4 border-[#7A9159]">
                    <div>
                        <div className="inline-flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#264D5E] border border-[#88A084] flex items-center justify-center">
                                <svg
                                    className="w-5 h-5 text-[#DCE6EC]"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="square"
                                    strokeLinejoin="miter"
                                >
                                    <path d="M12 2L4 5v6c0 5.5 3.4 9.7 8 11 4.6-1.3 8-5.5 8-11V5l-8-3z" />
                                    <path d="M9 12l2 2 4-4" />
                                </svg>
                            </div>
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9BBBD4]">
                                    Website Admin
                                </div>
                                <div className="text-base font-bold tracking-tight text-white">
                                    Inventaris Senjata
                                </div>
                            </div>
                        </div>

                        <div className="mt-14 max-w-md">
                            <div className="inline-block bg-[#264D5E] text-[#DCE6EC] text-[11px] font-semibold uppercase tracking-widest px-3 py-1 mb-5">
                                Versi 1.0 • Akses Khusus Admin
                            </div>
                            <h1 className="text-3xl sm:text-4xl font-bold leading-tight tracking-tight text-white">
                                Kendali Stok &amp; Label QR Senjata Satuan
                            </h1>
                            <p className="mt-4 text-sm leading-relaxed text-[#9BBBD4]">
                                Kelola pendataan setiap pucuk senjata berdasarkan kode unik,
                                cetak label QR satuan maupun massal, dan pantau pergerakan
                                stok secara langsung bersama aplikasi mobile petugas.
                            </p>
                        </div>
                    </div>

                    <div className="mt-12 grid grid-cols-3 gap-3 max-w-md">
                        <div className="bg-[#264D5E] border border-[#88A084]/40 p-3">
                            <div className="text-xs font-bold text-white">4 Data Inti</div>
                            <div className="mt-1 text-[11px] text-[#DCE6EC]">
                                Kategori, Nama, Satuan, Kode
                            </div>
                        </div>
                        <div className="bg-[#264D5E] border border-[#88A084]/40 p-3">
                            <div className="text-xs font-bold text-white">Label QR</div>
                            <div className="mt-1 text-[11px] text-[#DCE6EC]">
                                Cetak Satuan &amp; Massal
                            </div>
                        </div>
                        <div className="bg-[#264D5E] border border-[#88A084]/40 p-3">
                            <div className="text-xs font-bold text-white">Real-Time</div>
                            <div className="mt-1 text-[11px] text-[#DCE6EC]">
                                Sinkron ke Mobile
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Panel Kanan: Form Login */}
                <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
                    <div className="w-full max-w-md bg-white border border-[#9BBBD4] p-8 sm:p-10">
                        <div className="mb-8">
                            <h2 className="text-2xl font-bold tracking-tight text-[#0B2534]">
                                Masuk ke Dashboard
                            </h2>
                            <p className="mt-1.5 text-sm text-[#264D5E]">
                                Silakan masukkan akun Admin untuk melanjutkan.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-xs font-semibold uppercase tracking-wider text-[#0B2534] mb-1.5"
                                >
                                    Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    autoComplete="email"
                                    autoFocus
                                    placeholder="admin@satuan.mil.id"
                                    className={`w-full px-3.5 py-2.5 text-sm text-[#0B2534] bg-[#F4F7F9] border outline-none transition-colors ${
                                        errors.email
                                            ? 'border-red-700 bg-red-50'
                                            : 'border-[#9BBBD4] focus:border-[#0B2534] focus:bg-white'
                                    }`}
                                />
                                {errors.email && (
                                    <p className="mt-1.5 text-xs font-medium text-red-700">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-semibold uppercase tracking-wider text-[#0B2534] mb-1.5"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        autoComplete="current-password"
                                        placeholder="Masukkan password"
                                        className={`w-full px-3.5 py-2.5 pr-16 text-sm text-[#0B2534] bg-[#F4F7F9] border outline-none transition-colors ${
                                            errors.password
                                                ? 'border-red-700 bg-red-50'
                                                : 'border-[#9BBBD4] focus:border-[#0B2534] focus:bg-white'
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="absolute right-0 top-0 h-full px-3 text-xs font-semibold text-[#264D5E] hover:text-[#0B2534]"
                                    >
                                        {showPassword ? 'Tutup' : 'Lihat'}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-1.5 text-xs font-medium text-red-700">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                                <label className="inline-flex items-center gap-2 text-xs text-[#264D5E] cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="w-4 h-4 accent-[#0B2534] border border-[#9BBBD4]"
                                    />
                                    <span>Ingat sesi login</span>
                                </label>
                                <span className="text-[11px] font-medium text-[#88A084]">
                                    Koneksi Aman
                                </span>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-[#0B2534] hover:bg-[#264D5E] disabled:bg-[#88A084] text-white text-sm font-semibold py-3 px-4 transition-colors cursor-pointer disabled:cursor-not-allowed"
                            >
                                {processing ? 'Memproses...' : 'Masuk'}
                            </button>
                        </form>

                        <div className="mt-8 pt-5 border-t border-[#DCE6EC] flex items-center justify-between text-[11px] text-[#264D5E]">
                            <span>Sistem Inventaris Senjata</span>
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#7A9159]">
                                <span className="w-2 h-2 bg-[#7A9159] inline-block" />
                                Siap Operasional
                            </span>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
