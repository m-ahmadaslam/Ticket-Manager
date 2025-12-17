'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import API from '@/services/api';

export default function Navbar() {
    const router = useRouter();
    const [user, setUser] = useState<{ name: string; role: string; organizations?: any[] } | null>(null);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const notificationRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                setUser(JSON.parse(userStr));
            } catch (e) {
                console.error('Failed to parse user data', e);
            }
        }
    }, []);

    // Fetch notifications
    useEffect(() => {
        if (!user) return;

        const fetchNotifications = async () => {
            try {
                // console.log('Polling notifications for user:', user.name);
                const { data } = await API.get('/notifications');
                // console.log('Notifications received:', data);
                setNotifications(data);
            } catch (error) {
                console.error('Failed to fetch notifications', error);
            }
        };

        fetchNotifications();
        // Poll for notifications every 30 seconds
        const interval = setInterval(fetchNotifications, 5000); // Increased polling to 5s for debugging
        return () => clearInterval(interval);
    }, [user]);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setShowNotifications(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    const markAsRead = async (id: number) => {
        try {
            await API.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n =>
                n.id === id ? { ...n, isRead: true } : n
            ));
        } catch (error) {
            console.error(error);
        }
    };

    if (!user) return null;

    // Get organization name if exists
    const orgName = user.organizations && user.organizations.length > 0
        ? user.organizations[0].name
        : null;

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <nav className="bg-white shadow-sm border-b border-gray-200 px-8 py-4 sticky top-0 z-50">
            <div className="max-w-6xl mx-auto flex justify-between items-center">
                <div className="flex items-center gap-4">
                    {/* User Avatar */}
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                        {user.name.charAt(0).toUpperCase()}
                    </div>

                    {/* User Info */}
                    <div>
                        <h2 className="font-semibold text-gray-800">{user.name}</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 uppercase tracking-wider font-medium bg-gray-100 px-2 py-0.5 rounded">
                                {user.role}
                            </span>
                            {orgName && (
                                <span className="text-xs text-gray-400">
                                    • {orgName}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    {/* Notification Bell */}
                    <div className="relative" ref={notificationRef}>
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="text-gray-500 hover:text-gray-700 relative p-1"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                            {unreadCount > 0 && (
                                <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
                            )}
                        </button>

                        {/* Notification Dropdown */}
                        {showNotifications && (
                            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-100 py-2 overflow-hidden">
                                <div className="px-4 py-2 border-b border-gray-100 flex justify-between items-center">
                                    <h3 className="font-semibold text-gray-800">Notifications</h3>
                                    {unreadCount > 0 && <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{unreadCount} new</span>}
                                </div>
                                <div className="max-h-96 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <p className="px-4 py-3 text-sm text-gray-500 text-center">No notifications</p>
                                    ) : (
                                        notifications.map(notification => (
                                            <div
                                                key={notification.id}
                                                onClick={() => markAsRead(notification.id)}
                                                className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer ${!notification.isRead ? 'bg-blue-50/50' : ''}`}
                                            >
                                                <p className="text-sm text-gray-800">{notification.message}</p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    {new Date(notification.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Logout Button */}
                    <button
                        onClick={handleLogout}
                        className="text-sm text-gray-600 hover:text-red-600 font-medium transition-colors"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}
