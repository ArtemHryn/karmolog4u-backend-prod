import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Purchase, PurchaseStatus } from 'src/payments/schemas/purchase.schema';
import { ProductService } from 'src/products/product.service';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class AdminPaymentServices {
  constructor(
    @InjectModel(Purchase.name) private purchaseModel: Model<Purchase>,
    private readonly productService: ProductService,
    private readonly mailService: MailService,
  ) {}
  async getAllPayments(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Некоректний ID користувача');
    }
    return await this.purchaseModel
      .find({ userId: id })
      .select(
        'amount status productName rawResponse.processingDate productType createdAt orderReference',
      );
  }
  async declinePayment(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Некоректний ID платежа');
    }

    const purchase = await this.purchaseModel.findOne({
      _id: id,
      status: PurchaseStatus.PENDING,
    });
    if (!purchase) {
      throw new NotFoundException(
        'Платіж не знайдено або покупка вже завершена',
      );
    }
    purchase.status = PurchaseStatus.DECLINED;
    const rawResponse = {
      ...purchase.rawResponse,
      processingDate: Math.floor(Date.now() / 1000),
    };
    purchase.rawResponse = rawResponse;
    const result = await purchase.save();
    return result;
  }

  async resendProductEmail(paymentID: string) {
    if (!Types.ObjectId.isValid(paymentID)) {
      throw new BadRequestException('Некоректний ID платежа');
    }

    const purchase = await this.purchaseModel.findById(paymentID);
    if (!purchase) {
      throw new NotFoundException('Платіж не знайдено');
    }
    if (purchase.status !== PurchaseStatus.APPROVED) {
      throw new BadRequestException(
        'Лист можна повторно надіслати лише для оплаченої покупки',
      );
    }
    if (
      !purchase.productId ||
      purchase.productType === 'GuidesAndBooks' ||
      purchase.productType === 'Gift'
    ) {
      throw new BadRequestException(
        'Для цього типу покупки повторна відправка листа недоступна',
      );
    }

    const now = new Date();
    const cooldownStart = new Date(now.getTime() - 5 * 60 * 1000);
    const lockUntil = new Date(now.getTime() + 2 * 60 * 1000);
    const claimedPurchase = await this.purchaseModel.findOneAndUpdate(
      {
        _id: paymentID,
        status: PurchaseStatus.APPROVED,
        $and: [
          {
            $or: [
              { productEmailSentAt: null },
              { productEmailSentAt: { $lte: cooldownStart } },
            ],
          },
          {
            $or: [
              { productEmailSendingUntil: null },
              { productEmailSendingUntil: { $lte: now } },
            ],
          },
        ],
      },
      { $set: { productEmailSendingUntil: lockUntil } },
      { new: true },
    );

    if (!claimedPurchase) {
      throw new HttpException(
        'Лист уже надсилали протягом останніх 5 хвилин або його відправка триває',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    try {
      const product = await this.productService.getProductDetails(
        claimedPurchase.productId.toString(),
      );
      if (!product?.video?.video) {
        throw new BadRequestException('Для продукту не знайдено відео');
      }
      const videoUrl = `https://youtube.com/watch?v=${product.video.video}${
        product.video.playlist ? `&list=${product.video.playlist}` : ''
      }`;

      await this.mailService.sendEmail(
        claimedPurchase.clientEmail,
        claimedPurchase.productName,
        'purchaseProductNoEmail',
        { videoUrl },
      );

      await this.purchaseModel.updateOne(
        { _id: paymentID, productEmailSendingUntil: lockUntil },
        {
          $set: { productEmailSentAt: new Date() },
          $unset: { productEmailSendingUntil: 1 },
        },
      );
      return { message: 'Лист повторно надіслано' };
    } catch (error) {
      await this.purchaseModel.updateOne(
        { _id: paymentID, productEmailSendingUntil: lockUntil },
        { $unset: { productEmailSendingUntil: 1 } },
      );
      throw error;
    }
  }

  async resendProductEmailByOrder(clientEmail: string, orderId: string) {
    const purchase = await this.purchaseModel.findOne({
      clientEmail,
      orderReference: orderId,
    });
    if (!purchase) {
      throw new NotFoundException('Покупку з такими даними не знайдено');
    }

    return this.resendProductEmail(purchase._id.toString());
  }
}
