interface InputGroupProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

export default function InputGroup({
    label,
    error,
    className,
    ...props
}: InputGroupProps) {
    
    return (
        <div className="space-y-1">
            <label className="text-sm font-medium">{label}</label>

            <input
                {...props}
                className={`w-full border p-2 rounded ${error ? 'border-red-500' : 'border-gray-300'} ${className || ''}`}
            />

            {error && <p className="text-red-500 text-xs">{error}</p>}
        </div>
    );
}


