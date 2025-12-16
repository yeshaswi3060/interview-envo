import Link from 'next/link'

export default function Home() {
    return (
        <main className="min-h-screen flex flex-col items-center justify-center bg-white pattern-dots relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-20 left-20 w-72 h-72 bg-black/5 rounded-full blur-3xl animate-float"></div>
            <div className="absolute bottom-20 right-20 w-96 h-96 bg-black/5 rounded-full blur-3xl animate-float-delayed"></div>

            {/* Content */}
            <div className="relative z-10 text-center px-4">
                {/* Logo */}
                <div className="mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-black rounded-2xl shadow-2xl shadow-black/20 mb-6">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight gradient-text mb-4">
                        InterviewGuard
                    </h1>
                    <p className="text-xl text-gray-500 max-w-md mx-auto">
                        Secure, professional interviews with advanced anti-cheat protection
                    </p>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-10">
                    <Link href="/login" className="w-full sm:w-auto">
                        <button className="btn-premium shine-hover px-12 py-4 text-lg">
                            Get Started
                        </button>
                    </Link>
                    <Link href="/login" className="w-full sm:w-auto">
                        <button className="btn-outline px-12 py-4 text-lg">
                            Sign In
                        </button>
                    </Link>
                </div>

                {/* Features */}
                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl">
                    <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-shadow">
                        <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-4 mx-auto">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-lg mb-2">Full Monitoring</h3>
                        <p className="text-gray-500 text-sm">Real-time screen and process monitoring for complete visibility</p>
                    </div>

                    <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-shadow">
                        <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-4 mx-auto">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-lg mb-2">Fullscreen Mode</h3>
                        <p className="text-gray-500 text-sm">Locked interview environment with exit detection</p>
                    </div>

                    <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-lg hover:shadow-xl transition-shadow">
                        <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-4 mx-auto">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                        </div>
                        <h3 className="font-semibold text-lg mb-2">AI Detection</h3>
                        <p className="text-gray-500 text-sm">Smart detection of AI-generated responses in real-time</p>
                    </div>
                </div>
            </div>
        </main>
    )
}
