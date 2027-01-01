import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AuditedDocument } from '../../core/database/audited.schema.js';

@Schema({ _id: false })
export class PageImage {
  @Prop({ type: String, required: true })
  url: string;

  @Prop({ type: String, default: '' })
  alt: string;
}

const PageImageSchema = SchemaFactory.createForClass(PageImage);

@Schema({ collection: 'pages', timestamps: true })
export class Page extends AuditedDocument {
  @Prop({ type: String, required: true })
  slug: string;

  @Prop({ type: String, required: true, trim: true })
  title: string;

  @Prop({ type: String, default: '' })
  summary: string;

  /** Markdown. The web app sanitizes it when rendering. */
  @Prop({ type: String, default: '' })
  body: string;

  @Prop({ type: PageImageSchema, default: null })
  coverImage: PageImage | null;

  @Prop({ type: Number, default: 0 })
  order: number;

  @Prop({ type: Boolean, default: true })
  isPublished: boolean;
}

export const PageSchema = SchemaFactory.createForClass(Page);
PageSchema.index({ slug: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
PageSchema.index({ deletedAt: 1, isPublished: 1, order: 1 });
