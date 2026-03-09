import { ASPECT_OPTIONS } from '../types/survey';
import './Steps.css';

interface Step3AspectsProps {
    selectedAspects: string[];
    onToggleAspect: (aspectId: string) => void;
    onSubmit: () => Promise<void>;
    isSubmitting: boolean;
}

const ASPECT_ICONS: Record<string, JSX.Element> = {
    calidad: (
        <svg viewBox="0 0 40 40" fill="none" className="aspect__icon-svg">
            <circle cx="20" cy="16" r="4" stroke="currentColor" strokeWidth="2" />
            <path d="M12 32l4-8h8l4 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 8v-2M14 10l-1.5-1.5M26 10l1.5-1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M16 24h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    ),
    tiempo: (
        <svg viewBox="0 0 40 40" fill="none" className="aspect__icon-svg">
            <circle cx="20" cy="20" r="12" stroke="currentColor" strokeWidth="2" />
            <path d="M20 12v8l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    ),
    atencion: (
        <svg viewBox="0 0 40 40" fill="none" className="aspect__icon-svg">
            <path d="M8 18a12 12 0 1 1 24 0" stroke="currentColor" strokeWidth="2" />
            <path d="M8 18v6a2 2 0 0 0 2 2h2v-10H10a2 2 0 0 0-2 2z" stroke="currentColor" strokeWidth="2" />
            <path d="M32 18v6a2 2 0 0 1-2 2h-2v-10h2a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2" />
            <path d="M28 26v2a4 4 0 0 1-4 4h-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    ),
    precio: (
        <svg viewBox="0 0 40 40" fill="none" className="aspect__icon-svg">
            <path d="M8 8l12 2 12-2v22l-12 4-12-4V8z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M20 10v20" stroke="currentColor" strokeWidth="2" />
            <circle cx="20" cy="20" r="4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
    ),
    empaque: (
        <svg viewBox="0 0 40 40" fill="none" className="aspect__icon-svg">
            <path d="M8 14l12-6 12 6v16l-12 6-12-6V14z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M8 14l12 6 12-6M20 20v16" stroke="currentColor" strokeWidth="2" />
        </svg>
    ),
};

export function Step3Aspects({ selectedAspects, onToggleAspect, onSubmit, isSubmitting }: Step3AspectsProps) {
    return (
        <div className="step step--aspects step-enter" id="step-3">
            <div className="step__badge">PASO 3 DE 3</div>
            <h1 className="step__title">
                ¿Qué aspectos influyeron más en tu experiencia?
            </h1>
            <p className="step__subtitle">Selecciona todas las opciones que apliquen.</p>

            <div className="aspects__grid">
                {ASPECT_OPTIONS.map((aspect) => (
                    <button
                        key={aspect.id}
                        type="button"
                        className={`aspect__card ${selectedAspects.includes(aspect.id) ? 'aspect__card--selected' : ''
                            }`}
                        onClick={() => onToggleAspect(aspect.id)}
                        aria-pressed={selectedAspects.includes(aspect.id)}
                        id={`aspect-${aspect.id}`}
                    >
                        <div className="aspect__icon">
                            {ASPECT_ICONS[aspect.id]}
                        </div>
                        <span className="aspect__label">{aspect.label}</span>
                    </button>
                ))}
            </div>

            <button
                type="button"
                className="btn btn--primary"
                onClick={onSubmit}
                disabled={isSubmitting}
                id="btn-submit"
            >
                {isSubmitting ? 'Enviando...' : 'Continuar'}
                {!isSubmitting && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                )}
            </button>
        </div>
    );
}
