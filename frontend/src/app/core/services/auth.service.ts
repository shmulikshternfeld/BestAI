import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private supabase!: SupabaseClient;
    private router = inject(Router);
    private platformId = inject(PLATFORM_ID);

    currentUser = signal<User | null>(null);

    // Observable for reactive auth state changes
    private authStateSubject = new BehaviorSubject<User | null>(null);
    authState$ = this.authStateSubject.asObservable();

    // Computed signal to easily check if logged in
    isLoggedIn = computed(() => !!this.currentUser());

    constructor() {
        // Only initialize Supabase client in the browser to avoid SSR issues with localStorage
        if (isPlatformBrowser(this.platformId)) {
            this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);

            // Check active session
            this.supabase.auth.getSession().then(({ data: { session } }) => {
                const user = session?.user ?? null;
                this.currentUser.set(user);
                this.authStateSubject.next(user);
            });

            // Listen for auth changes
            this.supabase.auth.onAuthStateChange((_event, session) => {
                const user = session?.user ?? null;
                this.currentUser.set(user);
                this.authStateSubject.next(user);
            });
        }
    }

    async signIn(email: string, password?: string) {
        // Authenticate with Supabase (Password required for admin)
        if (!password) {
            throw new Error('Password is required');
        }

        const { error } = await this.supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        this.router.navigate(['/admin/add']);
    }

    async signOut() {
        await this.supabase.auth.signOut();
        this.router.navigate(['/']);
    }

    get session() {
        return this.supabase?.auth.getSession();
    }
}
