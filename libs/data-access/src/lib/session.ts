import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { map, tap, type Observable } from 'rxjs';
import type { User } from './models';

const STORAGE_KEY = 'gearbox.session';

interface SessionState {
  token: string;
  user: User;
}

function read(): SessionState | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }
}

/** Who is signed in. The token lives in localStorage, so a reload keeps the session. */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly http = inject(HttpClient);
  private readonly state = signal<SessionState | null>(read());

  readonly user = computed(() => this.state()?.user ?? null);
  readonly token = computed(() => this.state()?.token ?? null);
  readonly isLoggedIn = computed(() => this.state() !== null);
  readonly isAdmin = computed(() => this.state()?.user.role === 'admin');

  login(username: string, password: string): Observable<User> {
    return this.http
      .post<SessionState>('/api/auth/login', { username, password })
      .pipe(
        tap((state) => {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          this.state.set(state);
        }),
        map((state) => state.user),
      );
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.state.set(null);
  }
}
