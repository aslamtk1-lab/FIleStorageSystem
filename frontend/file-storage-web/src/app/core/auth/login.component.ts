import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from './auth.service';
import { Observable } from 'rxjs';
import { ToastService } from '../../shared/notifications/toast.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
    username = '';
    password = '';
    error: string | null = null;
    loading = false;

    isLoggedIn$: Observable<boolean>;
    role$: Observable<string | null>;

    constructor(public auth: AuthService, private toast: ToastService) {
        this.isLoggedIn$ = this.auth.isLoggedIn$;
        this.role$ = this.auth.role$;
    }

    onSubmit(): void {
        this.error = null;

        if (!this.username || !this.password) {
            this.error = 'Username and password are required.';
            this.toast.error('Username and password are required.');
            return;
        }

        this.loading = true;
        this.auth.login(this.username, this.password).subscribe({
            next: () => {
                this.loading = false;
                this.password = '';
                this.toast.success('Logged in successfully.');
            },
            error: (err) => {
                console.error(err);
                this.error = 'Login failed.';
                this.loading = false;
                this.toast.error('Login failed.');
            },
        });
    }

    onLogout(): void {
        this.auth.logout();
    }
}
