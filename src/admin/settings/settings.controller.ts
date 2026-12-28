import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from 'src/role/role.enum';
import { Roles } from 'src/role/roles.decorator';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { SettingsService } from './settings.service';
import { ResendEmailDto } from '../payments/dto/resend-email.dto';
import { AdminPaymentServices } from '../payments/payments.service';

@ApiBearerAuth()
@ApiTags('admin-settings')
@Roles(Role.Admin)
@Controller('admin/settings')
export class SettingsController {
  constructor(
    private readonly settingsService: SettingsService,
    private readonly adminPaymentService: AdminPaymentServices,
  ) {}

  @Get()
  getSettings() {
    return this.settingsService.getSettings();
  }

  @Put()
  updateSettings(@Body() data: UpdateSettingsDto) {
    return this.settingsService.updateSettings(data);
  }

  @Post('resend-product-email')
  resendProductEmail(@Body() data: ResendEmailDto) {
    return this.adminPaymentService.resendProductEmailByOrder(
      data.clientEmail,
      data.order_id,
    );
  }
}
