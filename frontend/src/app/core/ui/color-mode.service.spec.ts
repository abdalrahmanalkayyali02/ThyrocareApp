import { TestBed } from '@angular/core/testing';
import { COLOR_MODE_KEY, ColorModeService } from './color-mode.service';

describe('ColorModeService', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    localStorage.removeItem(COLOR_MODE_KEY);
  });

  it('switches the class on <html> and remembers the choice', () => {
    const service = TestBed.inject(ColorModeService);

    service.toggle();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe('dark');

    service.toggle();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(COLOR_MODE_KEY)).toBe('light');
  });
});
