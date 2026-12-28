import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminPaymentServices } from './payments.service';
import { Roles } from 'src/role/roles.decorator';
import { Role } from 'src/role/role.enum';
import { ResendEmailDto } from './dto/resend-email.dto';

@ApiBearerAuth()
@ApiTags('admin-payments')
@Controller('admin/payments')
export class AdminPaymentsController {
  constructor(private readonly adminPaymentService: AdminPaymentServices) {}
  @Get('get/:id')
  async getAllPayments(@Param('id') id: string) {
    return await this.adminPaymentService.getAllPayments(id);
  }
  @Roles(Role.Admin)
  @Patch('decline/:id')
  async declinePayment(@Param('id') id: string) {
    return this.adminPaymentService.declinePayment(id);
  }

  @Roles(Role.Admin)
  @Post('resend-product-email')
  async resendProductEmailByOrder(@Body() data: ResendEmailDto) {
    return this.adminPaymentService.resendProductEmailByOrder(
      data.clientEmail,
      data.order_id,
    );
  }

  @Roles(Role.Admin)
  @Post('resend-product-email/:paymentID')
  async resendProductEmail(@Param('paymentID') paymentID: string) {
    return this.adminPaymentService.resendProductEmail(paymentID);
  }
}
