import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AiToolsService } from '../../../core/services/ai-tools.service';
import { AiTool } from '../../../core/models/ai-tool.model';
import { ToastService } from '../../../core/services/toast.service';

@Component({
    selector: 'app-admin-tool-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './admin-tool-list.component.html'
})
export class AdminToolListComponent implements OnInit {
    tools = signal<AiTool[]>([]);
    private toolsService = inject(AiToolsService);
    private toastService = inject(ToastService);

    ngOnInit() {
        this.loadTools();
    }

    loadTools() {
        this.toolsService.getTools().subscribe(data => {
            this.tools.set(data);
        });
    }

    deleteTool(tool: AiTool) {
        if (confirm(`האם אתה בטוח שברצונך למחוק את "${tool.name}"? פעולה זו בלתי הפיכה!`)) {
            this.toolsService.deleteTool(tool.id).subscribe({
                next: () => {
                    this.toastService.success('הכלי נמחק בהצלחה');
                    this.loadTools(); // Reload list after delete
                },
                error: (error) => {
                    console.error('Error deleting tool:', error);
                    this.toastService.error('שגיאה במחיקת הכלי');
                }
            });
        }
    }

    getCategoryDisplay(category: string): string {
        const mapping: Record<string, string> = {
            'Chat': 'צ\'אט',
            'Image': 'תמונות',
            'Video': 'וידאו',
            'Coding': 'תכנות',
            'Productivity': 'פרודוקטיביות',
            'Marketing': 'שיווק',
            'Design': 'עיצוב',
            'Other': 'אחר'
        };
        return mapping[category] || category;
    }

    getPricingDisplay(pricing: string): string {
        const mapping: Record<string, string> = {
            'Free': 'חינם',
            'Freemium': 'פרימיום חינמי',
            'Paid': 'בתשלום',
            'Trial': 'ניסיון'
        };
        return mapping[pricing] || pricing;
    }
}
