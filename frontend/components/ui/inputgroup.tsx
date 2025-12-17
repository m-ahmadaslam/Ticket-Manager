type InputGroupProps = {

    label: string;
    type?: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    error?: string;

};

export default function InputGroup({
    label,
    type = 'text',
    value = '',
    onChange,
    placeholder,
    error,
}: InputGroupProps) {
    return (
        <div className="space-y-1">
            <label className="text-sm font-medium">{label}</label>

            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full border p-2 rounded ${error ? 'border-red-500' : 'border-gray-300'
                    }`}
            />

            {error && <p className="text-red-500 text-xs">{error}</p>}
        </div>
    );
}


