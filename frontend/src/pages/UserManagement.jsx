import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Shield, Loader2, X } from 'lucide-react';
import api from '../api'; 

const extractRole = (user) => {
    if (!user) return null;
    if (user.role) return user.role;
    if (Array.isArray(user.roles) && user.roles.length > 0) return user.roles[0].name;
    return null;
};

const normalizeRole = (roleString) => {
    if (!roleString) return 'Viewer';

    const cleanStr = roleString.toString().toLowerCase().replace('-', ' ').trim();

    if (cleanStr === 'super admin' || cleanStr === 'superadmin') return 'Super Admin';
    if (cleanStr === 'admin') return 'Admin';
    if (cleanStr === 'manager') return 'Manager';

    return 'Viewer'; 
};

export default function UserManagement() {
    const [currentUser, setCurrentUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const availableRoles = ['Super Admin', 'Admin', 'Manager', 'Viewer'];

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [errors, setErrors] = useState({});
    const [form, setForm] = useState({ name: '', email: '', role: 'Viewer', password: '' });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [userRes, usersRes] = await Promise.all([
                    api.get('/user'),
                    api.get('/users')
                ]);

                const rawCurrentUser = userRes.data;
                setCurrentUser({
                    ...rawCurrentUser,
                    role: normalizeRole(extractRole(rawCurrentUser))
                });

                const normalizedUsers = (usersRes.data || []).map(u => ({
                    ...u,
                    role: normalizeRole(extractRole(u)) 
                }));

                setUsers(normalizedUsers);

            } catch (err) {
                console.error("Failed to load user management records:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const userRole = normalizeRole(currentUser?.role);
    const isSuperAdmin = userRole === 'Super Admin';
    const isAdmin = userRole === 'Admin';
    const canWrite = isSuperAdmin || isAdmin;

    const canManageTarget = (targetUser) => {
        if (isSuperAdmin) return true;
        if (isAdmin && normalizeRole(targetUser.role) !== 'Super Admin') return true;
        return false;
    };

    const openModal = (user = null) => {
        setErrors({});
        if (user) {
            setEditingUser(user);
            setForm({ name: user.name, email: user.email, role: normalizeRole(user.role), password: '' });
        } else {
            setEditingUser(null);
            setForm({ name: '', email: '', role: 'Viewer', password: '' });
        }
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        const nextErrors = {};
        if (!form.name.trim()) nextErrors.name = 'Name field is required';
        if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email address';
        if (!editingUser && (!form.password || form.password.length < 6)) {
            nextErrors.password = 'Password must be at least 6 characters';
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        try {
            if (editingUser) {
                const res = await api.put(`/users/${editingUser.id}`, form);

                const backendUser = res.data.user || res.data;
                const updatedUser = {
                    ...backendUser,
                    role: normalizeRole(extractRole(backendUser))
                };

                setUsers(users.map(u => u.id === editingUser.id ? updatedUser : u));
            } else {
                const res = await api.post('/users', form);

                const backendUser = res.data.user || res.data;
                const newUser = {
                    ...backendUser,
                    role: normalizeRole(extractRole(backendUser))
                };

                setUsers([newUser, ...users]);
            }
            setIsModalOpen(false);
        } catch (err) {
            if (err.response?.data?.errors) {
                const serverErrors = {};
                Object.keys(err.response.data.errors).forEach(key => {
                    serverErrors[key] = err.response.data.errors[key][0];
                });
                setErrors(serverErrors);
            }
        }
    };

    const handleDeleteUser = async (id, targetUser) => {
        if (!window.confirm(`Are you sure you want to permanently delete ${targetUser.name}?`)) return;

        try {
            await api.delete(`/users/${id}`);
            setUsers(users.filter(u => u.id !== id));
        } catch (err) {
            console.error("Failed to delete user profile record:", err);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500 gap-2">
                <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                <span className="text-sm font-medium">Loading user index...</span>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-6 px-4 py-6">
            <div className="block md:flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">System Users</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage system accounts, access levels, and role configurations.</p>
                </div>
                {canWrite && (
                    <button
                        onClick={() => openModal()}
                        className="flex items-center my-4 gap-2 px-4 py-2.5 rounded-lg bg-orange-500 text-white font-bold text-sm hover:bg-orange-600 shadow-sm transition-all"
                    >
                        <Plus size={16} /> Add New User
                    </button>
                )}
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-gray-100 text-xs font-bold text-slate-600 uppercase tracking-wider">
                                <th className="px-6 py-4">User Details</th>
                                <th className="px-6 py-4">Email Address</th>
                                <th className="px-6 py-4">Assigned Role</th>
                                {canWrite && <th className="px-6 py-4 text-right">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm text-slate-700">
                            {users.map((user) => {
                                const manageable = canManageTarget(user);
                                return (
                                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-semibold text-slate-900">{user.name}</td>
                                        <td className="px-6 py-4 text-gray-600">{user.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                                                ${user.role === 'Super Admin' ? 'bg-purple-50 text-purple-700 border border-purple-100' : ''}
                                                ${user.role === 'Admin' ? 'bg-blue-50 text-blue-700 border border-blue-100' : ''}
                                                ${user.role === 'Manager' ? 'bg-amber-50 text-amber-700 border border-amber-100' : ''}
                                                ${user.role === 'Viewer' ? 'bg-slate-100 text-slate-600' : ''}
                                            `}>
                                                <Shield size={12} /> {user.role}
                                            </span>
                                        </td>
                                        {canWrite && (
                                            <td className="px-6 py-4 text-right">
                                                {manageable ? (
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => openModal(user)}
                                                            className="p-1.5 rounded-md text-gray-500 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                                                            title="Edit Account Data"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteUser(user.id, user)}
                                                            className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                            title="Delete User"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs font-medium text-gray-400 italic">Locked</span>
                                                )}
                                            </td>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md border border-gray-100 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-slate-50">
                            <h3 className="font-extrabold text-slate-900 tracking-tight text-lg">
                                {editingUser ? 'Modify User Settings' : 'Create New User'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleFormSubmit} noValidate className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Full Name</label>
                                <input
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none focus:border-orange-400 text-sm"
                                />
                                {errors.name && <p className="text-xs font-semibold text-red-500 mt-1">{errors.name}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Email Address</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none focus:border-orange-400 text-sm"
                                />
                                {errors.email && <p className="text-xs font-semibold text-red-500 mt-1">{errors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Account System Role</label>
                                <select
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white outline-none focus:border-orange-400 text-sm font-medium"
                                    disabled={editingUser && editingUser.id === currentUser?.id}
                                >
                                    {availableRoles.map(r => (
                                        <option key={r} value={r} disabled={r === 'Super Admin' && !isSuperAdmin}>{r}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                                    {editingUser ? 'Account Password (Leave blank to keep current)' : 'Security Account Password'}
                                </label>
                                <input
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    className="w-full px-3.5 py-2.5 rounded-lg border border-gray-200 outline-none focus:border-orange-400 text-sm"
                                />
                                {errors.password && <p className="text-xs font-semibold text-red-500 mt-1">{errors.password}</p>}
                            </div>
                            <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100 mt-5">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-all shadow-sm"
                                >
                                    {editingUser ? 'Save Updates' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}