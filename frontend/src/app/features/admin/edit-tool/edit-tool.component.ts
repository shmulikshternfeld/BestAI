import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AiToolsService } from '../../../core/services/ai-tools.service';
import { QuillModule } from 'ngx-quill';
import { ToastService } from '../../../core/services/toast.service';
@Component({
    selector: 'app-edit-tool',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, QuillModule],
    templateUrl: './edit-tool.component.html'
})
export class EditToolComponent implements OnInit {
    toolForm: FormGroup;
    isSubmitting = false;
    private fb = inject(FormBuilder);
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private toolsService = inject(AiToolsService);
    private toastService = inject(ToastService);
    private toolId: string = '';

    categories = ['Chat', 'Image', 'Video', 'Coding', 'Productivity', 'Marketing', 'Design', 'Other'];
    pricingModels = ['Free', 'Freemium', 'Paid', 'Trial'];
    currencies = ['USD', 'ILS'];

    constructor() {
        this.toolForm = this.fb.group({
            id: [''],
            name: ['', [Validators.required, Validators.maxLength(200)]],
            slug: ['', [Validators.required, Validators.maxLength(200)]],
            shortDescription: ['', [Validators.maxLength(150)]],
            fullReview: [''],
            globalRating: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
            hebrewSupportRating: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
            pricingModel: ['Free', Validators.required],
            category: ['Other', Validators.required],
            usageGuide: [''],
            youTubeVideoUrl: [''],
            affiliateUrl: [''],
            imageUrl: [''],
            isRecommended: [false],
            price: [null],
            currency: ['USD']
        });
    }

    ngOnInit() {
        this.toolId = this.route.snapshot.params['id'];
        if (!this.toolId) {
            this.router.navigate(['/admin/manage']);
            return;
        }

        // Load existing tool data
        this.toolsService.getToolById(this.toolId).subscribe({
            next: (tool) => {
                this.toolForm.patchValue(tool);
            },
            error: (error) => {
                console.error('Error loading tool:', error);
                this.toastService.error('שגיאה בטעינת הכלי');
                this.router.navigate(['/admin/manage']);
            }
        });
    }

    onSubmit() {
        if (this.toolForm.invalid) {
            this.toastService.error('אנא מלא את כל השדות הנדרשים');
            return;
        }

        this.isSubmitting = true;
        const toolData = this.toolForm.value;

        this.toolsService.updateTool(this.toolId, toolData).subscribe({
            next: () => {
                this.toastService.success('הכלי עודכן בהצלחה!');
                this.router.navigate(['/admin/manage']);
            },
            error: (error) => {
                console.error('Error updating tool:', error);
                this.toastService.error('שגיאה בעדכון הכלי');
                this.isSubmitting = false;
            }
        });
    }

    cancel() {
        this.router.navigate(['/admin/manage']);
    }
}
