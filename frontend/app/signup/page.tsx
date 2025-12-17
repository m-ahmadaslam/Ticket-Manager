'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '@/services/api';
import Link from 'next/link';

import Button from '@/components/ui/Button';
import InputGroup from '@/components/ui/inputgroup';
import Card from '@/components/ui/Card';

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});
        setLoading(true);
        try {
            const response = await API.post('/auth/register', {
                name,
                email,
                password,
            });
            const { token, user } = response.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            router.push('/create-org');
        } catch (err: any) {
            console.error(err);
            const newErrors: { [key: string]: string } = {};

            // Handle express-validator array of errors
            if (err.response?.data?.errors) {
                err.response.data.errors.forEach((error: any) => {
                    // express-validator returns 'path' or 'param' depending on version
                    const field = error.path || error.param;
                    newErrors[field] = error.msg;
                });
            }
            // Handle generic message (e.g. "User already exists")
            else if (err.response?.data?.message) {
                // If it's a generic error, we might not know which field, 
                // but usually "User already exists" is about email.
                if (err.response.data.message.toLowerCase().includes('user')) {
                    newErrors.email = err.response.data.message;
                } else {
                    newErrors.general = err.response.data.message;
                }
            } else {
                newErrors.general = 'Signup failed. Please try again.';
            }

            setErrors(newErrors);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">

            <Card>
                <form onSubmit={handleSubmit} className='space-y-4 w-80'>
                    <h2 className="text-xl font-semibold text-center">Sign Up</h2>

                    {errors.general && (
                        <div className="bg-red-50 text-red-600 p-3 rounded text-sm text-center">
                            {errors.general}
                        </div>
                    )}

                    <InputGroup
                        label="Name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        error={errors.name}
                    />
                    <InputGroup
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        error={errors.email}
                    />
                    <InputGroup
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        error={errors.password}
                    />
                    <Button type="submit" isLoading={loading}>
                        {loading ? 'Signing up...' : 'Sign Up'}
                    </Button>

                    <Button type="button" variant="link">Already have an account? <Link href="/login">Login</Link></Button>
                </form>
            </Card>

        </div>
    );
}
