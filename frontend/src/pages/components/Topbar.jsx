import { useState, useEffect, useRef } from 'react';
import { Menu, ChevronDown, LogOut } from 'lucide-react'; 
import api from '../../api'; 
import { NavLink } from 'react-router-dom';

export default function Topbar({ onOpenMobile }) {
    const [profileOpen, setProfileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const profileRef = useRef(null);

    const [userData, setUserData] = useState({
        name: 'Loading User...',
        email: '',
        role: ''
    });

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const response = await api.get('/user');
                
                const assignedRole = response.data.roles && response.data.roles.length > 0 
                    ? response.data.roles[0].name 
                    : response.data.role || 'User'; 

                setUserData({
                    name: response.data.name || 'System User',
                    email: response.data.email || '',
                    role: assignedRole
                });
            } catch (error) {
                console.error("Failed to extract active profile fields:", error);
                setUserData({
                    name: 'Guest User',
                    email: '',
                    role: 'Viewer'
                });
            }
        };

        fetchUserData();
    }, []);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 4);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        function handleClick(e) {
            if (profileRef.current && !profileRef.current.contains(e.target)) {
                setProfileOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleSignOut = async () => {
        try {
            await api.post('/logout');
        } catch (error) {
            console.error("Backend token revocation skipped or failed:", error);
        } finally {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
    };

    const getInitials = (fullName) => {
        if (!fullName || fullName === 'Loading User...') return 'U';
        return fullName
            .split(' ')
            .filter(Boolean)
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    return (
        <header
            className={`
                sticky top-0 z-20 bg-white
                flex items-center justify-between
                h-16 px-4 py-3 md:px-6
                border-b border-gray-100
                transition-shadow duration-200
                ${scrolled ? 'shadow-sm' : ''}
            `}
        >
            <div className="flex items-center gap-3 flex-1">
                <button
                    onClick={onOpenMobile}
                    className="md:hidden p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-50 active:scale-95 transition-transform"
                >
                    <Menu size={20} />
                </button>
            </div>

            <div className="flex items-center gap-2 md:gap-4">
                <div className="w-px h-6 bg-gray-100 hidden sm:block" />

                <div className="relative" ref={profileRef}>
                    <button
                        onClick={() => setProfileOpen((o) => !o)}
                        className="cursor-pointer flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <div className="w-8 h-8 rounded-full bg-slate-800 text-white text-xs font-bold flex items-center justify-center">
                            {getInitials(userData.name)}
                        </div>
                        <div className="hidden md:block text-left leading-tight">
                            <p className="text-sm font-semibold text-slate-700">{userData.name}</p>
                            <p className="text-[11px] text-gray-400 capitalize">{userData.role}</p>
                        </div>
                        <ChevronDown
                            size={14}
                            className={`text-gray-400 hidden md:block transition-transform duration-200 ${
                                profileOpen ? 'rotate-180' : ''
                            }`}
                        />
                    </button>

                    <div
                        className={`
                            absolute right-0 mt-2 w-48 bg-white rounded-xl border border-gray-100 shadow-lg
                            origin-top-right transition-all duration-150
                            ${profileOpen
                                ? 'opacity-100 scale-100 pointer-events-auto'
                                : 'opacity-0 scale-95 pointer-events-none'}
                        `}
                    >
                        <div className="px-4 py-3 border-b border-gray-50">
                            <p className="text-sm font-semibold text-slate-700">{userData.name}</p>
                            {userData.email && <p className="text-xs text-gray-400 truncate">{userData.email}</p>}
                        </div>
                        <div className="py-1">
                            <NavLink to="/edit-profile" onClick={() => setProfileOpen(false)} className="cursor-pointer w-full text-left px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
                                My Profile
                            </NavLink>
                        </div>
                        <div className="py-1 border-t border-gray-50">
                            <button 
                                onClick={handleSignOut}
                                className="cursor-pointer w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 font-medium transition-colors"
                            >
                                <LogOut size={14} />
                                <span>Sign out</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}