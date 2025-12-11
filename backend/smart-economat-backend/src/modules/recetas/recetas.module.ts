import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecetasService } from './recetas.service';
import { RecetasController } from './recetas.controller';
import { Receta } from './receta.entity';
import { RecetaIngrediente } from './receta-ingrediente.entity';
import { MovimientoModule } from '../movimiento/movimiento.module';

@Module({
    imports: [TypeOrmModule.forFeature([Receta, RecetaIngrediente]), MovimientoModule],
    controllers: [RecetasController],
    providers: [RecetasService],
    exports: [RecetasService],
})
export class RecetasModule { }
