'use client'

import { useEffect, useState } from "react";
import { useRouter } from 'next/navigation'
import API from '@/services/api'
import Button from '@/components/ui/Button'
import CreateTicketDrawer from '@/components/CreateTicketDrawer';
import InviteUserDrawer from '@/components/InviteUserDrawer';
import Navbar from '@/components/Navbar';

interface Ticket {
    id: number;
    title: string;
    description: string;
    status: 'open' | 'closed' | 'in-progress';
    priority: 'low' | 'medium' | 'high';
    deadline: string;
}

export default function Dashboard() {
    const router = useRouter()
    const [tickets, setTickets] = useState<Ticket[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [userRole, setUserRole] = useState<string>('coworker')

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isInviteDrawerOpen, setIsInviteDrawerOpen] = useState(false);

    const fetchTickets = async () => {
        try {
            const response = await API.get('/tickets')
            setTickets(response.data)
        } catch (err: any) {
            if (err.response?.status === 401) {
                // Token expired or invalid
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                router.push('/login');
            } else {
                console.error(err);
                setError('Failed to load tickets');
            }
        }
    };

    useEffect(() => {
        const initDashboard = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    router.push('/login');
                    return;
                }

                // Get user role from localStorage
                const userStr = localStorage.getItem('user');
                if (userStr) {
                    const user = JSON.parse(userStr);
                    setUserRole(user.role);
                }

                await fetchTickets();
            } finally {
                setLoading(false);
            }
        };
        initDashboard();
    }, [router]);

    const handleTicketCreated = () => {
        fetchTickets();
    };

    const handleUserInvited = () => {
        // Show success message or refresh data if needed
        alert('Invitation sent successfully!');
    };

    const handleTicketClick = (ticketId: number) => {
        // Navigate to ticket detail page
        router.push(`/tickets/${ticketId}`);
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="p-8">
                <div className="max-w-6xl mx-auto flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                        <p className="text-gray-500">Manage your tasks and team</p>
                    </div>

                    {/* Action buttons - only show for admin */}
                    <div className="flex gap-3">
                        {userRole === 'admin' && (
                            <>
                                <div className="w-40">
                                    <Button onClick={() => setIsInviteDrawerOpen(true)} variant="secondary">
                                        Invite User
                                    </Button>
                                </div>
                                <div className="w-40">
                                    <Button onClick={() => setIsDrawerOpen(true)}>
                                        + New Ticket
                                    </Button>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="max-w-6xl mx-auto mb-6 bg-red-100 text-red-700 p-4 rounded">
                        {error}
                    </div>
                )}

                {/* Tickets Grid */}
                <div className="max-w-6xl mx-auto grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {tickets.length === 0 ? (
                        <p className="text-gray-500 col-span-3 text-center py-10">
                            No tickets found.
                        </p>
                    ) : (
                        tickets.map((ticket) => (
                            <div
                                key={ticket.id}
                                onClick={() => handleTicketClick(ticket.id)}
                                className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition cursor-pointer"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold
                                        ${ticket.status === 'open' ? 'bg-green-100 text-green-800' :
                                            ticket.status === 'closed' ? 'bg-gray-100 text-gray-800' :
                                                'bg-blue-100 text-blue-800'}`}>
                                        {ticket.status.toUpperCase()}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                        {new Date(ticket.deadline).toLocaleDateString()}
                                    </span>
                                </div>
                                <h3 className="font-bold text-lg text-gray-800 mb-2">{ticket.title}</h3>
                                <p className="text-sm text-gray-500 mb-4">Priority: {ticket.priority}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Drawers */}
            <CreateTicketDrawer
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                onTicketCreated={handleTicketCreated}
            />

            <InviteUserDrawer
                isOpen={isInviteDrawerOpen}
                onClose={() => setIsInviteDrawerOpen(false)}
                onUserInvited={handleUserInvited}
            />
        </div>
    );
}
