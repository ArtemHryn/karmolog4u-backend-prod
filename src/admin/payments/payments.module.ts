import { Module } from '@nestjs/common';
import { AdminPaymentsController } from './payments.controller';
import { AdminPaymentServices } from './payments.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Purchase, PurchaseSchema } from 'src/payments/schemas/purchase.schema';
import { ProductModule } from 'src/products/product.module';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [
    ProductModule,
    MailModule,
    MongooseModule.forFeature([
      { name: Purchase.name, schema: PurchaseSchema },
    ]),
  ],
  controllers: [AdminPaymentsController],
  providers: [AdminPaymentServices],
  exports: [AdminPaymentServices],
})
export class AdminPaymentModule {}
