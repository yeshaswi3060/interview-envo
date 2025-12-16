'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, LoadingScreen } from '@/components/ui';

interface InterviewData {
    id: string;
    candidateName: string;
    role: string;
    level: string;
    status: 'pending' | 'in-progress' | 'completed';
    candidateStatus: {
        linkClicked: boolean;
        appDownloaded: boolean;
        appRunning: boolean;
        dataReceiving: boolean;
        lastUpdated: any;
    };
}

export default function CandidatePage() {
    const params = useParams();
    const [interview, setInterview] = useState<InterviewData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [downloadStarted, setDownloadStarted] = useState(false);

    const interviewId = params.id as string;

    // App download URL - Replace with your actual download link
    const APP_DOWNLOAD_URL = 'https://drive.google.com/uc?export=download&id=YOUR_FILE_ID';

    // Load interview and track link click
    useEffect(() => {
        const loadAndTrack = async () => {
            if (!interviewId) return;

            try {
                // Get interview data
                const docRef = doc(db, 'interviews', interviewId);
                const docSnap = await getDoc(docRef);

                if (!docSnap.exists()) {
                    setError('Interview not found or link has expired.');
                    setLoading(false);
                    return;
                }

                const data = docSnap.data();

                // Check if interview is already completed
                if (data.status === 'completed') {
                    setError('This interview has already been completed.');
                    setLoading(false);
                    return;
                }

                setInterview({
                    id: docSnap.id,
                    candidateName: data.candidateName || 'Candidate',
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
                });

                // Track link click (update candidateStatus)
                if (!data.candidateStatus?.linkClicked) {
                    await updateDoc(docRef, {
                        candidateStatus: {
                            ...data.candidateStatus,
                            linkClicked: true,
                            lastUpdated: Timestamp.now(),
                        }
                    });
                }

                setLoading(false);
            } catch (err: any) {
                console.error('Error loading interview:', err);
                setError('Failed to load interview. Please try again.');
                setLoading(false);
            }
        };

        loadAndTrack();
    }, [interviewId]);

    // Handle download click
    const handleDownload = async () => {
        if (!interview) return;

        setDownloadStarted(true);

        try {
            // Update candidateStatus to mark app as downloaded
            const docRef = doc(db, 'interviews', interviewId);
            await updateDoc(docRef, {
                candidateStatus: {
                    ...interview.candidateStatus,
                    linkClicked: true,
                    appDownloaded: true,
                    lastUpdated: Timestamp.now(),
                }
            });

            // Trigger download
            window.open(APP_DOWNLOAD_URL, '_blank');
        } catch (err) {
            console.error('Error tracking download:', err);
        }
    };

    if (loading) return <LoadingScreen />;

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-900 flex items-center justify-center p-4">
                <Card className="max-w-md w-full text-center p-8">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Link Unavailable</h1>
                    <p className="text-gray-600">{error}</p>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-indigo-900 flex items-center justify-center p-4">
            <div className="max-w-lg w-full">
                {/* Logo/Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-2xl mb-4">
                        <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">Interview Session</h1>
                    <p className="text-indigo-200">Secure interview environment</p>
                </div>

                {/* Main Card */}
                <Card className="p-8">
                    {/* Welcome Message */}
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                            Welcome, {interview?.candidateName}! 👋
                        </h2>
                        <p className="text-gray-600">
                            You've been invited to interview for the position of:
                        </p>
                        <div className="mt-4 inline-block bg-indigo-50 px-6 py-3 rounded-xl">
                            <p className="text-lg font-semibold text-indigo-700">{interview?.role}</p>
                            <p className="text-sm text-indigo-500 capitalize">{interview?.level} Level</p>
                        </div>
                    </div>

                    {/* Instructions */}
                    <div className="bg-gray-50 rounded-xl p-6 mb-8">
                        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Before you begin
                        </h3>
                        <ul className="space-y-3 text-gray-600">
                            <li className="flex items-start gap-3">
                                <span className="flex-shrink-0 w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-medium">1</span>
                                <span>Download and install the interview monitoring app</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="flex-shrink-0 w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-medium">2</span>
                                <span>Run the app and keep it open during your interview</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="flex-shrink-0 w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-medium">3</span>
                                <span>Join the interview call when instructed</span>
                            </li>
                        </ul>
                    </div>

                    {/* Download Button */}
                    <button
                        onClick={handleDownload}
                        disabled={downloadStarted}
                        className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 ${downloadStarted
                                ? 'bg-green-100 text-green-700 cursor-default'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-0.5'
                            }`}
                    >
                        {downloadStarted ? (
                            <>
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Download Started
                            </>
                        ) : (
                            <>
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                Download Monitoring App
                            </>
                        )}
                    </button>

                    {downloadStarted && (
                        <p className="text-center text-sm text-gray-500 mt-4">
                            If the download didn't start, <a href={APP_DOWNLOAD_URL} className="text-indigo-600 hover:underline">click here</a>
                        </p>
                    )}

                    {/* Status Checklist */}
                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <h4 className="text-sm font-medium text-gray-500 mb-4">Your Progress</h4>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${interview?.candidateStatus?.linkClicked
                                        ? 'bg-green-500 text-white'
                                        : 'bg-gray-200'
                                    }`}>
                                    {interview?.candidateStatus?.linkClicked && (
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </div>
                                <span className={interview?.candidateStatus?.linkClicked ? 'text-green-700' : 'text-gray-500'}>
                                    Link opened
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${downloadStarted || interview?.candidateStatus?.appDownloaded
                                        ? 'bg-green-500 text-white'
                                        : 'bg-gray-200'
                                    }`}>
                                    {(downloadStarted || interview?.candidateStatus?.appDownloaded) && (
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </div>
                                <span className={(downloadStarted || interview?.candidateStatus?.appDownloaded) ? 'text-green-700' : 'text-gray-500'}>
                                    App downloaded
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${interview?.candidateStatus?.appRunning
                                        ? 'bg-green-500 text-white'
                                        : 'bg-gray-200'
                                    }`}>
                                    {interview?.candidateStatus?.appRunning && (
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </div>
                                <span className={interview?.candidateStatus?.appRunning ? 'text-green-700' : 'text-gray-500'}>
                                    App running
                                </span>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Footer */}
                <p className="text-center text-indigo-300 text-sm mt-6">
                    🔒 Your data is secure and encrypted
                </p>
            </div>
        </div>
    );
}
