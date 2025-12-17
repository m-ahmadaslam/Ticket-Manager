'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import API from '@/services/api';
import InputGroup from '@/components/ui/inputgroup';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';


export default function AcceptInvite() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [formData, setFormData] = useState({
        name: '',
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const email = searchParams.get('email');
    const orgId = searchParams.get('orgId');
    const orgName = searchParams.get('orgName');
    const token = searchParams.get('token');

    useEffect(() => {
        if (!email || !orgId || !orgName || !token) {
            setError('Invalid invitation link');
        }
    }, [email, orgId, orgName, token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!formData.name || !formData.password) {
            setError('Please fill all fields');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            // Register the user as coworker
            const response = await API.post('/auth/register', {
                name: formData.name,
                email: email,
                password: formData.password,
                role: 'coworker',
                organizationId: orgId
            });

            // Auto-login
            const { token: authToken, user } = response.data;
            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(user));

            // Redirect to dashboard
            alert(`Welcome to ${orgName}! You've been added as a coworker.`);
            router.push('/dashboard');

        } catch (err: any) {
            const errorMsg = err.response?.data?.message || 'Failed to accept invitation';
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    if (!email || !orgId || !orgName || !token) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card>
                    <div className="text-center">
                        <h1 className="text-2xl font-bold text-red-600 mb-4">Invalid Invitation</h1>
                        <p className="text-gray-600 mb-4">This invitation link is invalid or has expired.</p>
                        <Button onClick={() => router.push('/login')}>Go to Login</Button>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <Card>
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Join {orgName}</h1>
                    <p className="text-gray-600">Create your account to get started</p>
                    <p className="text-sm text-gray-500 mt-2">Email: {email}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputGroup
                        label="Full Name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="John Doe"
                    />

                    <InputGroup
                        label="Password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="At least 6 characters"
                    />

                    <InputGroup
                        label="Confirm Password"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        placeholder="Re-enter password"
                    />

                    {error && (
                        <div className="bg-red-100 text-red-700 p-3 rounded text-sm">
                            {error}
                        </div>
                    )}

                    <Button type="submit" isLoading={loading}>
                        {loading ? 'Creating Account...' : 'Accept Invitation'}
                    </Button>

                    <p className="text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <a href="/login" className="text-blue-600 hover:underline">
                            Login here
                        </a>
                    </p>
                </form>
            </Card>
        </div>
    );
}
