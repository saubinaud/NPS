import { useCallback } from 'react';
import './Steps.css';

interface Step1RatingProps {
    score: number | null;
    onScoreChange: (score: number) => void;
    onNext: () => void;
    canProceed: boolean;
    customerName?: string;
}

export function Step1Rating({ score, onScoreChange, onNext, canProceed, customerName }: Step1RatingProps) {
    const handleScoreClick = useCallback(
        (value: number) => {
            onScoreChange(value);
        },
        [onScoreChange]
    );

    return (
        <div className="step step--rating step-enter" id="step-1">
            <h1 className="step__title step__title--large">
                {customerName ? `¡Hola ${customerName.split(' ')[0]}! ` : ''}
                ¿Qué probabilidad hay de que recomiendes
                <br />
                Unaluka a un amigo o familiar?
            </h1>

            <div className="rating" role="radiogroup" aria-label="Calificación del 0 al 10">
                <div className="rating__circles">
                    {Array.from({ length: 11 }, (_, i) => (
                        <button
                            key={i}
                            type="button"
                            className={`rating__circle ${score === i ? 'rating__circle--selected' : ''}`}
                            onClick={() => handleScoreClick(i)}
                            aria-label={`Calificación ${i}`}
                            aria-checked={score === i}
                            role="radio"
                            id={`rating-${i}`}
                        >
                            {i}
                        </button>
                    ))}
                </div>
                <div className="rating__labels">
                    <span className="rating__label rating__label--left">Nada probable</span>
                    <span className="rating__label rating__label--right">Muy probable</span>
                </div>
            </div>

            <button
                type="button"
                className="btn btn--primary"
                onClick={onNext}
                disabled={!canProceed}
                id="btn-continue-1"
            >
                Continuar
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
            </button>
        </div>
    );
}
