import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import api from '../../api';

export default function EditProfile() {
    const [form, setForm] = useState({
        name: '',
        email: '',
        role: '',
    });

    const [passwordForm, setPasswordForm] = useState({
        current: '',
        next: '',
        confirm: '',
    });

    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});
    const [saved, setSaved] = useState(false);
    const [passwordSaved, setPasswordSaved] = useState(false);

    useEffect(() => {
        const fetchCurrentProfile = async () => {
            try {
                const response = await api.get('/user');

                const backendRole = response.data.role || (response.data.roles && response.data.roles.length > 0
                    ? response.data.roles[0].name
                    : 'Viewer');

                setForm({
                    name: response.data.name || '',
                    email: response.data.email || '',
                    role: backendRole,
                });
            } catch (error) {
                console.error("Failed to load backend profile information:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCurrentProfile();
    }, []);

    const updateField = (key, value) => {
        setForm((f) => ({ ...f, [key]: value }));
        setSaved(false);
        setErrors((prev) => ({ ...prev, [key]: null }));
    };

    const updatePasswordField = (key, value) => {
        setPasswordForm((f) => ({ ...f, [key]: value }));
        setPasswordSaved(false);
        setErrors((prev) => ({ ...prev, [key]: null }));
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setSaved(false);

        const nextErrors = {};
        if (!form.name.trim()) nextErrors.name = 'Name is required';
        if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email';

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        try {
            await api.patch('/profile', {
                name: form.name,
                email: form.email
            });
            setSaved(true);
        } catch (error) {
            if (error.response && error.response.data && error.response.data.errors) {
                const serverErrors = {};
                Object.keys(error.response.data.errors).forEach((key) => {
                    serverErrors[key] = error.response.data.errors[key][0];
                });
                setErrors(serverErrors);
            } else {
                console.error("API Error saving profile info changes:", error);
            }
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPasswordSaved(false);

        const nextErrors = {};
        if (!passwordForm.current) nextErrors.current = 'Enter your current password';
        if (passwordForm.next.length < 6) nextErrors.next = 'Must be at least 6 characters';
        if (passwordForm.confirm !== passwordForm.next) nextErrors.confirm = 'Passwords do not match';

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        try {
            await api.put('/profile/password', {
                current_password: passwordForm.current,
                password: passwordForm.next,
                password_confirmation: passwordForm.confirm
            });

            setPasswordSaved(true);
            setPasswordForm({ current: '', next: '', confirm: '' }); 
        } catch (error) {
            if (error.response && error.response.data && error.response.data.errors) {
                const serverErrors = {};
                Object.keys(error.response.data.errors).forEach((key) => {
                    if (key === 'current_password') serverErrors.current = error.response.data.errors[key][0];
                    if (key === 'password') serverErrors.next = error.response.data.errors[key][0];
                });
                setErrors(serverErrors);
            } else if (error.response && error.response.status === 400) {
                setErrors({ current: error.response.data.message || 'Invalid credentials mapping provided.' });
            }
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500 gap-2">
                <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                <span className="text-sm font-medium">Loading profile context...</span>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto flex flex-col gap-6">

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

                <div className="flex items-center gap-5 border-b border-gray-100 px-8 pt-8 pb-6">
                    <div className="relative shrink-0">
                        <div className="w-20 h-20 rounded-full bg-slate-800 text-white text-xl font-bold flex items-center justify-center">
                            {form.name ? form.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() : '??'}
                        </div>
                    </div>
                    <div>
                        <p className="text-[11px] font-bold tracking-[0.15em] text-orange-500 uppercase mb-1">
                            Profile details
                        </p>
                        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                            {form.name || 'User Profile'}
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5 capitalize">{form.role || 'Viewer'}</p>
                    </div>
                </div>

                <form onSubmit={handleSaveProfile} noValidate className="px-8 py-7 space-y-5">

                    <div>
                        <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-2">
                            Full name
                        </label>
                        <input
                            id="name"
                            value={form.name}
                            onChange={(e) => updateField('name', e.target.value)}
                            className={`w-full px-3.5 py-3 text-base rounded-md border bg-slate-50/60 outline-none transition-colors
                                ${errors.name ? 'border-red-300 focus:border-red-400 focus:bg-white' : 'border-gray-200 focus:border-orange-400 focus:bg-white'}`}
                        />
                        {errors.name && <p className="text-sm text-red-500 font-medium mt-1.5">{errors.name}</p>}
                    </div>

                    <div>
                        <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-2">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            className={`w-full px-3.5 py-3 text-base rounded-md border bg-slate-50/60 outline-none transition-colors
                                ${errors.email ? 'border-red-300 focus:border-red-400 focus:bg-white' : 'border-gray-200 focus:border-orange-400 focus:bg-white'}`}
                        />
                        {errors.email && <p className="text-sm text-red-500 font-medium mt-1.5">{errors.email}</p>}
                    </div>

                    <div className="flex items-center gap-4 pt-2">
                        <button
                            type="submit"
                            className="px-6 py-3 rounded-md bg-orange-500 text-white text-base font-bold
                                hover:bg-orange-600 active:scale-[0.99] transition-all cursor-pointer"
                        >
                            Save changes
                        </button>
                        {saved && (
                            <span className="text-sm font-semibold text-emerald-600">Profile saved successfully.</span>
                        )}
                    </div>
                </form>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

                <div className="border-b border-gray-100 px-8 pt-8 pb-6">
                    <p className="text-[11px] font-bold tracking-[0.15em] text-orange-500 uppercase mb-2">
                        Security
                    </p>
                    <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                        Change password
                    </h2>
                    <p className="text-sm text-gray-500 mt-1.5">
                        Use a strong password you don't use elsewhere.
                    </p>
                </div>

                <form onSubmit={handleChangePassword} noValidate className="px-8 py-7 space-y-5">
                    <div>
                        <label htmlFor="current" className="block text-sm font-bold text-slate-700 mb-2">
                            Current password
                        </label>
                        <input
                            id="current"
                            type="password"
                            value={passwordForm.current}
                            onChange={(e) => updatePasswordField('current', e.target.value)}
                            className={`w-full px-3.5 py-3 text-base rounded-md border bg-slate-50/60 outline-none transition-colors
                                ${errors.current ? 'border-red-300 focus:border-red-400 focus:bg-white' : 'border-gray-200 focus:border-orange-400 focus:bg-white'}`}
                        />
                        {errors.current && <p className="text-sm text-red-500 font-medium mt-1.5">{errors.current}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label htmlFor="next" className="block text-sm font-bold text-slate-700 mb-2">
                                New password
                            </label>
                            <input
                                id="next"
                                type="password"
                                value={passwordForm.next}
                                onChange={(e) => updatePasswordField('next', e.target.value)}
                                className={`w-full px-3.5 py-3 text-base rounded-md border bg-slate-50/60 outline-none transition-colors
                                    ${errors.next ? 'border-red-300 focus:border-red-400 focus:bg-white' : 'border-gray-200 focus:border-orange-400 focus:bg-white'}`}
                            />
                            {errors.next && <p className="text-sm text-red-500 font-medium mt-1.5">{errors.next}</p>}
                        </div>

                        <div>
                            <label htmlFor="confirm" className="block text-sm font-bold text-slate-700 mb-2">
                                Confirm password
                            </label>
                            <input
                                id="confirm"
                                type="password"
                                value={passwordForm.confirm}
                                onChange={(e) => updatePasswordField('confirm', e.target.value)}
                                className={`w-full px-3.5 py-3 text-base rounded-md border bg-slate-50/60 outline-none transition-colors
                                    ${errors.confirm ? 'border-red-300 focus:border-red-400 focus:bg-white' : 'border-gray-200 focus:border-orange-400 focus:bg-white'}`}
                            />
                            {errors.confirm && <p className="text-sm text-red-500 font-medium mt-1.5">{errors.confirm}</p>}
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            type="submit"
                            className="px-6 py-3 rounded-md bg-slate-800 text-white text-base font-bold
                                hover:bg-slate-900 active:scale-[0.99] transition-all cursor-pointer"
                        >
                            Update password
                        </button>
                        {passwordSaved && (
                            <span className="text-sm font-semibold text-emerald-600">Password changed securely.</span>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}