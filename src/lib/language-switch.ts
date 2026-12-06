type Language = 'en' | 'pt';

const languageStorageKey = 'acjr-language';

export function setupLanguageSwitch() {
    const languageButtons = document.querySelectorAll<HTMLButtonElement>('[data-language-button]');
    const localizedContent = document.querySelectorAll<HTMLElement>('[data-language]');
    const languageNavigation = document.querySelector<HTMLElement>('[data-language-nav]');
    const siteNavigation = document.querySelector<HTMLElement>('[data-site-nav]');
    const siteBrand = document.querySelector<HTMLAnchorElement>('[data-site-brand]');
    const socialNavigation = document.querySelector<HTMLElement>('[data-social-nav]');
    const portrait = document.querySelector<HTMLImageElement>('[data-portrait]');

    function setLanguage(language: Language) {
        document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en';
        localizedContent.forEach((element) => {
            element.hidden = element.dataset.language !== language;
        });
        languageButtons.forEach((button) => {
            button.setAttribute('aria-pressed', String(button.dataset.languageButton === language));
        });
        languageNavigation?.setAttribute(
            'aria-label',
            language === 'pt' ? 'Seleção de idioma' : 'Language selection',
        );
        siteNavigation?.setAttribute(
            'aria-label',
            language === 'pt' ? 'Navegação principal' : 'Primary navigation',
        );
        siteBrand?.setAttribute(
            'aria-label',
            language === 'pt' ? 'AC.JR. — página inicial' : 'AC.JR. — home',
        );
        socialNavigation?.setAttribute(
            'aria-label',
            language === 'pt' ? 'Redes sociais' : 'Social links',
        );
        if (portrait) {
            portrait.alt = portrait.dataset[language === 'pt' ? 'altPt' : 'altEn'] ?? '';
        }

        try {
            localStorage.setItem(languageStorageKey, language);
        } catch {
            // Language selection still works when storage is unavailable.
        }
    }

    languageButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const language = button.dataset.languageButton;
            if (language === 'en' || language === 'pt') setLanguage(language);
        });
    });

    portrait?.addEventListener(
        'error',
        () => {
            portrait.hidden = true;
        },
        { once: true },
    );

    let initialLanguage: Language = 'en';
    try {
        if (localStorage.getItem(languageStorageKey) === 'pt') {
            initialLanguage = 'pt';
        }
    } catch {
        // English remains the default when storage is unavailable.
    }
    setLanguage(initialLanguage);
}
