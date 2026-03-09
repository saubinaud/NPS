import { useState, useCallback, useEffect } from 'react';
import { SurveyData, NpsCategory, getCategory, TOTAL_STEPS } from '../types/survey';

interface UseSurveyReturn {
    currentStep: number;
    surveyData: SurveyData;
    progress: number;
    isSubmitting: boolean;
    setScore: (score: number) => void;
    setFeedback: (feedback: string) => void;
    toggleAspect: (aspectId: string) => void;
    nextStep: () => void;
    prevStep: () => void;
    submitSurvey: () => Promise<void>;
    canProceed: boolean;
    surveyToken: string | null;
    tokenValid: boolean | null;
    orderInfo: { orderId: string; customerName: string } | null;
}

export function useSurvey(): UseSurveyReturn {
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [surveyToken, setSurveyToken] = useState<string | null>(null);
    const [tokenValid, setTokenValid] = useState<boolean | null>(null);
    const [orderInfo, setOrderInfo] = useState<{ orderId: string; customerName: string } | null>(null);
    const [surveyData, setSurveyData] = useState<SurveyData>({
        score: null,
        feedback: '',
        aspects: [],
        category: null,
    });

    // Extract token from URL: /survey/:token
    useEffect(() => {
        const path = window.location.pathname;
        const match = path.match(/^\/survey\/([a-f0-9-]+)$/i);
        if (match) {
            const token = match[1];
            setSurveyToken(token);
            // Validate token
            fetch(`/api/survey/${token}`)
                .then(res => {
                    if (!res.ok) throw new Error('Invalid token');
                    return res.json();
                })
                .then(data => {
                    setTokenValid(true);
                    setOrderInfo({ orderId: data.orderId, customerName: data.customerName });
                })
                .catch(() => {
                    setTokenValid(false);
                });
        }
    }, []);

    const progress = Math.round(((currentStep - 1) / (TOTAL_STEPS - 1)) * 100);

    const setScore = useCallback((score: number) => {
        const category: NpsCategory = getCategory(score);
        setSurveyData((prev) => ({ ...prev, score, category }));
    }, []);

    const setFeedback = useCallback((feedback: string) => {
        setSurveyData((prev) => ({ ...prev, feedback }));
    }, []);

    const toggleAspect = useCallback((aspectId: string) => {
        setSurveyData((prev) => ({
            ...prev,
            aspects: prev.aspects.includes(aspectId)
                ? prev.aspects.filter((a) => a !== aspectId)
                : [...prev.aspects, aspectId],
        }));
    }, []);

    const nextStep = useCallback(() => {
        setCurrentStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
    }, []);

    const prevStep = useCallback(() => {
        setCurrentStep((prev) => Math.max(prev - 1, 1));
    }, []);

    const submitSurvey = useCallback(async () => {
        setIsSubmitting(true);
        try {
            // Determine API endpoint based on whether we have a token
            const url = surveyToken
                ? `/api/survey/${surveyToken}/submit`
                : '/api/survey';

            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...surveyData,
                    submittedAt: new Date().toISOString(),
                }),
            });
            if (!response.ok) throw new Error('Error al enviar encuesta');
            nextStep();
        } catch (error) {
            console.error('Error submitting survey:', error);
            nextStep();
        } finally {
            setIsSubmitting(false);
        }
    }, [surveyData, surveyToken, nextStep]);

    const canProceed = (() => {
        switch (currentStep) {
            case 1:
                return surveyData.score !== null;
            case 2:
                return true;
            case 3:
                return true;
            default:
                return false;
        }
    })();

    return {
        currentStep,
        surveyData,
        progress,
        isSubmitting,
        setScore,
        setFeedback,
        toggleAspect,
        nextStep,
        prevStep,
        submitSurvey,
        canProceed,
        surveyToken,
        tokenValid,
        orderInfo,
    };
}
