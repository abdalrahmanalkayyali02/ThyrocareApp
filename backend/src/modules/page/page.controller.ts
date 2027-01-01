import { Controller, Get, Param, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { searchPageSchema, type SearchPageDto } from './dto/search-page.dto.js';
import { PageService } from './page.service.js';

/** Public website content: published pages only. */
@Public()
@Controller('pages')
export class PageController {
  constructor(private readonly pages: PageService) {}

  @Get()
  findAll() {
    return this.pages.findPublished();
  }

  // Static path first, or ':slug' would take it.
  @Get('search')
  search(@Query({ schema: searchPageSchema }) query: SearchPageDto) {
    return this.pages.search(query.q, query.topic);
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.pages.findPublishedBySlug(slug);
  }
}
