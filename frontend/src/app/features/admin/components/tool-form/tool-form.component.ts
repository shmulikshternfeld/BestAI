import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AiToolsService } from '../../../../core/services/ai-tools.service';
import { Router } from '@angular/router';
import { QuillModule } from 'ngx-quill';
import { ToastService } from '../../../../core/services/toast.service';
@Component({
    selector: 'app-tool-form',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, QuillModule],
    templateUrl: './tool-form.component.html'
})
export class ToolFormComponent implements OnInit {
    form: FormGroup;
    private toolsService = inject(AiToolsService);
    private router = inject(Router);
    private toastService = inject(ToastService);

    constructor(private fb: FormBuilder) {
        this.form = this.fb.group({
            name: ['', Validators.required],
            slug: ['', Validators.required],
            category: ['Chat', Validators.required],
            pricingModel: ['Freemium', Validators.required],
            shortDescription: ['', [Validators.required, Validators.maxLength(150)]],
            fullReview: [''],
            usageGuide: [''],
            youTubeVideoUrl: [''],
            imageUrl: [''],
            affiliateUrl: [''],
            isRecommended: [false],
            globalRating: [5, [Validators.min(1), Validators.max(5)]],
            hebrewSupportRating: [5, [Validators.min(1), Validators.max(5)]],
            price: [null],
            currency: ['USD']
        });
    }

    ngOnInit() {
        this.form.get('name')?.valueChanges.subscribe(name => {
            if (name && !this.form.get('slug')?.dirty) {
                const slug = this.generateSlug(name);
                this.form.patchValue({ slug });
            }
        });

        this.form.get('youtubeUrl')?.valueChanges.subscribe(url => {
            const videoId = this.extractVideoId(url);
            if (videoId) {
                this.form.patchValue({ videoId });
            }
        });
    }

    generateSlug(text: string): string {
        return text.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
    }

    extractVideoId(url: string): string | null {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    }

    onSubmit() {
        if (this.form.valid) {
            const toolData = this.form.getRawValue();
            // Map youtube URL/ID correctly if needed, here we just used reactive binding
            if (toolData.videoId) toolData.youTubeVideoUrl = `https://www.youtube.com/embed/${toolData.videoId}`;

            this.toolsService.createTool(toolData).subscribe({
                next: () => {
                    this.toastService.success('הכלי נוצר בהצלחה!');
                    this.router.navigate(['/']);
                },
                error: (err) => this.toastService.error('שגיאה ביצירת הכלי: ' + err.message)
            });
        }
    }
}
