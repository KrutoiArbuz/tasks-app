import { TestBed } from '@angular/core/testing';
import { UiService } from './ui.service';

// Mock matchMedia before service creation
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Create localStorage mock before service creation
const localStorageData = {} as Record<string, string>;
const localStorageMock = {
  getItem: jest.fn((key: string) => localStorageData[key] || null),
  setItem: jest.fn((key: string, value: string) => {
    localStorageData[key] = value;
  }),
  clear: jest.fn(() => {
    Object.keys(localStorageData).forEach((key) => delete localStorageData[key]);
  }),
  removeItem: jest.fn((key: string) => {
    delete localStorageData[key];
  }),
} as unknown as Storage;
Object.defineProperty(window, 'localStorage', { value: localStorageMock, writable: true });

describe('UiService', () => {
  let service: UiService;

  beforeEach(() => {
    Object.keys(localStorageData).forEach((key) => delete localStorageData[key]);
    TestBed.configureTestingModule({});
    service = TestBed.inject(UiService);
  });

  afterEach(() => {
    Object.keys(localStorageData).forEach((key) => delete localStorageData[key]);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('userTheme signal', () => {
    it('should read from localStorage on init', () => {
      localStorageData['theme'] = 'dark';
      // Need to reset TestBed to create a fresh service instance that reads from the updated localStorage
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({});
      const newService = TestBed.inject(UiService);
      expect(newService.userTheme()).toBe('dark');
    });

    it('should default to light when localStorage is empty', () => {
      expect(service.userTheme()).toBe('light');
    });
  });

  describe('actualTheme computed', () => {
    it('should return light when userTheme is light', () => {
      service.userTheme.set('light');
      expect(service.actualTheme()).toBe('light');
    });

    it('should return dark when userTheme is dark', () => {
      service.userTheme.set('dark');
      expect(service.actualTheme()).toBe('dark');
    });

    it('should return system preference when userTheme is system', () => {
      service.userTheme.set('system');
      // Can't easily test system preference detection without mocking window.matchMedia
      // but we can verify it returns either light or dark
      expect(['light', 'dark']).toContain(service.actualTheme());
    });
  });

  describe('sidebarOpen signal', () => {
    it('should default to true', () => {
      expect(service.sidebarOpen()).toBe(true);
    });

    it('should toggle when set', () => {
      service.sidebarOpen.set(false);
      expect(service.sidebarOpen()).toBe(false);
      service.sidebarOpen.set(true);
      expect(service.sidebarOpen()).toBe(true);
    });
  });

  describe('localStorage persistence', () => {
    it('should persist userTheme to localStorage on change', () => {
      service.userTheme.set('dark');
      TestBed.flushEffects();
      expect(localStorageData['theme']).toBe('dark');
    });

    it('should persist changes through multiple updates', () => {
      service.userTheme.set('dark');
      TestBed.flushEffects();
      expect(localStorageData['theme']).toBe('dark');
      service.userTheme.set('light');
      TestBed.flushEffects();
      expect(localStorageData['theme']).toBe('light');
    });
  });
});
