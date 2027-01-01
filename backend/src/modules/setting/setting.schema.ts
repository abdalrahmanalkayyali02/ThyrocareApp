import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { AuditedDocument } from '../../core/database/audited.schema.js';
import { DEFAULT_SETTINGS, THEMES } from './setting.defaults.js';

/** One document (key "site"). */
@Schema({ collection: 'settings', timestamps: true })
export class Setting extends AuditedDocument {
  @Prop({ type: String, required: true, unique: true })
  key: string;

  @Prop({ type: String, default: DEFAULT_SETTINGS.siteName })
  siteName: string;

  @Prop({ type: String, default: '' })
  logoUrl: string;

  @Prop({ type: String, enum: THEMES, default: DEFAULT_SETTINGS.theme })
  theme: (typeof THEMES)[number];

  @Prop({ type: String, default: '' })
  siteUrl: string;

  @Prop({ type: Boolean, default: true })
  showQr: boolean;

  @Prop({ type: String, default: DEFAULT_SETTINGS.heroBadge })
  heroBadge: string;

  @Prop({ type: String, default: DEFAULT_SETTINGS.warningTitle })
  warningTitle: string;

  @Prop({ type: String, default: DEFAULT_SETTINGS.warningText })
  warningText: string;

  @Prop({ type: String, default: DEFAULT_SETTINGS.disclaimer })
  disclaimer: string;
}

export const SettingSchema = SchemaFactory.createForClass(Setting);
