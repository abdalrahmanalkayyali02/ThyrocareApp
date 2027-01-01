import { Injectable, inject } from '@angular/core';
import type { PageSummary, PublicPage } from '../../../core/content/page.model';
import type { SearchResponse } from '../../../core/content/search';
import { ApiClientService } from '../../../core/http/api-client.service';

@Injectable({ providedIn: 'root' })
export class PageApi {
  private readonly api = inject(ApiClientService);

  list() {
    return this.api.get<PageSummary[]>('/pages');
  }

  search(q: string, topic = '') {
    const params = new URLSearchParams({ q, ...(topic ? { topic } : {}) });
    return this.api.get<SearchResponse>(`/pages/search?${params}`);
  }

  bySlug(slug: string) {
    return this.api.get<PublicPage>(`/pages/${encodeURIComponent(slug)}`);
  }
}
