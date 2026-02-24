import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ToolCardComponent } from '../tool-card/tool-card.component';
import { AiTool } from '../../../../core/models/ai-tool.model';
import { AiToolsService } from '../../../../core/services/ai-tools.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ThemeService, Theme } from '../../../../core/services/theme.service';

@Component({
    selector: 'app-tool-list',
    standalone: true,
    imports: [CommonModule, ToolCardComponent, RouterLink], // Added RouterLink
    templateUrl: './tool-list.component.html'
})
export class ToolListComponent implements OnInit {
    tools = signal<AiTool[]>([]);
    isAdmin = signal<boolean>(false);
    isLoading = signal<boolean>(true);
    error = signal<string | null>(null);

    authService = inject(AuthService); // Public for template
    themeService = inject(ThemeService); // Public for template
    private toolsService = inject(AiToolsService);

    categories = ['All', 'Chat', 'Image', 'Video', 'Coding', 'Productivity', 'Marketing', 'Design', 'Other'];
    selectedCategory = signal<string>('All');

    toggleTheme() {
        const current = this.themeService.theme();
        this.themeService.setTheme(current === 'dark' ? 'light' : 'dark');
    }

    ngOnInit() {
        this.loadTools();
        this.checkAdminStatus();

        // Listen to auth state changes and re-check admin status
        this.authService.authState$.subscribe(user => {
            if (user) {
                this.checkAdminStatus();
            } else {
                this.isAdmin.set(false);
            }
        });
    }

    loadTools() {
        this.isLoading.set(true);
        this.error.set(null);
        this.toolsService.getTools().subscribe({
            next: (data) => {
                this.tools.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching tools:', err);
                this.error.set('Failed to load AI tools. Please try again later.');
                this.isLoading.set(false);
            }
        });
    }

    selectCategory(cat: string) {
        this.selectedCategory.set(cat);
    }

    get filteredTools() {
        const cat = this.selectedCategory();
        if (cat === 'All') return this.tools();
        return this.tools().filter(t => t.category === cat);
    }

    checkAdminStatus() {
        if (this.authService.isLoggedIn()) {
            this.toolsService.checkIsAdmin().subscribe({
                next: (isAdm) => this.isAdmin.set(isAdm),
                error: () => this.isAdmin.set(false)
            });
        }
    }
}
