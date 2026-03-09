import './App.css';
import { Header } from './components/Header';
import { ProgressBar } from './components/ProgressBar';
import { Step1Rating } from './components/Step1Rating';
import { Step2Feedback } from './components/Step2Feedback';
import { Step3Aspects } from './components/Step3Aspects';
import { Step4ThankYou } from './components/Step4ThankYou';
import { Footer } from './components/Footer';
import { useSurvey } from './hooks/useSurvey';

function App() {
    const {
        currentStep,
        surveyData,
        progress,
        isSubmitting,
        setScore,
        setFeedback,
        toggleAspect,
        nextStep,
        submitSurvey,
        canProceed,
        surveyToken,
        tokenValid,
        orderInfo,
    } = useSurvey();

    const renderStep = () => {
        if (surveyToken && tokenValid === null) {
            return (
                <div className="step" style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <h2 className="step__title">Cargando encuesta...</h2>
                </div>
            );
        }

        if (surveyToken && tokenValid === false) {
            return (
                <div className="step" style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <h2 className="step__title step__title--large" style={{ color: 'var(--color-primary)' }}>Encuesta no disponible</h2>
                    <p className="step__subtitle" style={{ fontSize: '15px' }}>
                        Este enlace ya no es válido o la encuesta ya ha sido completada.
                    </p>
                </div>
            );
        }

        switch (currentStep) {
            case 1:
                return (
                    <Step1Rating
                        key="step1"
                        score={surveyData.score}
                        onScoreChange={setScore}
                        onNext={nextStep}
                        canProceed={canProceed}
                        customerName={orderInfo?.customerName}
                    />
                );
            case 2:
                return surveyData.category ? (
                    <Step2Feedback
                        key="step2"
                        category={surveyData.category}
                        feedback={surveyData.feedback}
                        onFeedbackChange={setFeedback}
                        onNext={nextStep}
                    />
                ) : null;
            case 3:
                return (
                    <Step3Aspects
                        key="step3"
                        selectedAspects={surveyData.aspects}
                        onToggleAspect={toggleAspect}
                        onSubmit={submitSurvey}
                        isSubmitting={isSubmitting}
                    />
                );
            case 4:
                return surveyData.category ? (
                    <Step4ThankYou key="step4" category={surveyData.category} />
                ) : null;
            default:
                return null;
        }
    };

    return (
        <div className="app">
            {/* Decorative background blobs */}
            <div className="app__bg-blob app__bg-blob--1" />
            <div className="app__bg-blob app__bg-blob--2" />
            <div className="app__bg-blob app__bg-blob--3" />

            <div className="app__content">
                <Header />
                <ProgressBar currentStep={currentStep} progress={progress} />
                <main>{renderStep()}</main>
                <Footer />
            </div>
        </div>
    );
}

export default App;
