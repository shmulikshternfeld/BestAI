import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AiTool } from '../models/ai-tool.model';

@Injectable({
    providedIn: 'root'
})
export class AiToolsService {
    private http = inject(HttpClient);
    private apiUrl = environment.apiUrl + '/AiTools';

    getTools(category?: string, pricing?: string, minHebrewRating?: number): Observable<AiTool[]> {
        let params = new HttpParams();
        if (category) params = params.set('category', category);
        if (pricing) params = params.set('pricing', pricing);
        if (minHebrewRating) params = params.set('minHebrewRating', minHebrewRating);

        return this.http.get<AiTool[]>(this.apiUrl, { params });
    }

    getToolBySlug(slug: string): Observable<AiTool> {
        return this.http.get<AiTool>(`${this.apiUrl}/${slug}`);
    }

    createTool(tool: Partial<AiTool>): Observable<AiTool> {
        return this.http.post<AiTool>(this.apiUrl, tool, { headers: this.getAuthHeaders() });
    }

    checkIsAdmin(): Observable<boolean> {
        return this.http.get<boolean>(`${this.apiUrl}/is-admin`, { headers: this.getAuthHeaders() });
    }

    getToolById(id: string): Observable<AiTool> {
        return this.http.get<AiTool>(`${this.apiUrl}/by-id/${id}`);
    }

    updateTool(id: string, tool: Partial<AiTool>): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/${id}`, tool, { headers: this.getAuthHeaders() });
    }

    deleteTool(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`, { headers: this.getAuthHeaders() });
    }

    private getAuthHeaders(): { [header: string]: string | string[] } {
        if (typeof window === 'undefined') return {};

        try {
            //  Supabase stores auth in format: sb-[project-ref]-auth-token
            const authKey = Object.keys(localStorage).find(key => key.startsWith('sb-') && key.endsWith('-auth-token'));
            if (!authKey) return {};

            const authData = localStorage.getItem(authKey);
            if (!authData) return {};

            const session = JSON.parse(authData);
            const token = session?.access_token;
            return token ? { Authorization: `Bearer ${token}` } : {};
        } catch {
            return {};
        }
    }
}
