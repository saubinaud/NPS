import { NpsCategory, getStep2Config } from '../types/survey';
import './Steps.css';

interface Step2FeedbackProps {
    category: NpsCategory;
    feedback: string;
    onFeedbackChange: (feedback: string) => void;
    onNext: () => void;
}

export function Step2Feedback({ category, feedback, onFeedbackChange, onNext }: Step2FeedbackProps) {
    const config = getStep2Config(category);

    return (
        <div className="step step--feedback step-enter" id="step-2">
            <div className="card">
                <div className="step__badge">PASO 2 DE 3</div>
                <h1 className="step__title">{config.title}</h1>
                <p className="step__subtitle">{config.subtitle}</p>

                {category === 'promoter' && (
                    <p className="step__question">
                        ¿Qué fue lo que más te gustó de comprar en Unaluka?
                    </p>
                )}

                <textarea
                    className="step__textarea"
                    placeholder={config.placeholder}
                    value={feedback}
                    onChange={(e) => onFeedbackChange(e.target.value)}
                    rows={5}
                    id="feedback-textarea"
                    aria-label="Tu comentario"
                />

                <button
                    type="button"
                    className="btn btn--primary"
                    onClick={onNext}
                    id="btn-continue-2"
                >
                    Continuar
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
