import { Module } from '@nestjs/common';
import { VouchersService } from './vouchers.service';
import { VouchersController } from './vouchers.controller';
import { DbModule } from '../db/db.module';

@Module({
    imports: [DbModule],
    providers: [VouchersService],
    controllers: [VouchersController],
    exports: [VouchersService],
})
export class VouchersModule { }
