import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { DbModule } from '../db/db.module';
import { VouchersModule } from '../vouchers/vouchers.module';

@Module({
  imports: [DbModule, VouchersModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule { }
