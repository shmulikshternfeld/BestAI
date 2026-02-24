import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.isLoggedIn()) {
        return true;
    }

    // Check session async if not loaded yet
    return authService.session.then(({ data: { session } }) => {
        if (session) {
            return true;
        }
        return router.createUrlTree(['/login']);
    });
};
