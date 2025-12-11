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
import { RecepcionService } from '../service/recepcion.service';
import { CreateRecepcionDto } from '../dto/create-recepcion.dto';
import { UpdateRecepcionDto } from '../dto/update-recepcion.dto';
import { Recepcion } from '../recepcion.entity/recepcion.entity';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('recepciones')
export class RecepcionController {
  constructor(private readonly recepcionService: RecepcionService) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createRecepcionDto: CreateRecepcionDto): Promise<Recepcion> {
    // createRecepcionDto has idUsuarioReceptor, we could validate it
    return this.recepcionService.create(createRecepcionDto);
  }

  @Get()
  findAll(): Promise<Recepcion[]> {
    return this.recepcionService.findAll();
  }

  @Get('incidencias')
  @UseGuards(JwtAuthGuard)
  findIncidencias(): Promise<any[]> {
    return this.recepcionService.findIncidencias();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Recepcion> {
    return this.recepcionService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateRecepcionDto: UpdateRecepcionDto,
    @Request() req
  ): Promise<Recepcion> {
    return this.recepcionService.update(+id, updateRecepcionDto, req.user?.userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @Request() req): Promise<void> {
    return this.recepcionService.remove(+id, req.user?.userId);
  }

  @Post(':id/resolver-incidencia')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  resolverIncidencia(
    @Param('id') id: string,
    @Body() resolverDto: any,
    @Request() req
  ): Promise<Recepcion> {
    // Inject the user ID from the authenticated request
    resolverDto.idUsuarioResolutor = req.user?.userId;
    return this.recepcionService.resolverIncidencia(+id, resolverDto);
  }
}
