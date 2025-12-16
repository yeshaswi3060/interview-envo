export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
    const sizeStyles = {
        sm: 'w-4 h-4 border-2',
        md: 'w-8 h-8 border-2',
        lg: 'w-12 h-12 border-3',
    };

    return (
        <div className={`
      ${sizeStyles[size]}
      animate-spin border-black border-t-transparent rounded-full
    `} />
    );
}

export function LoadingScreen() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <Spinner size="lg" />
        </div>
    );
}
