import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ProductoProveedorService } from '../service/producto-proveedor.service';
import { CreateProductoProveedorDto } from '../dto/create-producto-proveedor.dto';
import { UpdateProductoProveedorDto } from '../dto/update-producto-proveedor.dto';
import { ProductoProveedor } from '../producto-proveedor.entity/producto-proveedor.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('producto-proveedores')
export class ProductoProveedorController {
  constructor(private readonly service: ProductoProveedorService) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateProductoProveedorDto, @Request() req): Promise<ProductoProveedor> {
    return this.service.create(dto, req.user?.userId);
  }

  @Get()
  findAll(): Promise<ProductoProveedor[]> {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ProductoProveedor> {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductoProveedorDto,
    @Request() req
  ): Promise<ProductoProveedor> {
    return this.service.update(id, dto, req.user?.userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string, @Request() req): Promise<void> {
    return this.service.remove(id, req.user?.userId);
  }
}
