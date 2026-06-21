import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import api from '../../api';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const initialForgotState = {
    isOpen: false,
    email: '',
    loading: false,
    message: null,
    error: null,
};

function fieldClasses(hasError) {
    return `w-full px-3.5 py-3 text-base rounded-md border bg-slate-50/60 outline-none transition-colors ${hasError
            ? 'border-red-300 focus:border-red-400 focus:bg-white'
            : 'border-gray-200 focus:border-orange-400 focus:bg-white'
        }`;
}

export default function Login({ onLoginSuccess }) {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [remember, setRemember] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const [forgotModal, setForgotModal] = useState(initialForgotState);

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setCredentials((prev) => ({ ...prev, [id]: value }));

        if (errors[id]) setErrors((prev) => ({ ...prev, [id]: null }));
    };

    const validateForm = () => {
        const validationErrors = {};

        if (!credentials.email.trim()) {
            validationErrors.email = 'Email address is required';
        } else if (!EMAIL_REGEX.test(credentials.email)) {
            validationErrors.email = 'Please enter a valid email address';
        }

        if (!credentials.password) {
            validationErrors.password = 'Password is required';
        } else if (credentials.password.length < 6) {
            validationErrors.password = 'Password must be at least 6 characters';
        }

        return validationErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        setErrors({});

        try {
            const { data } = await api.post('/login', { ...credentials, remember });

            if (data.token) {
                localStorage.setItem('token', data.token);
                const userData = data.user || { name: 'User', email: credentials.email };
                localStorage.setItem('user', JSON.stringify(userData));

                if (onLoginSuccess) onLoginSuccess(userData);
            }
        } catch (err) {
            const status = err.response?.status;
            const backendMessage = err.response?.data?.message;

            if (status === 401 || status === 422) {
                setErrors({ server: backendMessage || 'Invalid email or password.' });
            } else {
                setErrors({ server: 'Unable to connect to the service. Please try again later.' });
            }
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPasswordSubmit = async (e) => {
        e.preventDefault();

        if (!forgotModal.email.trim() || !EMAIL_REGEX.test(forgotModal.email)) {
            setForgotModal((prev) => ({ ...prev, error: 'Please enter a valid email address.' }));
            return;
        }

        setForgotModal((prev) => ({ ...prev, loading: true, error: null, message: null }));

        try {
            const { data } = await api.post('/forgot-password', { email: forgotModal.email });
            setForgotModal((prev) => ({
                ...prev,
                message: data.status || 'A password reset link has been sent to your email address.',
                email: '',
            }));
        } catch (err) {
            setForgotModal((prev) => ({
                ...prev,
                error: err.response?.data?.message || 'Failed to send reset email. Please try again.',
            }));
        } finally {
            setForgotModal((prev) => ({ ...prev, loading: false }));
        }
    };

    const closeForgotModal = () => setForgotModal(initialForgotState);

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                    <div className="border-b border-gray-100 px-8 pt-8 pb-6">
                        <h1 className="text-2xl text-center font-extrabold text-slate-900 tracking-tight">Sign in to continue</h1>
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="px-8 py-7 space-y-5">
                        {errors.server && (
                            <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-md text-xs font-semibold text-center" role="alert">
                                {errors.server}
                            </div>
                        )}

                        <div>
                            <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-2">Email address</label>
                            <input
                                id="email"
                                type="email"
                                value={credentials.email}
                                onChange={handleInputChange}
                                placeholder="name@company.com"
                                aria-invalid={!!errors.email}
                                aria-describedby={errors.email ? "email-error" : undefined}
                                className={fieldClasses(!!errors.email)}
                            />
                            {errors.email && (
                                <p id="email-error" className="text-sm text-red-500 font-medium mt-1.5">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label htmlFor="password" className="block text-sm font-bold text-slate-700">Password</label>
                                <button
                                    type="button"
                                    onClick={() => setForgotModal((prev) => ({ ...prev, isOpen: true }))}
                                    className="text-sm font-semibold text-orange-500 hover:text-orange-600 transition-colors"
                                >
                                    Forgot password?
                                </button>
                            </div>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={credentials.password}
                                    onChange={handleInputChange}
                                    placeholder="••••••••"
                                    aria-invalid={!!errors.password}
                                    aria-describedby={errors.password ? "password-error" : undefined}
                                    className={`${fieldClasses(!!errors.password)} pr-11`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((s) => !s)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-slate-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.password && (
                                <p id="password-error" className="text-sm text-red-500 font-medium mt-1.5">{errors.password}</p>
                            )}
                        </div>

                        <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
                            <input
                                type="checkbox"
                                checked={remember}
                                onChange={(e) => setRemember(e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                            />
                            <span className="text-sm font-medium text-gray-600">Keep me signed in on this device</span>
                        </label>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-md bg-orange-500 text-white text-base font-bold hover:bg-orange-600 active:scale-[0.99] transition-all disabled:opacity-60 disabled:pointer-events-none"
                        >
                            {loading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <div className="border-t border-gray-100 px-8 py-4">
                        <p className="text-sm text-center text-gray-500">Access is logged. Contact your administrator.</p>
                    </div>
                </div>
            </div>

            {forgotModal.isOpen && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4 backdrop-blur-sm">
                    <div className="bg-white rounded-lg max-w-sm w-full border border-gray-100 shadow-xl p-6 relative">
                        <button
                            type="button"
                            onClick={closeForgotModal}
                            aria-label="Close modal"
                            className="absolute top-4 right-4 text-gray-400 hover:text-slate-600 transition-colors"
                        >
                            <X size={18} />
                        </button>

                        <h3 className="text-lg font-extrabold text-slate-900 mb-2">Reset password</h3>
                        <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                            Enter your verified registration email and we will issue a link to safely reset your security credentials.
                        </p>

                        <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                            {forgotModal.error && (
                                <div className="p-2.5 bg-red-50 text-red-600 border border-red-100 rounded text-xs font-semibold text-center" role="alert">
                                    {forgotModal.error}
                                </div>
                            )}
                            {forgotModal.message && (
                                <div className="p-2.5 bg-green-50 text-green-700 border border-green-100 rounded text-xs font-semibold text-center" role="status">
                                    {forgotModal.message}
                                </div>
                            )}

                            <div>
                                <input
                                    type="email"
                                    required
                                    value={forgotModal.email}
                                    onChange={(e) => setForgotModal((prev) => ({ ...prev, email: e.target.value }))}
                                    placeholder="name@company.com"
                                    className="w-full px-3.5 py-2.5 text-sm rounded-md border border-gray-200 bg-slate-50 outline-none focus:border-orange-400 focus:bg-white transition-colors"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={forgotModal.loading}
                                className="w-full py-2.5 rounded-md bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-colors disabled:opacity-60 disabled:pointer-events-none"
                            >
                                {forgotModal.loading ? 'Processing Request...' : 'Send Reset Link'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}