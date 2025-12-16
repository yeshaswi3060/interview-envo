import { ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
    padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({
    children,
    className = '',
    padding = 'md',
}: CardProps) {
    const paddingStyles = {
        none: '',
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
    };

    return (
        <div className={`
      bg-white rounded-2xl shadow-sm border border-gray-100
      ${paddingStyles[padding]}
      ${className}
    `}>
            {children}
        </div>
    );
}

interface CardHeaderProps {
    title: string;
    icon?: ReactNode;
    action?: ReactNode;
}

export function CardHeader({ title, icon, action }: CardHeaderProps) {
    return (
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
                {icon}
                {title}
            </h2>
            {action}
        </div>
    );
}
