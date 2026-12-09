import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Session } from './session';

describe('Session', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('keeps the token in localStorage after login', () => {
    const session = TestBed.inject(Session);
    session.login('admin', 'admin').subscribe();
    TestBed.inject(HttpTestingController)
      .expectOne('/api/auth/login')
      .flush({
        token: 'token-admin',
        user: { username: 'admin', role: 'admin' },
      });

    expect(session.isAdmin()).toBe(true);
    expect(localStorage.getItem('gearbox.session')).toContain('token-admin');
  });
});
