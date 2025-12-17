'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import API from '@/services/api';
import Navbar from '@/components/Navbar';
import TicketHeader from '@/components/TicketHeader';
import TicketView from '@/components/TicketView';
import TicketEditForm from '@/components/TicketEditForm';
import CommentSection from '@/components/CommentSection';

interface Ticket {
    id: number;
    title: string;
    description: string;
    status: 'open' | 'closed' | 'in-progress';
    priority: 'low' | 'medium' | 'high';
    deadline: string;
    createdAt?: string;
    assignedUsers?: { id: number; name: string; email: string }[];
}

export default function TicketDetail() {
    const router = useRouter();
    const params = useParams();
    const ticketId = params.id as string;

    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userRole, setUserRole] = useState('coworker');
    const [currentUserId, setCurrentUserId] = useState(0);
    const [isEditing, setIsEditing] = useState(false);

    // Fetch ticket data
    const fetchTicket = async () => {
        try {
            const response = await API.get(`/tickets/${ticketId}`);
            setTicket(response.data);
        } catch (err) {
            setError('Failed to load ticket');
        }
    };

    // Fetch comments
    const fetchComments = async () => {
        try {
            const response = await API.get(`/tickets/${ticketId}/comments`);
            setComments(response.data);
        } catch (err) {
            console.error('Failed to load comments');
        }
    };

    // Initialize page
    useEffect(() => {
        const initPage = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/login');
                return;
            }

            const userStr = localStorage.getItem('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                setUserRole(user.role);
                setCurrentUserId(user.id);
            }

            await fetchTicket();
            await fetchComments();
            setLoading(false);
        };

        initPage();
    }, [ticketId, router]);

    // Update ticket
    const handleUpdate = async (updatedTicket: Ticket) => {
        try {
            await API.put(`/tickets/${ticketId}`, updatedTicket);
            setIsEditing(false);
            await fetchTicket();
            alert('Ticket updated successfully');
        } catch (err) {
            alert('Failed to update ticket');
        }
    };

    // Delete ticket
    const handleDelete = async () => {
        if (!confirm('Delete this ticket?')) return;

        try {
            await API.delete(`/tickets/${ticketId}`);
            router.push('/dashboard');
        } catch (err) {
            alert('Failed to delete ticket');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex items-center justify-center h-96">Loading...</div>
            </div>
        );
    }

    if (error || !ticket) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="max-w-4xl mx-auto p-8">
                    <div className="bg-red-100 text-red-700 p-4 rounded mb-4">{error || 'Ticket not found'}</div>
                    <button onClick={() => router.push('/dashboard')} className="text-blue-600">← Back</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <div className="max-w-4xl mx-auto p-8">
                {/* Back Button */}
                <button
                    onClick={() => router.push('/dashboard')}
                    className="text-blue-600 hover:text-blue-800 mb-4"
                >
                    ← Back to Dashboard
                </button>

                {/* Ticket Card */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                    <TicketHeader
                        ticket={ticket}
                        userRole={userRole}
                        isEditing={isEditing}
                        onEdit={() => setIsEditing(true)}
                        onSave={() => { }}
                        onCancel={() => setIsEditing(false)}
                        onDelete={handleDelete}
                    />

                    {isEditing ? (
                        <TicketEditForm
                            ticket={ticket}
                            onSave={handleUpdate}
                            onCancel={() => setIsEditing(false)}
                        />
                    ) : (
                        <TicketView ticket={ticket} />
                    )}

                    {/* Comments */}
                    <CommentSection
                        ticketId={ticketId}
                        comments={comments}
                        onCommentAdded={fetchComments}
                        currentUserId={currentUserId}
                    />
                </div>
            </div>
        </div>
    );
}
