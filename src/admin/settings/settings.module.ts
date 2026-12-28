import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
import { Settings, SettingsSchema } from './schemas/settings.schema';
import { AdminPaymentModule } from '../payments/payments.module';
import { PublicSettingsController } from '../../settings/public-settings.controller';

@Module({
  imports: [
    AdminPaymentModule,
    MongooseModule.forFeature([
      { name: Settings.name, schema: SettingsSchema },
    ]),
  ],
  controllers: [SettingsController, PublicSettingsController],
  providers: [SettingsService],
})
export class SettingsModule {}
