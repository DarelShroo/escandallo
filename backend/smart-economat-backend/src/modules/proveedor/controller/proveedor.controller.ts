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
  UseGuards,
  Request,
} from '@nestjs/common';
import { ProveedorService } from '../service/proveedor.service';
import { CreateProveedorDto } from '../dto/create-proveedor.dto';
import { UpdateProveedorDto } from '../dto/update-proveedor.dto';
import { Proveedor } from '../proveedor.entity/proveedor.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('proveedores')
export class ProveedorController {
  constructor(private readonly proveedorService: ProveedorService) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createProveedorDto: CreateProveedorDto, @Request() req): Promise<Proveedor> {
    return this.proveedorService.create(createProveedorDto, req.user?.userId);
  }

  @Get()
  findAll(): Promise<Proveedor[]> {
    return this.proveedorService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Proveedor> {
    return this.proveedorService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateProveedorDto: UpdateProveedorDto,
    @Request() req
  ): Promise<Proveedor> {
    return this.proveedorService.update(+id, updateProveedorDto, req.user?.userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @Request() req): Promise<void> {
    return this.proveedorService.remove(+id, req.user?.userId);
  }
}
