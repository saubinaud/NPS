export type NpsCategory = 'promoter' | 'passive' | 'detractor';

export interface SurveyData {
    score: number | null;
    feedback: string;
    aspects: string[];
    category: NpsCategory | null;
}

export interface AspectOption {
    id: string;
    label: string;
    icon: string;
}

export const ASPECT_OPTIONS: AspectOption[] = [
    { id: 'calidad', label: 'Calidad', icon: '🏆' },
    { id: 'tiempo', label: 'Tiempo', icon: '⏱️' },
    { id: 'atencion', label: 'Atención', icon: '🎧' },
    { id: 'precio', label: 'Precio', icon: '🏷️' },
    { id: 'empaque', label: 'Empaque', icon: '📦' },
];

export const TOTAL_STEPS = 4;

export function getCategory(score: number): NpsCategory {
    if (score >= 9) return 'promoter';
    if (score >= 7) return 'passive';
    return 'detractor';
}

export interface Step2Config {
    title: string;
    subtitle: string;
    placeholder: string;
}

export function getStep2Config(category: NpsCategory): Step2Config {
    switch (category) {
        case 'promoter':
            return {
                title: '¡Nos alegra que hayas tenido una gran experiencia!',
                subtitle: 'Tu opinión nos ayuda a seguir creciendo.',
                placeholder: 'Escribe tu opinión aquí...',
            };
        case 'passive':
            return {
                title: '¿Qué crees que nos falta para que tu experiencia sea de 10?',
                subtitle: 'Tu opinión es muy valiosa para ayudarnos a mejorar.',
                placeholder: 'Escribe tu comentario aquí...',
            };
        case 'detractor':
            return {
                title: 'Lamentamos no haber cumplido tus expectativas',
                subtitle: '¿Qué podríamos mejorar para ofrecerte una mejor experiencia?',
                placeholder: 'Escribe tu opinión aquí...',
            };
    }
}
