import { Component, Input } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AiTool } from '../../../../core/models/ai-tool.model';

@Component({
    selector: 'app-tool-card',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './tool-card.component.html'
})
export class ToolCardComponent {
    @Input({ required: true }) tool!: AiTool;

    getStars(rating: number): number[] {
        return Array(Math.round(rating)).fill(0);
    }

    getEmptyStars(rating: number): number[] {
        return Array(5 - Math.round(rating)).fill(0);
    }
}
