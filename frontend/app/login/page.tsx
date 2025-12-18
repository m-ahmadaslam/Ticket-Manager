'use client'

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '@/services/api';

import Button from '@/components/ui/Button';
import InputGroup from '@/components/ui/inputgroup';
import Card from '@/components/ui/Card';
import Link from 'next/link';


export default function Login() {

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const router = useRouter();


    const handleLogin = async (e: React.FormEvent) => {

        e.preventDefault();
        setError('')
        setLoading(true)

        try {
            const response = await API.post('/auth/login', { email, password });
            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            if (user.organizations && user.organizations.length > 0) {
                router.push('/dashboard');
            } else {
                router.push('/create-org');
            }

        } catch (err: any) {
            const msg = err.response?.data?.message || 'Login failed';
            setError(msg);

        } finally {
            setLoading(false)
        }

    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 ">
            <Card>
                <form onSubmit={handleLogin} className="space-y-4 w-100">
                    <h2 className="text-xl font-semibold text-center">
                        Login
                    </h2>

                    {error && (
                        <p className="text-red-500 text-sm text-center">
                            {error}
                        </p>
                    )}
                    <InputGroup
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                    />
                    <InputGroup
                        label="Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                    />
                    <Button type="submit" isLoading={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </Button>

                    <Button type="button" variant='link'>Dont have an account? <Link href="/signup">Sign Up</Link></Button>

                </form>
            </Card>
        </div>
    );


}