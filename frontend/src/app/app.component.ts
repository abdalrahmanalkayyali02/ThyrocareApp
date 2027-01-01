import { Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteSettingsService } from './core/settings/site-settings.service';
import { ToastOutletComponent } from './shared/components/toast-outlet/toast-outlet.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastOutletComponent],
  template: '<router-outlet /><app-toast-outlet />',
})
export class AppComponent {
  constructor() {
    const settings = inject(SiteSettingsService);
    // If this fails the built-in defaults stay on screen.
    afterNextRender(() => void settings.load().catch(() => undefined));
  }
}
