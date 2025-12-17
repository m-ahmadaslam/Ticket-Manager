import React from "react";


type ButtonProps = {
    onClick?: () => void;
    children: React.ReactNode;
    type?: 'button' | 'submit';
    variant?: 'primary' | 'secondary' | 'ghost' | 'link';
    isLoading?: boolean;
}

export default function Button({
    children,
    onClick,
    type = 'button',
    variant = 'primary',
    isLoading = false,
}: ButtonProps) {

    const baseStyles = 'w-full py-2 rounded font-medium transition disabled:opacity-50';

    const variants = {
        primary: 'bg-blue-600 text-white hover:bg-blue-700',
        secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
        ghost: 'bg-transparent text-gray-800 hover:bg-gray-300',
        link: 'bg-transparent text-gray-800 hover:bg-gray-300',
    }

    return (
        <button
            onClick={onClick}
            type={type}
            disabled={isLoading}
            className={`${baseStyles} ${variants[variant]}`}
        >
            {isLoading ? 'Loading...' : children}
        </button>
    );
}