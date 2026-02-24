import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './login.component.html'
})
export class LoginComponent {
    email = '';
    password = '';
    loading = false;
    message = '';
    error = '';

    private authService = inject(AuthService);

    async onSubmit() {
        this.loading = true;
        this.message = '';
        this.error = '';

        try {
            await this.authService.signIn(this.email, this.password);
            this.message = 'התחברות בוצעה בהצלחה!';
        } catch (err: any) {
            this.error = 'שגיאה בהתחברות: ' + err.message;
        } finally {
            this.loading = false;
        }
    }
}
