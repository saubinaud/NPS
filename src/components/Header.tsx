import logoSvg from '../assets/unaluka-logo.svg';
import './Header.css';

export function Header() {
    return (
        <header className="header" id="header">
            <div className="header__container">
                <div className="header__logo">
                    <img
                        src={logoSvg}
                        alt="Unaluka"
                        className="header__logo-img"
                    />
                </div>
            </div>
        </header>
    );
}
