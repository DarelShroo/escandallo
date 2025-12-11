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
import { InventarioService } from '../service/inventario.service';
import { CreateInventarioDto } from '../dto/create-inventario.dto';
import { UpdateInventarioDto } from '../dto/update-inventario.dto';
import { Inventario } from '../inventario.entity/inventario.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('inventario')
export class InventarioController {
    constructor(private readonly service: InventarioService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateInventarioDto, @Request() req): Promise<Inventario> {
        return this.service.create(dto, req.user?.userId);
    }

    @Get()
    findAll(): Promise<Inventario[]> {
        return this.service.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Inventario> {
        return this.service.findOne(id);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateInventarioDto,
        @Request() req
    ): Promise<Inventario> {
        return this.service.update(id, dto, req.user?.userId);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id', ParseUUIDPipe) id: string, @Request() req): Promise<void> {
        return this.service.remove(id, req.user?.userId);
    }
}
