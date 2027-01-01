import { ArrowRightBoldDuotone, EyeBoldDuotone, EyeClosedBoldDuotone } from '@icons-d2/react';
import { Button } from '@/Components/Button';
import { WeaponImage } from '@/Components/WeaponImage';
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

            <main className="login">
                <section className="login-art">
                    <div className="brand">
                        <img src="/images/logo.png" alt="" />
                        <span>Armory<b>Sync</b></span>
                    </div>
                    <div className="login-poster">
                        <div className="eyebrow">Sistem manajemen</div>
                        <h2>Inventaris<br />Senjata</h2>
                        <WeaponImage src="/images/weapons/HK416.png" alt="HK416" variant="hitam" />
                    </div>
                    <div className="art-caption">HK416</div>
                </section>
                <section className="login-panel">
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="eyebrow">ArmorySync</div>
                        <h1>Masuk</h1>
                        <p className="text-text-secondary mb-8">Gunakan akun admin untuk mengakses inventaris.</p>
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" autoComplete="email" required placeholder="Email admin"
                            value={data.email} onChange={e => setData('email', e.target.value)}
                            aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} />
                        {errors.email && <p id="email-error" role="alert">{errors.email}</p>}
                        <label htmlFor="password">Kata sandi</label>
                        <div className="relative">
                            <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
                                required placeholder="Kata sandi" value={data.password}
                                onChange={e => setData('password', e.target.value)}
                                aria-invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined} />
                            <button type="button" className="tool inline-flex absolute right-1 top-0 h-full"
                                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <EyeClosedBoldDuotone size={20} /> : <EyeBoldDuotone size={20} />}
                            </button>
                        </div>
                        {errors.password && <p id="password-error" role="alert">{errors.password}</p>}
                        <label className="flex items-center gap-2 min-h-11 mb-4 cursor-pointer">
                            <input type="checkbox" className="size-4 accent-navy" checked={data.remember}
                                onChange={e => setData('remember', e.target.checked)} />Ingat saya
                        </label>
                        <Button type="submit" className="w-full" disabled={processing}>
                            {processing ? 'Memeriksa akun…' : 'Masuk'}<ArrowRightBoldDuotone size={18} aria-hidden="true" />
                        </Button>
                    </form>
                </section>
            </main>
        </>
    );
}
