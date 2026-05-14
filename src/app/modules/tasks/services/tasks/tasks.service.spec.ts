import { TestBed } from '@angular/core/testing';

import { TasksService } from './tasks.service';
import { Auth } from '@angular/fire/auth';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: Auth, useValue: {} }],
    });
    service = TestBed.inject(TasksService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
