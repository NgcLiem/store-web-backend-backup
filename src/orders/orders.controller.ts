import {
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Query,
    Post,
    Body,
    Put,
    Delete,
    Req,
    UseGuards,
    Patch,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('orders')
export class OrdersController {
    constructor(private readonly service: OrdersService) { }

    @UseGuards(JwtAuthGuard)
    @Post('checkout')
    checkout(@Req() req: any, @Body() body: any) {
        return this.service.checkout(req.user.id, body);
    }
    @Get()
    getAll(
        @Query('user_id') userId?: string,
        @Query('status') status?: string,
    ) {
        const user_id = userId ? Number(userId) : undefined;
        const safeStatus = status === 'all' ? undefined : status;
        return this.service.findAll({ user_id, status: safeStatus });
    }

    // GET /orders/:id  (trả order + items)
    @Get(':id')
    getOne(@Param('id', ParseIntPipe) id: number) {
        return this.service.findOneWithItems(id);
    }

    // POST /orders
    @Post()
    create(@Body() body: any) {
        return this.service.create(body);
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id/cancel')
    cancel(
        @Req() req: any,
        @Param('id', ParseIntPipe) id: number,
    ) {
        // req.user.id lấy từ JwtStrategy
        return this.service.cancelOrder(id, req.user.id);
    }

    // PUT /orders/:id
    @Put(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
        return this.service.update(id, body);
    }

    // DELETE /orders/:id
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.service.remove(id);
    }

}
