import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { RecetasService } from './recetas.service';
import { CreateRecetaDto } from './dto/create-receta.dto';
import { UpdateRecetaDto } from './dto/update-receta.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('recetas')
export class RecetasController {
    constructor(private readonly recetasService: RecetasService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    create(@Body() createRecetaDto: CreateRecetaDto, @Request() req) {
        return this.recetasService.create(createRecetaDto, req.user?.userId);
    }

    @Get()
    findAll() {
        return this.recetasService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.recetasService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    update(@Param('id') id: string, @Body() updateRecetaDto: UpdateRecetaDto, @Request() req) {
        return this.recetasService.update(id, updateRecetaDto, req.user?.userId);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    remove(@Param('id') id: string, @Request() req) {
        return this.recetasService.remove(id, req.user?.userId);
    }
}
