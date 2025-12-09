import { Module } from '@nestjs/common';
import { PaymentMethodsService } from './payment-method.service';
import { PaymentMethodsController } from './payment-method.controller';
import { DbModule } from '../db/db.module';

@Module({
    imports: [DbModule],
    providers: [PaymentMethodsService],
    controllers: [PaymentMethodsController],
})
export class PaymentMethodsModule { }
