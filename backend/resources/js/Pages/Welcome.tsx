import { Head } from '@inertiajs/react';

export default function Welcome() {
    return (
        <>
            <Head title="Setup Berhasil" />
            <div className="min-h-screen flex items-center justify-center bg-[#DCE6EC] text-[#0B2534] p-6">
                <div className="bg-white border border-[#9BBBD4] p-8 max-w-md w-full">
                    <h1 className="text-xl font-bold tracking-tight">
                        Sistem Inventaris Senjata
                    </h1>
                    <p className="mt-2 text-sm text-[#264D5E]">
                        Laravel + Inertia + React + TypeScript siap digunakan.
                    </p>
                </div>
            </div>
        </>
    );
}
