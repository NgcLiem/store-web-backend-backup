import {
    Controller, Get, Post, Put, Delete, Param, Body, Query, ParseIntPipe, UseGuards,
    UseInterceptors, UploadedFile, BadRequestException
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { ProductsService } from './products.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard'

@UseGuards(JwtAuthGuard, RolesGuard,)
@Roles('admin')
@Controller('admin/products')

export class AdminProductsController {
    constructor(private readonly productsService: ProductsService,
        private readonly cloudinaryService: CloudinaryService,
    ) { }

    @Get()
    findAll(
        @Query('q') q?: string,
        @Query('category') category?: string
    ) {
        return this.productsService.findAll(q);
    }

    @Post()
    create(@Body() dto: any) {
        return this.productsService.create(dto);
    }

    @Put(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: any,
    ) {
        return this.productsService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.productsService.remove(id);
    }

    @Post('upload-image')
    @UseInterceptors(FileInterceptor('file'))
    async uploadImage(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('Không có file nào được gửi lên');
        }

        const result = await this.cloudinaryService.uploadImage(
            file.path,
            'donidg/products',
        );

        return {
            url: result.secure_url,
            public_id: result.public_id,
        };
    }
}
