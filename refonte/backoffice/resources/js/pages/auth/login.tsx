import { Head, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import BrandLogo from '@/components/brand-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const labelClass = 'text-xs font-bold tracking-wider text-muted-foreground uppercase';
const inputClass = 'h-10 rounded-[6px] bg-card px-3 text-sm';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });
    const [showPassword, setShowPassword] = useState(false);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="grid min-h-screen bg-background lg:grid-cols-[55fr_45fr]">
            <Head title="Connexion" />
            <div className="login-mesh hidden lg:block" aria-hidden="true" />

            <main className="flex items-center justify-center px-6 py-12">
                <div className="w-full max-w-xs">
                    <div className="mb-8 flex justify-center">
                        <BrandLogo className="h-11" />
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className={labelClass}>Email</Label>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="username"
                                value={data.email}
                                autoFocus
                                aria-invalid={!!errors.email}
                                className={inputClass}
                                onChange={(e) => setData('email', e.target.value)}
                            />
                            {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="password" className={labelClass}>Mot de passe</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    value={data.password}
                                    aria-invalid={!!errors.password}
                                    className={`${inputClass} pr-10`}
                                    onChange={(e) => setData('password', e.target.value)}
                                />
                                <button
                                    type="button"
                                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                                    aria-pressed={showPassword}
                                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-[6px] text-muted-foreground outline-none hover:text-secondary-foreground focus-visible:ring-2 focus-visible:ring-ring"
                                    onClick={() => setShowPassword((shown) => !shown)}
                                >
                                    {showPassword ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                                </button>
                            </div>
                            {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                        </div>

                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="size-3.5 rounded border-input accent-primary"
                            />
                            Rester connecté
                        </label>

                        <Button type="submit" className="h-10 w-full rounded-[6px] text-sm font-bold" disabled={processing}>
                            {processing ? 'Connexion…' : 'Se connecter'}
                        </Button>
                    </form>
                </div>
            </main>
        </div>
    );
}
