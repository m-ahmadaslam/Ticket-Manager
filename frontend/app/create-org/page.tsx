'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '@/services/api';

import Card from '@/components/ui/Card';
import InputGroup from '@/components/ui/inputgroup';
import Button from '@/components/ui/Button';

export default function CreateOrg() {
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const orgResponse = await API.post('/organizations', { name });
            const newOrg = orgResponse.data.organization;

            // Update user data in localStorage with the new organization
            const userStr = localStorage.getItem('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                user.organizations = [newOrg];
                localStorage.setItem('user', JSON.stringify(user));
            }

            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create organization');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <Card>
                <form onSubmit={handleSubmit} className='space-y-4 w-80'>
                    <InputGroup
                        label="Organization Name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    {error && (
                        <p className="text-red-500 text-sm text-center">
                            {error}
                        </p>
                    )}
                    <Button type="submit" isLoading={loading}>
                        {loading ? 'Creating...' : 'Create Organization'}
                    </Button>
                </form>
            </Card>
        </div>
    );
}

