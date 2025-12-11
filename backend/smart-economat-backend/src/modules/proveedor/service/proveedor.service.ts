import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProveedorRepository } from '../repository/proveedor.repository';
import { CreateProveedorDto } from '../dto/create-proveedor.dto';
import { UpdateProveedorDto } from '../dto/update-proveedor.dto';
import { Proveedor } from '../proveedor.entity/proveedor.entity';

import { MovimientoService } from '../../movimiento/service/movimiento.service';
import { TipoMovimiento } from '../../movimiento/enums/movimiento.enums';

@Injectable()
export class ProveedorService {
  constructor(
    @InjectRepository(ProveedorRepository)
    private proveedorRepository: ProveedorRepository,
    private readonly movimientoService: MovimientoService
  ) { }

  async create(createProveedorDto: CreateProveedorDto, userId?: string): Promise<Proveedor> {
    const proveedor = this.proveedorRepository.create(createProveedorDto);
    const savedProveedor = await this.proveedorRepository.save(proveedor);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.CREACION,
        'Proveedor',
        savedProveedor.id.toString(),
        `Creación de proveedor: ${savedProveedor.nombre}`
      );
    }

    return savedProveedor;
  }

  async findAll(): Promise<Proveedor[]> {
    return await this.proveedorRepository.find();
  }

  async findOne(id: number): Promise<Proveedor> {
    const proveedor = await this.proveedorRepository.findOne({
      where: { id },
    });

    if (!proveedor) {
      throw new NotFoundException(`Proveedor con ID ${id} no encontrado`);
    }

    return proveedor;
  }

  async update(
    id: number,
    updateProveedorDto: UpdateProveedorDto,
    userId?: string
  ): Promise<Proveedor> {
    const proveedor = await this.findOne(id);

    Object.assign(proveedor, updateProveedorDto);

    const savedProveedor = await this.proveedorRepository.save(proveedor);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ACTUALIZACION,
        'Proveedor',
        savedProveedor.id.toString(),
        `Actualización de proveedor: ${savedProveedor.nombre}`
      );
    }

    return savedProveedor;
  }

  async remove(id: number, userId?: string): Promise<void> {
    const proveedor = await this.findOne(id);
    const result = await this.proveedorRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Proveedor con ID ${id} no encontrado`);
    }

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ELIMINACION,
        'Proveedor',
        id.toString(),
        `Eliminación de proveedor: ${proveedor.nombre}`
      );
    }
  }
}
