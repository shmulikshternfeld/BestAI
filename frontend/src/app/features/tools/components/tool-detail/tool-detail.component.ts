import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AiToolsService } from '../../../../core/services/ai-tools.service';
import { AiTool } from '../../../../core/models/ai-tool.model';
import { SafeHtmlPipe } from '../../../../shared/pipes/safe-html.pipe';

@Component({
    selector: 'app-tool-detail',
    standalone: true,
    imports: [CommonModule, RouterLink, SafeHtmlPipe],
    templateUrl: './tool-detail.component.html',
})
export class ToolDetailComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private toolsService = inject(AiToolsService);

    tool = signal<AiTool | null>(null);
    isLoading = signal<boolean>(true);
    error = signal<string | null>(null);

    ngOnInit(): void {
        const slug = this.route.snapshot.paramMap.get('slug');
        if (slug) {
            this.loadToolDetails(slug);
        } else {
            this.error.set('כלי לא נמצא');
            this.isLoading.set(false);
        }
    }

    loadToolDetails(slug: string) {
        this.isLoading.set(true);
        this.error.set(null);
        this.toolsService.getToolBySlug(slug).subscribe({
            next: (data) => {
                this.tool.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching tool details:', err);
                this.error.set('שגיאה בטעינת פרטי הכלי.');
                this.isLoading.set(false);
            }
        });
    }

    getStars(rating: number): number[] {
        return Array(Math.floor(rating)).fill(0);
    }

    getEmptyStars(rating: number): number[] {
        return Array(5 - Math.floor(rating)).fill(0);
    }
}
