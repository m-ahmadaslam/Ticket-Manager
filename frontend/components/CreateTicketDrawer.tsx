'use client';

import { useState, useEffect } from 'react';
import API from '@/services/api';
import Drawer from '@/components/ui/Drawer';
import InputGroup from '@/components/ui/inputgroup';
import Button from '@/components/ui/Button';

interface CreateTicketDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onTicketCreated: () => void;
}

export default function CreateTicketDrawer({ isOpen, onClose, onTicketCreated }: CreateTicketDrawerProps) {
    const [newTicket, setNewTicket] = useState({
        title: '',
        description: '',
        priority: 'medium',
        deadline: '',
        status: 'open',
        assignedTo: ''
    });
    const [members, setMembers] = useState<any[]>([]);
    const [creating, setCreating] = useState(false);

    // Fetch members when drawer opens

    useEffect(() => {
        if (isOpen) {
            const fetchMembers = async () => {
                try {
                    const userStr = localStorage.getItem('user');
                    if (userStr) {
                        const user = JSON.parse(userStr);
                        if (user.organizations && user.organizations.length > 0) {
                            const orgId = user.organizations[0].id;
                            const { data } = await API.get(`/organizations/${orgId}/members`);
                            setMembers(data);
                        }
                    }
                } catch (error) {
                    console.error('Failed to fetch members', error);
                }
            };
            fetchMembers();
        }
    }, [isOpen]);

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        try {
            // Get organizationId from localStorage
            const userStr = localStorage.getItem('user');
            if (!userStr) {
                alert('Please login again');
                return;
            }

            const user = JSON.parse(userStr);
            if (!user.organizations || user.organizations.length === 0) {
                alert('Please create an organization first');
                return;
            }

            const organizationId = user.organizations[0].id;

            const payload = {
                ...newTicket,
                organizationId,
                assignedTo: newTicket.assignedTo ? [parseInt(newTicket.assignedTo)] : []
            };

            await API.post('/tickets', payload);

            setNewTicket({
                title: '',
                description: '',
                priority: 'medium',
                deadline: '',
                status: 'open',
                assignedTo: ''
            });

            onTicketCreated();
            onClose();

        } catch (err: any) {
            console.error(err);
            const errorMsg = err.response?.data?.message || 'Failed to create ticket';
            alert(errorMsg);
        } finally {
            setCreating(false);
        }
    };

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title="Create New Ticket"
        >
            <form onSubmit={handleCreateTicket} className="space-y-4">
                <InputGroup
                    label="Title"
                    value={newTicket.title}
                    onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
                />

                <div>
                    <label className="text-sm font-medium">Description</label>
                    <textarea
                        className="w-full border p-2 rounded border-gray-300"
                        value={newTicket.description}
                        onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                    />
                </div>

                <InputGroup
                    label="Deadline"
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={newTicket.deadline}
                    onChange={(e) => setNewTicket({ ...newTicket, deadline: e.target.value })}
                />

                <div>
                    <label className="text-sm font-medium">Priority</label>
                    <select
                        className="w-full border p-2 rounded border-gray-300"
                        value={newTicket.priority}
                        onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>

                <div>
                    <label className="text-sm font-medium">Assign To</label>
                    <select
                        className="w-full border p-2 rounded border-gray-300"
                        value={newTicket.assignedTo}
                        onChange={(e) => setNewTicket({ ...newTicket, assignedTo: e.target.value })}
                    >
                        <option value="">Unassigned</option>
                        {members.map(member => (
                            <option key={member.id} value={member.id}>
                                {member.name} ({member.email})
                            </option>
                        ))}
                    </select>
                </div>

                <Button type="submit" isLoading={creating}>
                    Create Ticket
                </Button>
            </form>
        </Drawer>
    );
}
