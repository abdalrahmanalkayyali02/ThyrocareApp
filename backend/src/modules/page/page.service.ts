import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { AuditService } from '../../core/audit/audit.service.js';
import type { CreatePageDto } from './dto/create-page.dto.js';
import type { UpdatePageDto } from './dto/update-page.dto.js';
import { searchPages } from './page-search.js';
import { Page } from './page.schema.js';

const PUBLIC = { deletedAt: null, isPublished: true };
const isDuplicate = (error: unknown) => (error as { code?: number }).code === 11000;

@Injectable()
export class PageService {
  constructor(
    @InjectModel(Page.name) private readonly pages: Model<Page>,
    private readonly audit: AuditService,
  ) {}

  findPublished() {
    return this.pages.find(PUBLIC, 'slug title summary coverImage order -_id').sort({ order: 1 }).lean();
  }

  async findPublishedBySlug(slug: string) {
    const page = await this.pages
      .findOne({ ...PUBLIC, slug }, 'slug title summary body coverImage order updatedAt -_id')
      .lean();
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  // Published text only. The site is small; revisit with a search index if it grows large.
  async search(query: string, topic?: string) {
    const pages = await this.pages.find(PUBLIC, 'slug title body -_id').sort({ order: 1 }).lean();
    return searchPages(pages, query, topic);
  }

  findAll() {
    return this.pages.find({ deletedAt: null }, '-body').sort({ order: 1 }).lean();
  }

  async findById(id: string) {
    const page = isValidObjectId(id) ? await this.pages.findOne({ _id: id, deletedAt: null }).lean() : null;
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async create(actorId: string, input: CreatePageDto) {
    const page = await this.pages
      .create({ ...input, createdBy: actorId, updatedBy: actorId })
      .catch((error: unknown) => {
        if (isDuplicate(error)) throw new ConflictException('This address is already used');
        throw error;
      });
    await this.audit.record({ actorId, action: 'page.created', entity: 'page', entityId: page.id });
    return page.toObject();
  }

  async update(actorId: string, id: string, { version, ...input }: UpdatePageDto) {
    const previous = await this.findById(id);
    const updated = await this.pages
      .findOneAndUpdate(
        // Version in the filter: two admins cannot silently overwrite each other.
        { _id: id, __v: version, deletedAt: null },
        { $set: { ...input, updatedBy: actorId }, $inc: { __v: 1 } },
        { returnDocument: 'after' },
      )
      .lean()
      .catch((error: unknown) => {
        if (isDuplicate(error)) throw new ConflictException('This address is already used');
        throw error;
      });
    if (!updated) throw new ConflictException('Page was changed by someone else. Reload and try again.');
    await this.audit.record({
      actorId,
      action: 'page.updated',
      entity: 'page',
      entityId: id,
      // Previous text, so a bad edit can be recovered.
      metadata: { previous: { title: previous.title, summary: previous.summary, body: previous.body } },
    });
    return updated;
  }

  async remove(actorId: string, id: string) {
    await this.findById(id);
    await this.pages.updateOne(
      { _id: id, deletedAt: null },
      { $set: { deletedAt: new Date(), deletedBy: actorId, updatedBy: actorId } },
    );
    await this.audit.record({ actorId, action: 'page.deleted', entity: 'page', entityId: id });
  }
}
