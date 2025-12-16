import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    ParseIntPipe,
    Delete,
    UseGuards,
    Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CartService } from './cart.service';

@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
    constructor(private readonly service: CartService) { }

    // GET /cart  -> lấy giỏ của chính mình
    @Get()
    getMyCart(@Req() req: any) {
        return this.service.getCart(req.user.id);
    }

    // POST /cart/items -> thêm sản phẩm vào giỏ
    @Post('items')
    addItem(@Req() req: any, @Body() body: any) {
        return this.service.addItem(req.user.id, body);
    }

    // PATCH /cart/items/:id -> cập nhật qty/size (id = cart_item_id)
    @Patch('items/:id')
    updateItem(
        @Req() req: any,
        @Param('id', ParseIntPipe) id: number,
        @Body() body: any,
    ) {
        return this.service.updateItem(req.user.id, id, body);
    }

    // DELETE /cart/items/:id -> xoá 1 item
    @Delete('items/:id')
    removeItem(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
        return this.service.removeItem(req.user.id, id);
    }

    // DELETE /cart/clear -> xoá toàn bộ
    @Delete('clear')
    clearMyCart(@Req() req: any) {
        return this.service.clearUserCart(req.user.id);
    }
}
