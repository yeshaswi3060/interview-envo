// Type definitions for the Interview Platform

// User types
export interface User {
    uid: string;
    email: string;
    displayName?: string;
    photoURL?: string;
}

// Resume Analysis types
export interface ResumeAnalysis {
    name: string;
    email: string;
    phone: string;
    skills: string[];
    experience: string[];
    education: string[];
    summary: string;
    strengths: string[];
    suggestedQuestions: string[];
}

// Interview types
export interface Interview {
    id: string;
    candidateName: string;
    email: string;
    role: string;
    level: InterviewLevel;
    score: number;
    date: Date;
    resumeText: string;
    resumeUrl?: string;
    analysis: ResumeAnalysis;
    notes: string;
    status: InterviewStatus;
    userId: string;
    violations: Violation[];
}

export type InterviewLevel = 'intern' | 'junior' | 'mid' | 'senior' | 'lead';

export type InterviewStatus = 'pending' | 'in-progress' | 'completed' | 'cancelled';

// Anti-cheat types
export interface Violation {
    id: string;
    type: ViolationType;
    timestamp: Date;
    description: string;
    severity: 'low' | 'medium' | 'high';
}

export type ViolationType =
    | 'fullscreen_exit'
    | 'tab_switch'
    | 'suspicious_app'
    | 'copy_paste'
    | 'ai_detected'
    | 'multiple_faces'
    | 'no_face';

// Interview settings
export interface InterviewSettings {
    role: string;
    level: InterviewLevel;
    focusAreas: string[];
    additionalContext: string;
    duration: number; // in minutes
}

// API Response types
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

// Groq API types
export interface GroqMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

export interface GroqResponse {
    choices: {
        message: {
            content: string;
        };
    }[];
}
