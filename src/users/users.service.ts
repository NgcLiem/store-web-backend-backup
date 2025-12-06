import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';

@Injectable()
export class UsersService {
    constructor(private readonly db: DbService) { }

    async findAll(q?: string, role?: string) {
        let query = 'SELECT id, email, full_name, phone, address, role, sex, active, created_at FROM users WHERE 1=1';
        const params: any[] = [];

        if (q) {
            query += ' AND (email LIKE ? OR full_name LIKE ? OR phone LIKE ?)';
            const searchTerm = `%${q}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        if (role) {
            query += ' AND role = ?';
            params.push(role);
        }

        query += ' ORDER BY created_at DESC';

        return this.db.query(query, params);
    }

    async findOne(id: number) {
        const rows = await this.db.query(
            'SELECT id, email, full_name, phone, address, role, sex, active, created_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    }

    async update(id: number, data: any) {
        const allowedFields = ['full_name', 'phone', 'address', 'active', 'role', 'sex'];
        const updates: string[] = [];
        const params: any[] = [];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updates.push(`${field} = ?`);
                params.push(data[field]);
            }
        }

        if (updates.length === 0) {
            return { success: false, message: 'No fields to update' };
        }

        params.push(id);

        await this.db.query(
            `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
            params
        );

        return { success: true, message: 'User updated successfully' };
    }

    async delete(id: number) {
        await this.db.query('DELETE FROM users WHERE id = ?', [id]);
        return { success: true, message: 'User deleted successfully' };
    }
}
