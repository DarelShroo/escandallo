import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventario } from '../inventario.entity/inventario.entity';
import { CreateInventarioDto } from '../dto/create-inventario.dto';
import { UpdateInventarioDto } from '../dto/update-inventario.dto';
import { ProductoProveedorRepository } from '../repository/producto-proveedor.repository';

import { MovimientoService } from '../../movimiento/service/movimiento.service';
import { TipoMovimiento } from '../../movimiento/enums/movimiento.enums';

@Injectable()
export class InventarioService {
    constructor(
        @InjectRepository(Inventario)
        private readonly repo: Repository<Inventario>,
        private readonly productoProveedorRepo: ProductoProveedorRepository,
        private readonly movimientoService: MovimientoService
    ) { }

    async create(dto: CreateInventarioDto, userId?: string): Promise<Inventario> {
        const pp = await this.productoProveedorRepo.findOne({
            where: { id: dto.productoProveedorId },
            relations: ['producto', 'proveedor'],
        });
        if (!pp) throw new NotFoundException('ProductoProveedor not found');

        const item = this.repo.create({
            ...dto,
            productoProveedor: pp,
        });
        const savedItem = await this.repo.save(item);

        if (userId) {
            const producto = pp.producto?.nombre || 'Producto desconocido';
            const proveedor = pp.proveedor?.nombre || 'Proveedor desconocido';
            await this.movimientoService.logMovimiento(
                userId,
                TipoMovimiento.CREACION,
                'Inventario',
                savedItem.id,
                `Creación de inventario para ${producto} (${proveedor}) - Stock inicial: ${dto.cantidad_actual}`
            );
        }

        return savedItem;
    }

    async findAll(): Promise<Inventario[]> {
        return this.repo.find({
            relations: ['productoProveedor', 'productoProveedor.producto', 'productoProveedor.proveedor'],
        });
    }

    async findOne(id: string): Promise<Inventario> {
        const item = await this.repo.findOne({
            where: { id },
            relations: ['productoProveedor', 'productoProveedor.producto', 'productoProveedor.proveedor'],
        });
        if (!item) throw new NotFoundException(`Inventario item with id ${id} not found`);
        return item;
    }

    async update(id: string, dto: UpdateInventarioDto, userId?: string): Promise<Inventario> {
        const item = await this.findOne(id);

        if (dto.productoProveedorId) {
            const pp = await this.productoProveedorRepo.findOne({
                where: { id: dto.productoProveedorId },
                relations: ['producto', 'proveedor'],
            });
            if (!pp) throw new NotFoundException('ProductoProveedor not found');
            item.productoProveedor = pp;
        }

        this.repo.merge(item, dto);
        const savedItem = await this.repo.save(item);

        if (userId) {
            const producto = item.productoProveedor?.producto?.nombre || 'Producto desconocido';
            const proveedor = item.productoProveedor?.proveedor?.nombre || 'Proveedor desconocido';
            const stockInfo = dto.cantidad_actual !== undefined ? ` - Nuevo stock: ${dto.cantidad_actual}` : '';
            await this.movimientoService.logMovimiento(
                userId,
                TipoMovimiento.ACTUALIZACION,
                'Inventario',
                savedItem.id,
                `Actualización de inventario para ${producto} (${proveedor})${stockInfo}`
            );
        }

        return savedItem;
    }

    async remove(id: string, userId?: string): Promise<void> {
        const res = await this.repo.delete(id);
        if (res.affected === 0)
            throw new NotFoundException(`Inventario item with id ${id} not found`);

        if (userId) {
            // Note: item is already deleted, so we can't get product details
            await this.movimientoService.logMovimiento(
                userId,
                TipoMovimiento.ELIMINACION,
                'Inventario',
                id,
                `Eliminación de inventario con ID ${id}`
            );
        }
    }
}
