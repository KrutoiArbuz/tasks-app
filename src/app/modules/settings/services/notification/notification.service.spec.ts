import { TestBed } from '@angular/core/testing';

import { NotificationService } from './notification.service';
import { Auth } from '@angular/fire/auth';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: Auth, useValue: {} }],
    });
    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
