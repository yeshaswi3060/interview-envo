'use client';

import { useState, useCallback } from 'react';
import { collection, addDoc, getDocs, query, orderBy, where, Timestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Interview, InterviewSettings, ResumeAnalysis } from '@/types';

export function useInterviews(userId: string | undefined) {
    const [interviews, setInterviews] = useState<Interview[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Load all interviews for the user
    const loadInterviews = useCallback(async () => {
        if (!userId) return;

        setLoading(true);
        setError(null);

        try {
            // Simplified query without composite index requirement
            const q = query(
                collection(db, 'interviews'),
                where('userId', '==', userId)
            );

            const querySnapshot = await getDocs(q);
            const interviewsData: Interview[] = [];

            querySnapshot.forEach((docSnap) => {
                const data = docSnap.data();
                interviewsData.push({
                    id: docSnap.id,
                    ...data,
                    date: data.date?.toDate() || new Date(),
                } as Interview);
            });

            // Sort client-side to avoid composite index
            interviewsData.sort((a, b) => b.date.getTime() - a.date.getTime());

            setInterviews(interviewsData);
        } catch (err: any) {
            console.error('Error loading interviews:', err);
            setError(err.message || 'Failed to load interviews');
        } finally {
            setLoading(false);
        }
    }, [userId]);

    // Create a new interview
    const createInterview = useCallback(async (
        settings: InterviewSettings,
        resumeText: string,
        analysis: ResumeAnalysis
    ): Promise<string | null> => {
        if (!userId) {
            console.error('No user ID provided');
            setError('Please log in first');
            return null;
        }

        setLoading(true);
        setError(null);

        try {
            console.log('Creating interview...', { role: settings.role, level: settings.level });

            const interviewData = {
                candidateName: analysis.name || 'Unknown Candidate',
                email: analysis.email || '',
                role: settings.role,
                level: settings.level,
                score: 0,
                date: Timestamp.now(),
                resumeText,
                analysis,
                notes: '',
                status: 'pending',
                userId,
                violations: [],
                focusAreas: settings.focusAreas || [],
                additionalContext: settings.additionalContext || '',
            };

            const docRef = await addDoc(collection(db, 'interviews'), interviewData);
            console.log('Interview created with ID:', docRef.id);

            return docRef.id;
        } catch (err: any) {
            console.error('Error creating interview:', err);
            setError(err.message || 'Failed to create interview');
            return null;
        } finally {
            setLoading(false);
        }
    }, [userId]);

    // Update interview
    const updateInterview = useCallback(async (
        interviewId: string,
        updates: Partial<Interview>
    ): Promise<boolean> => {
        try {
            const docRef = doc(db, 'interviews', interviewId);
            await updateDoc(docRef, updates);
            await loadInterviews();
            return true;
        } catch (err: any) {
            setError(err.message || 'Failed to update interview');
            return false;
        }
    }, [loadInterviews]);

    // Delete interview
    const deleteInterview = useCallback(async (interviewId: string): Promise<boolean> => {
        try {
            await deleteDoc(doc(db, 'interviews', interviewId));
            await loadInterviews();
            return true;
        } catch (err: any) {
            setError(err.message || 'Failed to delete interview');
            return false;
        }
    }, [loadInterviews]);

    return {
        interviews,
        loading,
        error,
        loadInterviews,
        createInterview,
        updateInterview,
        deleteInterview,
    };
}
