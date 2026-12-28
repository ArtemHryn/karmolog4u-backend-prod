import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SettingsDocument = HydratedDocument<Settings>;

@Schema({ timestamps: true, versionKey: false })
export class Settings {
  @Prop({ type: String, unique: true, default: 'global' })
  key: string;

  @Prop({ type: Number, default: 0, min: 0 })
  insta_subs: number;

  @Prop({ type: Number, default: 0, min: 0 })
  tg_subs: number;

  @Prop({ type: Number, default: 0, min: 0 })
  tik_tok_subs: number;
}

export const SettingsSchema = SchemaFactory.createForClass(Settings);
