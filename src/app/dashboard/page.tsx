'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth, useInterviews } from '@/hooks';
import { Header } from '@/components/layout';
import { Button, Card, CardHeader, Select, Textarea, LoadingScreen } from '@/components/ui';
import { extractTextFromPDF, formatFileSize } from '@/lib/pdfExtractor';
import { analyzeResumeWithGroq, ResumeAnalysis } from '@/lib/groq';
import { EXPERIENCE_LEVELS, FOCUS_AREAS, JOB_ROLES } from '@/constants';

export default function DashboardPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const { interviews, loadInterviews } = useInterviews(user?.uid);

    // Resume upload state
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [resumeText, setResumeText] = useState('');
    const [isExtracting, setIsExtracting] = useState(false);

    // Interview settings
    const [role, setRole] = useState('');
    const [level, setLevel] = useState('');
    const [additionalContext, setAdditionalContext] = useState('');
    const [focusAreas, setFocusAreas] = useState<string[]>([]);

    // Analysis state
    const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isStarting, setIsStarting] = useState(false);
    const [error, setError] = useState('');

    // Tab state
    const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');

    // Auth check
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
    }, [authLoading, user, router]);

    // Load interviews
    useEffect(() => {
        if (user) {
            loadInterviews();
        }
    }, [user, loadInterviews]);

    // Handle file upload
    const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            setError('Please upload a PDF file');
            return;
        }

        setResumeFile(file);
        setError('');
        setIsExtracting(true);

        try {
            const text = await extractTextFromPDF(file);
            setResumeText(text);
        } catch {
            setError('Failed to extract text from PDF. Please try another file.');
        } finally {
            setIsExtracting(false);
        }
    }, []);

    // Handle drag and drop
    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (!file || file.type !== 'application/pdf') {
            setError('Please upload a PDF file');
            return;
        }

        setResumeFile(file);
        setError('');
        setIsExtracting(true);

        try {
            const text = await extractTextFromPDF(file);
            setResumeText(text);
        } catch {
            setError('Failed to extract text from PDF.');
        } finally {
            setIsExtracting(false);
        }
    }, []);

    // Analyze resume
    const handleAnalyze = async () => {
        console.log('handleAnalyze called!'); // Debug

        if (!resumeText || !role || !level) {
            console.log('Missing required fields:', { resumeText: !!resumeText, role, level });
            setError('Please upload a resume and select role & experience level');
            return;
        }

        console.log('Starting analysis...');
        setIsAnalyzing(true);
        setError('');

        try {
            const apiKey = process.env.NEXT_PUBLIC_GROQ_API_KEY;
            if (!apiKey) throw new Error('Groq API key not configured');

            const roleLabel = JOB_ROLES.find(r => r.value === role)?.label || role;
            const result = await analyzeResumeWithGroq(resumeText, roleLabel, level, additionalContext, apiKey);
            setAnalysis(result);
        } catch (err: any) {
            setError(err.message || 'Failed to analyze resume');
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Start interview - direct Firebase creation
    const handleStartInterview = async () => {
        console.log('handleStartInterview called!');

        if (!analysis || !user) {
            console.log('Missing analysis or user:', { analysis: !!analysis, user: !!user });
            setError('Please analyze the resume first');
            return;
        }

        console.log('Setting isStarting to true...');
        setIsStarting(true);
        setError('');

        try {
            console.log('Creating interview...');
            const roleLabel = JOB_ROLES.find(r => r.value === role)?.label || role;

            // Add a timeout to prevent infinite loading
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Request timed out. Check your Firebase configuration and security rules.')), 15000);
            });

            // Direct Firebase addDoc call with timeout
            const addDocPromise = addDoc(collection(db, 'interviews'), {
                candidateName: analysis.name || 'Unknown Candidate',
                email: analysis.email || '',
                role: roleLabel,
                level: level,
                score: 0,
                date: Timestamp.now(),
                resumeText: resumeText,
                analysis: analysis,
                notes: '',
                status: 'pending',
                userId: user.uid,
                violations: [],
                focusAreas: focusAreas,
                additionalContext: additionalContext,
                // Candidate tracking status
                candidateStatus: {
                    linkClicked: false,
                    appDownloaded: false,
                    appRunning: false,
                    dataReceiving: false,
                    lastUpdated: null,
                }
            });

            const docRef = await Promise.race([addDocPromise, timeoutPromise]) as any;

            console.log('Interview created with ID:', docRef.id);

            // Navigate to interview session page
            const targetUrl = `/interview/${docRef.id}`;
            console.log('Navigating to:', targetUrl);
            router.push(targetUrl);

        } catch (err: any) {
            console.error('Firebase error:', err);
            // Check for common Firebase errors
            let errorMessage = err.message || 'Failed to create interview';
            if (err.code === 'permission-denied' || errorMessage.includes('400') || errorMessage.includes('Missing or insufficient permissions')) {
                errorMessage = '🔒 Permission denied. Please add the Firebase security rules provided in firestore.rules to your Firebase Console.';
            } else if (err.code === 'unavailable') {
                errorMessage = '📡 Firebase is unavailable. Check your internet connection.';
            } else if (errorMessage.includes('timed out')) {
                errorMessage = '⏱️ Request timed out. This usually means Firebase security rules are blocking the request. Please check the firestore.rules file.';
            }
            setError(errorMessage);
        } finally {
            // Always reset loading state, even on error
            setIsStarting(false);
        }
    };

    // Toggle focus area
    const toggleFocusArea = (area: string) => {
        setFocusAreas(prev =>
            prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
        );
    };

    if (authLoading) return <LoadingScreen />;
    if (!user) return null;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30">
            <Header />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Title */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Interview Dashboard</h1>
                    <p className="text-gray-500 mt-1">Prepare and manage your interviews</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-3 mb-8">
                    {[
                        { key: 'new', label: 'New Interview', icon: '➕' },
                        { key: 'history', label: 'History', icon: '📋' },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key as 'new' | 'history')}
                            className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${activeTab === tab.key
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                }`}
                        >
                            <span>{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 flex items-center gap-2">
                        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {error}
                        <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600">✕</button>
                    </div>
                )}

                {activeTab === 'new' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Left Column */}
                        <div className="space-y-6">
                            {/* Resume Upload */}
                            <Card className="card-glow">
                                <CardHeader title="Upload Resume" icon={
                                    <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                } />

                                <div
                                    onDrop={handleDrop}
                                    onDragOver={(e) => e.preventDefault()}
                                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${resumeFile
                                        ? 'border-green-400 bg-green-50'
                                        : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50/50'
                                        }`}
                                >
                                    <input type="file" accept=".pdf" onChange={handleFileUpload} className="hidden" id="resume-upload" />
                                    <label htmlFor="resume-upload" className="cursor-pointer">
                                        {isExtracting ? (
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="animate-spin w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full" />
                                                <span className="text-gray-600 font-medium">Extracting text...</span>
                                            </div>
                                        ) : resumeFile ? (
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
                                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                </div>
                                                <span className="font-semibold text-gray-900">{resumeFile.name}</span>
                                                <span className="text-sm text-gray-500">{formatFileSize(resumeFile.size)}</span>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center">
                                                    <svg className="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                                    </svg>
                                                </div>
                                                <span className="font-semibold text-gray-900">Drop PDF here or click to upload</span>
                                                <span className="text-sm text-gray-500">Supports PDF files up to 10MB</span>
                                            </div>
                                        )}
                                    </label>
                                </div>
                            </Card>

                            {/* Interview Settings */}
                            <Card className="card-glow">
                                <CardHeader title="Interview Settings" icon={
                                    <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                } />

                                <div className="space-y-5">
                                    <Select
                                        label="Position / Role"
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        options={JOB_ROLES}
                                        placeholder="Select a role..."
                                    />

                                    <Select
                                        label="Experience Level"
                                        value={level}
                                        onChange={(e) => setLevel(e.target.value)}
                                        options={EXPERIENCE_LEVELS}
                                        placeholder="Select experience level..."
                                    />

                                    {level && (
                                        <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                                            <p className="text-sm text-indigo-700">
                                                <strong>AI Question Style:</strong>{' '}
                                                {EXPERIENCE_LEVELS.find(l => l.value === level)?.description}
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Focus Areas (Optional)</label>
                                        <div className="flex flex-wrap gap-2">
                                            {FOCUS_AREAS.map((area) => (
                                                <button
                                                    key={area}
                                                    onClick={() => toggleFocusArea(area)}
                                                    className={`py-1.5 px-3 rounded-lg text-sm transition-all ${focusAreas.includes(area)
                                                        ? 'bg-indigo-600 text-white'
                                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    {area}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <Textarea
                                        label="Additional Notes for AI (Optional)"
                                        value={additionalContext}
                                        onChange={(e) => setAdditionalContext(e.target.value)}
                                        placeholder="Any specific requirements, skills to focus on..."
                                    />

                                    <Button
                                        onClick={handleAnalyze}
                                        disabled={!resumeText || !role || !level}
                                        loading={isAnalyzing}
                                        fullWidth
                                        size="lg"
                                    >
                                        {isAnalyzing ? 'Analyzing with AI...' : '✨ Analyze Resume'}
                                    </Button>
                                </div>
                            </Card>
                        </div>

                        {/* Right Column - Analysis Results */}
                        <div className="space-y-6">
                            {analysis ? (
                                <>
                                    <Card className="card-glow">
                                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                            Candidate Profile
                                        </h2>
                                        <div className="flex items-start gap-4">
                                            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                                {analysis.name?.charAt(0) || '?'}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900">{analysis.name || 'Unknown'}</h3>
                                                <p className="text-gray-500">{analysis.email || 'No email'}</p>
                                            </div>
                                        </div>
                                        <p className="mt-4 text-gray-600 leading-relaxed">{analysis.summary}</p>
                                    </Card>

                                    <Card className="card-glow">
                                        <h2 className="text-lg font-semibold mb-4">Skills</h2>
                                        <div className="flex flex-wrap gap-2">
                                            {analysis.skills?.slice(0, 10).map((skill, i) => (
                                                <span key={i} className="px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg text-sm text-indigo-700">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </Card>

                                    <Card className="card-glow">
                                        <h2 className="text-lg font-semibold mb-4">AI-Generated Questions</h2>
                                        <div className="space-y-2 max-h-64 overflow-y-auto">
                                            {analysis.suggestedQuestions?.map((question, i) => (
                                                <div key={i} className="flex gap-3 p-2 bg-gray-50 rounded-lg text-sm">
                                                    <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs">
                                                        {i + 1}
                                                    </span>
                                                    <p className="text-gray-700">{question}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>

                                    <Button
                                        onClick={handleStartInterview}
                                        fullWidth
                                        size="lg"
                                        className="!py-5"
                                        loading={isStarting}
                                        disabled={isStarting}
                                    >
                                        {isStarting ? 'Creating Interview...' : '🚀 Start Interview & Get Shareable Link'}
                                    </Button>
                                </>
                            ) : (
                                <Card className="card-glow text-center py-16">
                                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Ready to Analyze</h3>
                                    <p className="text-gray-500 max-w-sm mx-auto">
                                        Upload a resume, select the role and experience level, then click Analyze
                                    </p>
                                </Card>
                            )}
                        </div>
                    </div>
                ) : (
                    /* History Tab */
                    <Card className="card-glow overflow-hidden" padding="none">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                            <h2 className="text-lg font-semibold">Interview History</h2>
                        </div>

                        {interviews.length === 0 ? (
                            <div className="p-16 text-center">
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Interviews Yet</h3>
                                <p className="text-gray-500">Start your first interview to see it here</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Candidate</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Role</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {interviews.map((interview) => (
                                            <tr key={interview.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <p className="font-medium text-gray-900">{interview.candidateName}</p>
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">{interview.role}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-sm font-medium ${interview.status === 'completed' ? 'bg-green-50 text-green-700' :
                                                        interview.status === 'in-progress' ? 'bg-blue-50 text-blue-700' :
                                                            'bg-yellow-50 text-yellow-700'
                                                        }`}>
                                                        {interview.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-gray-500 text-sm">{interview.date?.toLocaleDateString()}</td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => router.push(`/interview/${interview.id}`)}
                                                        className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                                                    >
                                                        View →
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Card>
                )}
            </main>
        </div>
    );
}
