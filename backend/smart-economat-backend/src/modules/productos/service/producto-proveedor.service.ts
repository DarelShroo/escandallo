import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductoProveedor } from '../producto-proveedor.entity/producto-proveedor.entity';
import { ProductoProveedorRepository } from '../repository/producto-proveedor.repository';
import { CreateProductoProveedorDto } from '../dto/create-producto-proveedor.dto';
import { UpdateProductoProveedorDto } from '../dto/update-producto-proveedor.dto';
import { ProductoRepository } from '../repository/producto.repository';
import { ProveedorRepository } from '../../proveedor/repository/proveedor.repository';

import { MovimientoService } from '../../movimiento/service/movimiento.service';
import { TipoMovimiento } from '../../movimiento/enums/movimiento.enums';

@Injectable()
export class ProductoProveedorService {
  constructor(
    private readonly repo: ProductoProveedorRepository,
    private readonly productoRepo: ProductoRepository,
    private readonly proveedorRepo: ProveedorRepository,
    private readonly movimientoService: MovimientoService
  ) { }

  async create(dto: CreateProductoProveedorDto, userId?: string): Promise<ProductoProveedor> {
    const producto = await this.productoRepo.findOne({
      where: { id: dto.productoId },
    });
    if (!producto) throw new NotFoundException('Producto not found');

    const proveedor = await this.proveedorRepo.findOne({
      where: { id: dto.proveedorId },
    });
    if (!proveedor) throw new NotFoundException('Proveedor not found');

    const existing = await this.repo.findOne({
      where: {
        producto: { id: producto.id },
        proveedor: { id: proveedor.id },
      },
    });

    if (existing) {
      throw new ConflictException('Este producto ya está vinculado a este proveedor');
    }

    const pp = this.repo.create({
      producto,
      proveedor,
      marca: dto.marca ?? null,
      codigoBarras: dto.codigoBarras ?? null,
      precioUnitario: dto.precioUnitario ?? null,
    } as unknown as ProductoProveedor);
    const savedPP = await this.repo.save(pp);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.CREACION,
        'ProductoProveedor',
        savedPP.id,
        `Vinculación de producto ${producto.nombre} con proveedor ${proveedor.nombre}`
      );
    }

    return savedPP;
  }

  async findAll(): Promise<ProductoProveedor[]> {
    return this.repo.find({ relations: ['producto', 'proveedor'] });
  }

  async findOne(id: string): Promise<ProductoProveedor> {
    const item = await this.repo.findOne({
      where: { id },
      relations: ['producto', 'proveedor'],
    });
    if (!item)
      throw new NotFoundException(`ProductoProveedor with id ${id} not found`);
    return item;
  }

  async update(
    id: string,
    dto: UpdateProductoProveedorDto,
    userId?: string
  ): Promise<ProductoProveedor> {
    const item = await this.findOne(id);

    if ((dto as any).productoId) {
      const producto = await this.productoRepo.findOne({
        where: { id: (dto as any).productoId },
      });
      if (!producto) throw new NotFoundException('Producto not found');
      (item as any).producto = producto;
    }

    if ((dto as any).proveedorId) {
      const proveedor = await this.proveedorRepo.findOne({
        where: { id: (dto as any).proveedorId },
      });
      if (!proveedor) throw new NotFoundException('Proveedor not found');
      (item as any).proveedor = proveedor;
    }

    this.repo.merge(item, dto as any);
    const savedItem = await this.repo.save(item);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ACTUALIZACION,
        'ProductoProveedor',
        savedItem.id,
        `Actualización de vinculación producto-proveedor`
      );
    }

    return savedItem;
  }

  async remove(id: string, userId?: string): Promise<void> {
    try {
      const res = await this.repo.delete(id);
      if (res.affected === 0)
        throw new NotFoundException(`ProductoProveedor with id ${id} not found`);

      if (userId) {
        await this.movimientoService.logMovimiento(
          userId,
          TipoMovimiento.ELIMINACION,
          'ProductoProveedor',
          id,
          `Eliminación de vinculación producto-proveedor`
        );
      }
    } catch (error) {
      if (error.code === '23503') {
        throw new ConflictException(
          'No se puede desvincular este proveedor porque está asociado a pedidos existentes.'
        );
      }
      throw error;
    }
  }
}
