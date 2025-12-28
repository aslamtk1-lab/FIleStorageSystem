import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, map, tap } from 'rxjs';

interface LoginResponse {
  token: string;
  role: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly baseUrl = 'http://localhost:5046/api/auth'; 

  private tokenSubject = new BehaviorSubject<string | null>(null);
  token$ = this.tokenSubject.asObservable();

  private roleSubject = new BehaviorSubject<string | null>(null);
  role$ = this.roleSubject.asObservable();

  constructor(private http: HttpClient) {
    const storedToken = localStorage.getItem('auth_token');
    const storedRole = localStorage.getItem('auth_role');

    if (storedToken) {
      this.tokenSubject.next(storedToken);
    }
    if (storedRole) {
      this.roleSubject.next(storedRole);
    }
  }

  get token(): string | null {
    return this.tokenSubject.value;
  }

  get role(): string | null {
    return this.roleSubject.value;
  }

  get isLoggedIn(): boolean {
    return !!this.tokenSubject.value;
  }

  get isLoggedIn$() {
    return this.token$.pipe(map((t) => !!t));
  }

  login(username: string, password: string) {
    return this.http
      .post<LoginResponse>(`${this.baseUrl}/login`, { username, password })
      .pipe(
        tap((res) => {
          this.tokenSubject.next(res.token);
          this.roleSubject.next(res.role);

          localStorage.setItem('auth_token', res.token);
          localStorage.setItem('auth_role', res.role);
        })
      );
  }

  logout(): void {
    this.tokenSubject.next(null);
    this.roleSubject.next(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_role');
  }
}
