import { Injectable, inject } from '@angular/core';
import type { AdminPage, PageInput } from '../../../core/content/page.model';
import { ApiClientService } from '../../../core/http/api-client.service';

@Injectable({ providedIn: 'root' })
export class AdminPageApi {
  private readonly api = inject(ApiClientService);

  list() {
    return this.api.get<AdminPage[]>('/admin/pages');
  }

  get(id: string) {
    return this.api.get<AdminPage>(`/admin/pages/${id}`);
  }

  create(page: PageInput) {
    return this.api.post<AdminPage>('/admin/pages', page);
  }

  update(id: string, page: PageInput & { version: number }) {
    return this.api.put<AdminPage>(`/admin/pages/${id}`, page);
  }

  remove(id: string) {
    return this.api.delete<void>(`/admin/pages/${id}`);
  }

  upload(file: File) {
    const form = new FormData();
    form.append('file', file);
    return this.api.post<{ url: string }>('/admin/media', form);
  }
}
