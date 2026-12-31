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
            <Head title="Masuk" />

            {/* Outer Atmospheric Backdrop */}
            <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-4 sm:p-8 bg-[#0A1922]">
                {/* Soft Blurred Hero Mirror Behind Card */}
                <div
                    className="absolute inset-0 scale-110 pointer-events-none opacity-45"
                    style={{
                        backgroundImage: "url('/images/login-hero.jpg')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        filter: 'blur(38px) saturate(0.75)',
                    }}
                />
                {/* Subtle Tactical Dot-Grid Texture */}
                <div
                    className="absolute inset-0 pointer-events-none opacity-25"
                    style={{
                        backgroundImage: 'radial-gradient(#9BBBD4 1px, transparent 1px)',
                        backgroundSize: '22px 22px',
                    }}
                />
                {/* Moody Dark Tint */}
                <div className="absolute inset-0 pointer-events-none bg-[#06131B]/55" />

                {/* Main Login Card with Hero Artwork */}
                <div
                    className="relative z-10 w-full max-w-[1120px] min-h-[600px] sm:min-h-[640px] rounded-[22px] overflow-hidden border border-[#9BBBD4]/20 shadow-[0_32px_80px_rgba(0,0,0,0.65)] flex items-center"
                    style={{
                        backgroundColor: '#050E14',
                        backgroundImage: "url('/images/login-hero.jpg')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'right center',
                        backgroundRepeat: 'no-repeat',
                    }}
                >
                    {/* Subtle Left Darkening Overlay for Crisp Form Contrast */}
                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background:
                                'linear-gradient(90deg, rgba(6,19,27,0.92) 0%, rgba(11,37,52,0.72) 38%, rgba(5,14,20,0.08) 68%, rgba(5,14,20,0) 100%)',
                        }}
                    />

                    {/* Left Side: Clean Minimal Login Form */}
                    <div className="relative z-10 w-full max-w-[440px] px-8 sm:px-14 py-16">
                        <div className="mb-9">
                            <h1 className="text-[38px] font-bold tracking-[-0.03em] text-white leading-tight">
                                Masuk
                            </h1>
                            <p className="mt-2 text-[14.5px] font-normal text-[#9BBBD4]/90 leading-relaxed">
                                Silakan lanjutkan untuk mengakses panel admin.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-[13px] font-semibold text-[#DCE6EC] mb-2 tracking-[-0.01em]"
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
                                    placeholder="Masukkan email admin"
                                    className={`w-full h-12 px-5 rounded-full text-[14px] font-medium text-white placeholder-[#9BBBD4]/50 bg-[#0B2534]/50 border backdrop-blur-md outline-none transition-colors ${
                                        errors.email
                                            ? 'border-red-400/80 focus:border-red-300'
                                            : 'border-[#9BBBD4]/30 focus:border-[#DCE6EC]/80'
                                    }`}
                                />
                                {errors.email && (
                                    <p className="mt-1.5 pl-4 text-xs font-medium text-red-300">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label
                                        htmlFor="password"
                                        className="block text-[13px] font-semibold text-[#DCE6EC] tracking-[-0.01em]"
                                    >
                                        Password
                                    </label>
                                    <label className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#9BBBD4]/85 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={data.remember}
                                            onChange={(e) => setData('remember', e.target.checked)}
                                            className="w-3.5 h-3.5 accent-[#7A9159]"
                                        />
                                        <span>Ingat saya</span>
                                    </label>
                                </div>

                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        autoComplete="current-password"
                                        placeholder="Masukkan password"
                                        className={`w-full h-12 pl-5 pr-12 rounded-full text-[14px] font-medium text-white placeholder-[#9BBBD4]/50 bg-[#0B2534]/50 border backdrop-blur-md outline-none transition-colors ${
                                            errors.password
                                                ? 'border-red-400/80 focus:border-red-300'
                                                : 'border-[#9BBBD4]/30 focus:border-[#DCE6EC]/80'
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9BBBD4]/75 hover:text-white transition-colors cursor-pointer"
                                    >
                                        {showPassword ? (
                                            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                                <line x1="1" y1="1" x2="23" y2="23" />
                                            </svg>
                                        ) : (
                                            <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-1.5 pl-4 text-xs font-medium text-red-300">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <div className="pt-3">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full h-12 rounded-full bg-[#DCE6EC] hover:bg-white disabled:bg-[#88A084] text-[#0B2534] text-[14px] font-bold tracking-[-0.01em] transition-colors cursor-pointer disabled:cursor-not-allowed"
                                >
                                    {processing ? 'Memproses...' : 'Masuk'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}
