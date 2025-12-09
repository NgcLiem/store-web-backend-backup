import { Module } from '@nestjs/common';
import { AddressesService } from './addresses.service';
import { AddressesController } from './addresses.controller';
import { DbModule } from '../db/db.module';

@Module({
    imports: [DbModule],
    providers: [AddressesService],
    controllers: [AddressesController],
})
export class AddressesModule { }
