import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Settings } from './schemas/settings.schema';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(Settings.name) private readonly settingsModel: Model<Settings>,
  ) {}

  async getSettings() {
    const settings = await this.settingsModel.findOneAndUpdate(
      { key: 'global' },
      { $setOnInsert: { key: 'global' } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();

    return {
      insta_subs: settings.insta_subs,
      tg_subs: settings.tg_subs,
      tik_tok_subs: settings.tik_tok_subs,
    };
  }

  async getPublicSubscriptionSettings() {
    const settings = await this.settingsModel
      .findOne({ key: 'global' })
      .select('insta_subs tg_subs tik_tok_subs -_id')
      .lean();

    return {
      insta_subs: settings?.insta_subs ?? 0,
      tg_subs: settings?.tg_subs ?? 0,
      tik_tok_subs: settings?.tik_tok_subs ?? 0,
    };
  }

  async updateSettings(data: UpdateSettingsDto) {
    const settings = await this.settingsModel.findOneAndUpdate(
      { key: 'global' },
      {
        $set: {
          insta_subs: data.insta_subs,
          tg_subs: data.tg_subs,
          tik_tok_subs: data.tik_tok_subs,
        },
        $setOnInsert: { key: 'global' },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();

    return {
      insta_subs: settings.insta_subs,
      tg_subs: settings.tg_subs,
      tik_tok_subs: settings.tik_tok_subs,
    };
  }
}
