'use client';

import { useState } from 'react';
import API from '@/services/api';
import Drawer from '@/components/ui/Drawer';
import InputGroup from '@/components/ui/inputgroup';
import Button from '@/components/ui/Button';

interface InviteUserDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onUserInvited: () => void;
}

export default function InviteUserDrawer({ isOpen, onClose, onUserInvited }: InviteUserDrawerProps) {
    const [email, setEmail] = useState('');
    const [inviting, setInviting] = useState(false);
    const [error, setError] = useState('');

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setInviting(true);
        setError('');

        try {
            // Get organization ID from localStorage
            const userStr = localStorage.getItem('user');
            if (!userStr) {
                setError('Please login again');
                return;
            }

            const user = JSON.parse(userStr);
            if (!user.organizations || user.organizations.length === 0) {
                setError('No organization found');
                return;
            }

            const orgId = user.organizations[0].id;

            // Send invite request
            await API.post(`/organizations/${orgId}/invite`, { email });

            // Reset form and close
            setEmail('');
            onUserInvited();
            onClose();

        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to invite user');
        } finally {
            setInviting(false);
        }
    };

    return (
        <Drawer
            isOpen={isOpen}
            onClose={onClose}
            title="Invite User to Organization"
        >
            <form onSubmit={handleInvite} className="space-y-4">
                <p className="text-sm text-gray-600">
                    Enter the email address of the person you want to invite. They will receive an email with instructions.
                </p>

                <InputGroup
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="coworker@example.com"
                />

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded text-sm">
                        {error}
                    </div>
                )}

                <Button type="submit" isLoading={inviting}>
                    {inviting ? 'Sending Invite...' : 'Send Invite'}
                </Button>
            </form>
        </Drawer>
    );
}
