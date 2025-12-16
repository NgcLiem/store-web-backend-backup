import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DbService } from '../db/db.service';

@Injectable()
export class CartService {
    constructor(private readonly db: DbService) { }

    private async ensureCart(user_id: number): Promise<number> {
        const carts = await this.db.query<any>(
            'SELECT id FROM carts WHERE user_id = ? LIMIT 1',
            [user_id],
        );
        if (carts.length > 0) return carts[0].id;

        const result: any = await this.db.query(
            'INSERT INTO carts (user_id) VALUES (?)',
            [user_id],
        );
        return result.insertId;
    }

    async getCart(user_id: number) {
        if (!user_id) throw new BadRequestException('Thiếu user_id');

        const cartId = await this.ensureCart(user_id);

        const items = await this.db.query<any>(
            `
      SELECT 
        ci.id AS cart_item_id,
        ci.product_id,
        ci.quantity,
        ci.size,
        p.name,
        p.price,
        p.image_url
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.cart_id = ?
      ORDER BY ci.id DESC
      `,
            [cartId],
        );

        const sub_total = items.reduce((sum, it) => sum + Number(it.price) * Number(it.quantity), 0);

        return {
            cart_id: cartId,
            items,
            sub_total,
        };
    }

    async addItem(user_id: number, dto: any) {
        const { product_id, quantity = 1, size = null } = dto;
        const pid = Number(product_id);
        const qty = Number(quantity);

        if (!pid) throw new BadRequestException('Thiếu product_id');
        if (!qty || qty < 1) throw new BadRequestException('Số lượng không hợp lệ');

        const cartId = await this.ensureCart(user_id);

        // Nếu cùng product + size -> cộng dồn (chuẩn production)
        const existed = await this.db.query<any>(
            `SELECT id, quantity FROM cart_items WHERE cart_id=? AND product_id=? AND (size <=> ?) LIMIT 1`,
            [cartId, pid, size],
        );

        if (existed.length > 0) {
            const newQty = Number(existed[0].quantity) + qty;
            await this.db.query(`UPDATE cart_items SET quantity=? WHERE id=?`, [newQty, existed[0].id]);
            return { ok: true, message: 'Đã cập nhật số lượng', cart_item_id: existed[0].id };
        }

        const result: any = await this.db.query(
            `INSERT INTO cart_items (cart_id, product_id, quantity, size) VALUES (?, ?, ?, ?)`,
            [cartId, pid, qty, size],
        );

        return { ok: true, message: 'Đã thêm vào giỏ hàng', cart_item_id: result.insertId };
    }

    async updateItem(user_id: number, cartItemId: number, dto: any) {
        const { quantity, size } = dto;

        const cartId = await this.ensureCart(user_id);

        const rows = await this.db.query<any>(
            `SELECT * FROM cart_items WHERE id=? AND cart_id=? LIMIT 1`,
            [cartItemId, cartId],
        );
        if (rows.length === 0) throw new NotFoundException('Cart item không tồn tại');

        if (quantity !== undefined) {
            const qty = Number(quantity);
            if (!qty || qty < 1) throw new BadRequestException('Số lượng không hợp lệ');
            await this.db.query(`UPDATE cart_items SET quantity=? WHERE id=?`, [qty, cartItemId]);
        }

        if (size !== undefined) {
            await this.db.query(`UPDATE cart_items SET size=? WHERE id=?`, [size, cartItemId]);
        }

        return { ok: true, message: 'Đã cập nhật giỏ hàng' };
    }

    async removeItem(user_id: number, cartItemId: number) {
        const cartId = await this.ensureCart(user_id);

        const rows = await this.db.query<any>(
            `SELECT id FROM cart_items WHERE id=? AND cart_id=? LIMIT 1`,
            [cartItemId, cartId],
        );
        if (rows.length === 0) throw new NotFoundException('Cart item không tồn tại');

        await this.db.query(`DELETE FROM cart_items WHERE id=?`, [cartItemId]);
        return { ok: true, message: 'Đã xoá sản phẩm khỏi giỏ hàng' };
    }

    async clearUserCart(user_id: number) {
        const carts = await this.db.query<any>(
            'SELECT id FROM carts WHERE user_id = ? LIMIT 1',
            [user_id],
        );
        if (carts.length === 0) return { ok: true, message: 'Giỏ hàng đã rỗng' };

        const cartId = carts[0].id;
        await this.db.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
        return { ok: true, message: 'Đã xoá toàn bộ giỏ hàng' };
    }
}
