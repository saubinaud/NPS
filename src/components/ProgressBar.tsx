import './ProgressBar.css';

interface ProgressBarProps {
    currentStep: number;
    progress: number;
}

export function ProgressBar({ currentStep, progress }: ProgressBarProps) {
    return (
        <div className="progress" id="progress-bar">
            <div className="progress__header">
                <span className="progress__step">PASO {currentStep}</span>
                <span className="progress__percentage">{progress}%</span>
            </div>
            <div className="progress__track">
                <div
                    className="progress__fill"
                    style={{ width: `${progress}%` }}
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                />
            </div>
        </div>
    );
}
