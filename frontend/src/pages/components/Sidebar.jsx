import { useState, useEffect } from 'react'; 
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    ChevronLeft,
    Cog,
} from 'lucide-react';
import api from '../../api';

const check_Admin = (role) => {
    if (!role) return false;
    const clean = role.toString().toLowerCase().trim();
    return clean === 'admin' || clean === 'super admin' || clean === 'superadmin';
};

export default function Sidebar({ mobileOpen, onCloseMobile }) {

    const [user, setUser] = useState(null);
    const [active, setActive] = useState('Dashboard');
    const [collapsed, setCollapsed] = useState(false);

    useEffect(() => {
        const fetchUserRole = async () => {
            try {
                const response = await api.get('/user');
                setUser(response.data); 
            } catch (err) {
                console.error("Sidebar failed to fetch authenticated user role:", err);
            }
        };

        fetchUserRole();
    }, []);

    const is_Admin = check_Admin(user?.role);

    return (
        <>
            {mobileOpen && (
                <div onClick={onCloseMobile} className="fixed inset-0 bg-black/30 z-30 md:hidden" />
            )}

            <aside
                className={`
                    fixed md:sticky top-0 left-0 h-screen z-40 bg-white border-r border-gray-100 flex flex-col transition-all duration-300 ease-in-out
                    ${collapsed ? 'w-17' : 'w-64'}
                    ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                `}
            >
                <div className="h-16 flex items-center px-5 border-b border-gray-100 shrink-0">
                    {!collapsed && (
                        <div className="flex flex-col ml-2.5">
                            <span className="font-bold text-slate-800 text-[15px] whitespace-nowrap">
                                LESCO Dashboard
                            </span>
                            {user && (
                                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider leading-none mt-0.5">
                                    {user.role}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    
                    <NavLink
                        to="/"
                        onClick={() => setActive('Dashboard')}
                        className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                            active === 'Dashboard' ? 'bg-orange-50 text-orange-700' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                        <LayoutDashboard size={18} />
                        {!collapsed && <span>Dashboard</span>}
                    </NavLink>

                    {is_Admin && (
                        <NavLink
                            to="/users"
                            onClick={() => setActive('Manage Users')}
                            className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                                active === 'Manage Users' ? 'bg-orange-50 text-orange-700' : 'text-gray-500 hover:bg-gray-50'
                            }`}
                        >
                            <Users size={18} />
                            {!collapsed && <span>Manage Users</span>}
                        </NavLink>
                    )}

                    <NavLink
                        to="/edit-profile"
                        onClick={() => setActive('Profile Settings')}
                        className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                            active === 'Profile Settings' ? 'bg-orange-50 text-orange-700' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                        <Cog size={18} />
                        {!collapsed && <span>Profile Settings</span>}
                    </NavLink>

                </nav>

                <button
                    onClick={() => setCollapsed((c) => !c)}
                    className="w-11 hidden md:flex items-center justify-center gap-2 mx-3 mb-4 py-3 rounded-lg text-white bg-orange-500 self-end cursor-pointer hover:bg-black transition-colors"
                >
                    <ChevronLeft size={20} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
                </button>
            </aside>
        </>
    );
}