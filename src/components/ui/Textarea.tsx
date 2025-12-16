import { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    fullWidth?: boolean;
}

export function Textarea({
    label,
    error,
    fullWidth = true,
    className = '',
    ...props
}: TextareaProps) {
    return (
        <div className={fullWidth ? 'w-full' : ''}>
            {label && (
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    {label}
                </label>
            )}
            <textarea
                className={`
          w-full px-4 py-4 bg-white border-2 border-gray-200 rounded-xl 
          text-gray-900 placeholder-gray-400 transition-all duration-300 ease-out
          focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10
          hover:border-gray-300 resize-none min-h-[100px]
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}
          ${className}
        `}
                {...props}
            />
            {error && (
                <p className="mt-2 text-sm text-red-600">{error}</p>
            )}
        </div>
    );
}
