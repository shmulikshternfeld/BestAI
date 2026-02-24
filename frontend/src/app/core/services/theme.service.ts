import { Injectable, signal, effect, inject, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

export type Theme = 'dark' | 'light' | 'system';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private document = inject(DOCUMENT);
    private platformId = inject(PLATFORM_ID);

    // Signal to hold the current theme state
    readonly theme = signal<Theme>('system');

    constructor() {
        if (isPlatformBrowser(this.platformId)) {
            // 1. Recover saved preference
            const saved = localStorage.getItem('theme') as Theme;
            if (saved && ['dark', 'light', 'system'].includes(saved)) {
                this.theme.set(saved);
            }

            // 2. Apply theme whenever it changes
            effect(() => {
                const currentTheme = this.theme();
                localStorage.setItem('theme', currentTheme);
                this.applyTheme(currentTheme);
            });

            // 3. Listen for system changes if in system mode
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
                if (this.theme() === 'system') {
                    this.applyTheme('system');
                }
            });
        }
    }

    setTheme(newTheme: Theme) {
        this.theme.set(newTheme);
    }

    private applyTheme(theme: Theme) {
        const root = this.document.documentElement;
        let isDark = false;

        if (theme === 'system') {
            isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        } else {
            isDark = theme === 'dark';
        }

        if (isDark) {
            root.classList.add('dark');
            root.setAttribute('data-theme', 'dark');
        } else {
            root.classList.remove('dark');
            root.setAttribute('data-theme', 'light');
        }
    }
}
