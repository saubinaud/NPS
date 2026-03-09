import { NpsCategory } from '../types/survey';
import './Steps.css';

interface Step4ThankYouProps {
    category: NpsCategory;
}

export function Step4ThankYou({ category }: Step4ThankYouProps) {
    const isPromoter = category === 'promoter';

    const handleGoogleReview = () => {
        // Replace with actual Google review link
        window.open('https://g.page/r/unaluka/review', '_blank');
    };

    const handleFinalize = () => {
        window.location.reload();
    };

    return (
        <div className="step step--thankyou step-enter" id="step-4">
            <div className="thankyou__check">
                <svg viewBox="0 0 64 64" className="thankyou__check-svg">
                    <circle cx="32" cy="32" r="30" fill="#fce4e4" opacity="0.6" />
                    <path
                        d="M20 32l8 8 16-16"
                        stroke="#F30B0B"
                        strokeWidth="3.5"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="thankyou__check-path"
                    />
                </svg>
            </div>

            {isPromoter ? (
                <>
                    <h1 className="step__title step__title--thankyou">¡Gracias!</h1>
                    <p className="step__subtitle">Tu opinión nos ayuda a crecer.</p>

                    <div className="thankyou__review-card">
                        <button
                            type="button"
                            className="btn btn--review"
                            onClick={handleGoogleReview}
                            id="btn-google-review"
                        >
                            Dejanos una reseña en Google
                            <div className="thankyou__stars">
                                {Array.from({ length: 5 }, (_, i) => (
                                    <span key={i} className="thankyou__star">★</span>
                                ))}
                            </div>
                        </button>
                        <button
                            type="button"
                            className="thankyou__finalize-link"
                            onClick={handleFinalize}
                            id="btn-finalize"
                        >
                            Finalizar
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <h1 className="step__title step__title--thankyou">Gracias por tu feedback</h1>
                    <p className="step__subtitle">
                        Lo tomaremos en cuenta para mejorar nuestro servicio.
                    </p>

                    <button
                        type="button"
                        className="btn btn--finalize"
                        onClick={handleFinalize}
                        id="btn-finalize"
                    >
                        Finalizar
                    </button>
                </>
            )}
        </div>
    );
}
