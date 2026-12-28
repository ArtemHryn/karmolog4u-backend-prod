import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from 'src/common/decorators/isPublic.decorator';
import { SettingsService } from '../admin/settings/settings.service';

@ApiTags('settings')
@Public()
@Controller('settings')
export class PublicSettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('subscriptions')
  @Public()
  @ApiOperation({ summary: 'Get public subscription counts' })
  getSubscriptionSettings() {
    return this.settingsService.getPublicSubscriptionSettings();
  }
}
