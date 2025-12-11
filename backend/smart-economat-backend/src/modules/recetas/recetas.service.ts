import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Receta } from './receta.entity';
import { CreateRecetaDto } from './dto/create-receta.dto';
import { UpdateRecetaDto } from './dto/update-receta.dto';

import { MovimientoService } from '../movimiento/service/movimiento.service';
import { TipoMovimiento } from '../movimiento/enums/movimiento.enums';

@Injectable()
export class RecetasService {
    constructor(
        @InjectRepository(Receta)
        private readonly recetaRepository: Repository<Receta>,
        private readonly movimientoService: MovimientoService
    ) { }

    async create(createRecetaDto: CreateRecetaDto, userId?: string): Promise<Receta> {
        const { ingredientes, ...recetaData } = createRecetaDto;
        const receta = this.recetaRepository.create({
            ...recetaData,
            ingredientes: ingredientes?.map(i => ({
                producto: { id: i.productoId } as any,
                cantidad: i.cantidad,
                unidad: i.unidad
            }))
        });
        const savedReceta = await this.recetaRepository.save(receta);

        if (userId) {
            await this.movimientoService.logMovimiento(
                userId,
                TipoMovimiento.CREACION,
                'Receta',
                savedReceta.id,
                `Creación de receta: ${savedReceta.nombre}`
            );
        }

        return savedReceta;
    }

    findAll(): Promise<Receta[]> {
        return this.recetaRepository.find({
            order: { createdAt: 'DESC' },
            relations: ['ingredientes', 'ingredientes.producto']
        });
    }

    async findOne(id: string): Promise<Receta> {
        const receta = await this.recetaRepository.findOne({
            where: { id },
            relations: ['ingredientes', 'ingredientes.producto']
        });
        if (!receta) {
            throw new NotFoundException(`Receta with ID ${id} not found`);
        }
        return receta;
    }

    async update(id: string, updateRecetaDto: UpdateRecetaDto, userId?: string): Promise<Receta> {
        const receta = await this.findOne(id);
        const { ingredientes, ...recetaData } = updateRecetaDto;

        this.recetaRepository.merge(receta, recetaData);

        if (ingredientes) {
            receta.ingredientes = ingredientes.map(i => ({
                producto: { id: i.productoId } as any,
                cantidad: i.cantidad,
                unidad: i.unidad
            } as any));
        }

        const savedReceta = await this.recetaRepository.save(receta);

        if (userId) {
            await this.movimientoService.logMovimiento(
                userId,
                TipoMovimiento.ACTUALIZACION,
                'Receta',
                savedReceta.id,
                `Actualización de receta: ${savedReceta.nombre}`
            );
        }

        return savedReceta;
    }

    async remove(id: string, userId?: string): Promise<void> {
        const receta = await this.findOne(id);
        await this.recetaRepository.remove(receta);

        if (userId) {
            await this.movimientoService.logMovimiento(
                userId,
                TipoMovimiento.ELIMINACION,
                'Receta',
                id,
                `Eliminación de receta: ${receta.nombre}`
            );
        }
    }
}
