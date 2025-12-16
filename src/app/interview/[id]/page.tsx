'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks';
import { Header } from '@/components/layout';
import { Button, Card, LoadingScreen } from '@/components/ui';

interface CandidateStatus {
    linkClicked: boolean;
    appDownloaded: boolean;
    appRunning: boolean;
    dataReceiving: boolean;
    lastUpdated: Date | null;
}

interface InterviewData {
    id: string;
    candidateName: string;
    email: string;
    role: string;
    level: string;
    status: 'pending' | 'in-progress' | 'completed';
    candidateStatus: CandidateStatus;
    analysis: {
        suggestedQuestions: string[];
        skills: string[];
        summary: string;
    };
}

export default function InterviewSessionPage() {
    const params = useParams();
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [interview, setInterview] = useState<InterviewData | null>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState('');

    const interviewId = params.id as string;
    const candidateUrl = typeof window !== 'undefined'
        ? `${window.location.origin}/candidate/${interviewId}`
        : '';

    // Load interview data with real-time updates
    useEffect(() => {
        if (!interviewId) return;

        const unsubscribe = onSnapshot(
            doc(db, 'interviews', interviewId),
            (docSnap) => {
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setInterview({
                        id: docSnap.id,
                        candidateName: data.candidateName || 'Unknown',
                        email: data.email || '',
                        role: data.role || '',
                        level: data.level || '',
                        status: data.status || 'pending',
                        candidateStatus: data.candidateStatus || {
                            linkClicked: false,
                            appDownloaded: false,
                            appRunning: false,
                            dataReceiving: false,
                            lastUpdated: null,
                        },
                        analysis: data.analysis || {},
                    });
                }
                setLoading(false);
            },
            (err) => {
                console.error('Error loading interview:', err);
                setError('Failed to load interview');
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [interviewId]);

    // Copy link to clipboard
    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(candidateUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    // Simulate candidate status updates (for testing)
    const simulateStatus = async (step: keyof CandidateStatus) => {
        if (!interview) return;

        const newStatus = { ...interview.candidateStatus };
        newStatus[step] = true;
        newStatus.lastUpdated = new Date();

        await updateDoc(doc(db, 'interviews', interviewId), {
            candidateStatus: newStatus,
        });
    };

    // Start the interview (when all checks pass)
    const startInterview = async () => {
        if (!interview) return;

        try {
            await updateDoc(doc(db, 'interviews', interviewId), {
                status: 'in-progress',
                startedAt: new Date(),
            });
        } catch (err) {
            console.error('Error starting interview:', err);
            setError('Failed to start interview');
        }
    };

    // End interview
    const endInterview = async () => {
        if (!interview) return;

        try {
            await updateDoc(doc(db, 'interviews', interviewId), {
                status: 'completed',
                endedAt: new Date(),
            });
            router.push('/dashboard');
        } catch (err) {
            console.error('Error ending interview:', err);
        }
    };

    // Check if all status checks pass
    const allChecksPassed = interview?.candidateStatus?.linkClicked &&
        interview?.candidateStatus?.appDownloaded &&
        interview?.candidateStatus?.appRunning &&
        interview?.candidateStatus?.dataReceiving;

    if (authLoading || loading) return <LoadingScreen />;

    if (!user) {
        router.push('/login');
        return null;
    }

    if (!interview) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30">
                <Header />
                <div className="max-w-4xl mx-auto px-4 py-16 text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Interview Not Found</h1>
                    <Button onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30">
            <Header />

            <main className="max-w-4xl mx-auto px-4 py-8">
                {/* Error */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
                        {error}
                    </div>
                )}

                {/* Interview Info */}
                <Card className="mb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                                {interview.candidateName?.charAt(0) || '?'}
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">{interview.candidateName}</h1>
                                <p className="text-gray-500">{interview.role} • {interview.level}</p>
                            </div>
                        </div>
                        <span className={`px-4 py-2 rounded-full text-sm font-semibold ${interview.status === 'completed' ? 'bg-green-100 text-green-700' :
                                interview.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                                    'bg-yellow-100 text-yellow-700'
                            }`}>
                            {interview.status === 'in-progress' ? '🔴 Interview In Progress' :
                                interview.status === 'completed' ? '✅ Completed' : '⏳ Waiting for Candidate'}
                        </span>
                    </div>
                </Card>

                {/* Share Link Section - Only show when pending */}
                {interview.status === 'pending' && (
                    <Card className="mb-6">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                            </svg>
                            Share Interview Link with Candidate
                        </h2>

                        <p className="text-gray-600 mb-4">
                            Send this unique link to your candidate. The link will expire after the interview.
                        </p>

                        <div className="flex gap-3 mb-6">
                            <div className="flex-1 bg-gray-100 rounded-xl px-4 py-3 font-mono text-sm text-gray-700 truncate border-2 border-gray-200">
                                {candidateUrl}
                            </div>
                            <Button onClick={copyLink} variant={copied ? 'secondary' : 'primary'}>
                                {copied ? '✓ Copied!' : '📋 Copy Link'}
                            </Button>
                        </div>

                        {/* Candidate Status Tracking */}
                        <div className="bg-gray-50 rounded-xl p-6">
                            <h3 className="font-semibold text-gray-900 mb-4">📡 Candidate Status (Real-time)</h3>

                            <div className="space-y-4">
                                {/* Step 1: Link Clicked */}
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${interview.candidateStatus?.linkClicked
                                            ? 'bg-green-100 text-green-600'
                                            : 'bg-gray-200 text-gray-400'
                                        }`}>
                                        {interview.candidateStatus?.linkClicked ? '✓' : '1'}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`font-medium ${interview.candidateStatus?.linkClicked ? 'text-green-700' : 'text-gray-600'}`}>
                                            Link Clicked
                                        </p>
                                        <p className="text-sm text-gray-500">Candidate opened the interview link</p>
                                    </div>
                                    {interview.candidateStatus?.linkClicked && (
                                        <span className="text-green-600 text-sm font-medium">✓ Done</span>
                                    )}
                                    {/* Debug button */}
                                    {!interview.candidateStatus?.linkClicked && (
                                        <button
                                            onClick={() => simulateStatus('linkClicked')}
                                            className="text-xs text-gray-400 hover:text-gray-600"
                                        >
                                            [Simulate]
                                        </button>
                                    )}
                                </div>

                                {/* Step 2: App Downloaded */}
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${interview.candidateStatus?.appDownloaded
                                            ? 'bg-green-100 text-green-600'
                                            : 'bg-gray-200 text-gray-400'
                                        }`}>
                                        {interview.candidateStatus?.appDownloaded ? '✓' : '2'}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`font-medium ${interview.candidateStatus?.appDownloaded ? 'text-green-700' : 'text-gray-600'}`}>
                                            Monitoring App Downloaded
                                        </p>
                                        <p className="text-sm text-gray-500">Candidate downloaded the monitoring agent</p>
                                    </div>
                                    {interview.candidateStatus?.appDownloaded && (
                                        <span className="text-green-600 text-sm font-medium">✓ Done</span>
                                    )}
                                    {!interview.candidateStatus?.appDownloaded && (
                                        <button
                                            onClick={() => simulateStatus('appDownloaded')}
                                            className="text-xs text-gray-400 hover:text-gray-600"
                                        >
                                            [Simulate]
                                        </button>
                                    )}
                                </div>

                                {/* Step 3: App Running */}
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${interview.candidateStatus?.appRunning
                                            ? 'bg-green-100 text-green-600'
                                            : 'bg-gray-200 text-gray-400'
                                        }`}>
                                        {interview.candidateStatus?.appRunning ? '✓' : '3'}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`font-medium ${interview.candidateStatus?.appRunning ? 'text-green-700' : 'text-gray-600'}`}>
                                            Monitoring App Running
                                        </p>
                                        <p className="text-sm text-gray-500">Agent is running on candidate's system</p>
                                    </div>
                                    {interview.candidateStatus?.appRunning && (
                                        <span className="text-green-600 text-sm font-medium">✓ Done</span>
                                    )}
                                    {!interview.candidateStatus?.appRunning && (
                                        <button
                                            onClick={() => simulateStatus('appRunning')}
                                            className="text-xs text-gray-400 hover:text-gray-600"
                                        >
                                            [Simulate]
                                        </button>
                                    )}
                                </div>

                                {/* Step 4: Data Receiving */}
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${interview.candidateStatus?.dataReceiving
                                            ? 'bg-green-100 text-green-600 animate-pulse'
                                            : 'bg-gray-200 text-gray-400'
                                        }`}>
                                        {interview.candidateStatus?.dataReceiving ? '✓' : '4'}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`font-medium ${interview.candidateStatus?.dataReceiving ? 'text-green-700' : 'text-gray-600'}`}>
                                            Receiving Data
                                        </p>
                                        <p className="text-sm text-gray-500">Monitoring data is being received</p>
                                    </div>
                                    {interview.candidateStatus?.dataReceiving && (
                                        <span className="text-green-600 text-sm font-medium flex items-center gap-1">
                                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                            Live
                                        </span>
                                    )}
                                    {!interview.candidateStatus?.dataReceiving && (
                                        <button
                                            onClick={() => simulateStatus('dataReceiving')}
                                            className="text-xs text-gray-400 hover:text-gray-600"
                                        >
                                            [Simulate]
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Continue Button */}
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                {allChecksPassed ? (
                                    <Button onClick={startInterview} fullWidth size="lg" className="!bg-green-600 hover:!bg-green-700">
                                        ✅ All Checks Passed - Continue to Interview
                                    </Button>
                                ) : (
                                    <div className="text-center text-gray-500">
                                        <p>⏳ Waiting for candidate to complete all steps...</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>
                )}

                {/* Interview In Progress */}
                {interview.status === 'in-progress' && (
                    <Card className="mb-6">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                            <h2 className="text-lg font-semibold text-gray-900">Interview In Progress</h2>
                        </div>

                        <p className="text-gray-600 mb-6">
                            The interview is now live. Monitoring data is being collected.
                        </p>

                        <div className="flex gap-4">
                            <Button onClick={() => router.push('/dashboard')} variant="secondary" className="flex-1">
                                Back to Dashboard
                            </Button>
                            <Button onClick={endInterview} className="flex-1 !bg-red-600 hover:!bg-red-700">
                                End Interview
                            </Button>
                        </div>
                    </Card>
                )}

                {/* Suggested Questions */}
                {interview.analysis?.suggestedQuestions?.length > 0 && (
                    <Card>
                        <h2 className="text-lg font-semibold mb-4">Suggested Interview Questions</h2>
                        <div className="space-y-3">
                            {interview.analysis.suggestedQuestions.map((question, i) => (
                                <div key={i} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                                    <span className="flex-shrink-0 w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm">
                                        {i + 1}
                                    </span>
                                    <p className="text-gray-700">{question}</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}

                {/* Back Button */}
                <div className="mt-6">
                    <Button onClick={() => router.push('/dashboard')} variant="secondary" fullWidth>
                        ← Back to Dashboard
                    </Button>
                </div>
            </main>
        </div>
    );
}
