import React, { useEffect, useState } from 'react';
import Button from '@/components/ui/Button';
import InputGroup from '@/components/ui/inputgroup';
import API from '@/services/api';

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

interface TicketEditFormProps {
    ticket: Ticket;
    onSave: (ticket: Ticket) => void;
    onCancel: () => void;
}

export default function TicketEditForm({ ticket, onSave, onCancel }: TicketEditFormProps) {
    const [editedTicket, setEditedTicket] = useState(ticket);
    const [members, setMembers] = useState<any[]>([]);
    const [assignedTo, setAssignedTo] = useState<string>(
        ticket.assignedUsers && ticket.assignedUsers.length > 0
            ? String(ticket.assignedUsers[0].id)
            : ''
    );

    useEffect(() => {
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
    }, []);

    const handleSave = () => {
        const updatedTicket = {
            ...editedTicket,
            assignedUsers: assignedTo
                ? [{ id: parseInt(assignedTo), name: '', email: '' }] // Mock object for UI update, backend will handle ID
                : []
        };
        // We need to pass the assignedTo ID separately or ensure the parent handles it.
        // The parent calls API.put which sends the whole object.
        // We should probably just pass the ID in a way the parent expects, or update the parent.
        // But for now, let's update the ticket object to include what we need.
        // Actually, the backend `updateTicket` looks for `assignedTo` in the body.
        // So we should add `assignedTo` property to the object we pass to onSave.
        // But `Ticket` interface doesn't have `assignedTo`.
        // We can cast it or extend the interface.

        onSave({
            ...updatedTicket,
            // @ts-ignore
            assignedTo: assignedTo ? [parseInt(assignedTo)] : []
        });
    };

    return (
        <div className="space-y-4">
            <InputGroup
                label="Title"
                value={editedTicket.title}
                onChange={(e) => setEditedTicket({ ...editedTicket, title: e.target.value })}
            />

            <div>
                <label className="text-sm font-medium">Description</label>
                <textarea
                    className="w-full border border-gray-300 rounded p-2 mt-1"
                    value={editedTicket.description}
                    onChange={(e) => setEditedTicket({ ...editedTicket, description: e.target.value })}
                    rows={4}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-sm font-medium">Status</label>
                    <select
                        className="w-full border border-gray-300 rounded p-2 mt-1"
                        value={editedTicket.status}
                        onChange={(e) => setEditedTicket({ ...editedTicket, status: e.target.value as any })}
                    >
                        <option value="open">Open</option>
                        <option value="in-progress">In Progress</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>

                <div>
                    <label className="text-sm font-medium">Priority</label>
                    <select
                        className="w-full border border-gray-300 rounded p-2 mt-1"
                        value={editedTicket.priority}
                        onChange={(e) => setEditedTicket({ ...editedTicket, priority: e.target.value as any })}
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
            </div>

            <InputGroup
                label="Deadline"
                type="date"
                value={editedTicket.deadline ? new Date(editedTicket.deadline).toISOString().split('T')[0] : ''}
                onChange={(e) => setEditedTicket({ ...editedTicket, deadline: e.target.value })}
            />

            <div>
                <label className="text-sm font-medium">Assign To</label>
                <select
                    className="w-full border border-gray-300 rounded p-2 mt-1"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                >
                    <option value="">Unassigned</option>
                    {members.map(member => (
                        <option key={member.id} value={member.id}>
                            {member.name} ({member.email})
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex gap-2 pt-4">
                <Button onClick={handleSave}>Save Changes</Button>
                <Button onClick={onCancel} variant="secondary">Cancel</Button>
            </div>
        </div>
    );
}
