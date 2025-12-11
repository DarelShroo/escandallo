import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Pedido } from '../pedido.entity/pedido.entity';
import { PedidoRepository } from '../repository/pedidos.repository';
import { CreatePedidoDto } from '../dto/create-pedido.dto';
import { UpdatePedidoDto } from '../dto/update-pedido.dto';
import { RecepcionPedido } from '../../recepcion/recepcion-pedido.entity/recepcion-pedido.entity';
import { RecepcionProducto } from '../../recepcion/recepcion-productos.entity/recepcion-producto.entity';
import { In } from 'typeorm';

import { MovimientoService } from '../../movimiento/service/movimiento.service';
import { TipoMovimiento } from '../../movimiento/enums/movimiento.enums';

@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private readonly pedidoRepository: PedidoRepository,
    private readonly movimientoService: MovimientoService
  ) { }

  async create(createPedidoDto: CreatePedidoDto): Promise<Pedido> {
    const { usuarioId, pedidoProductos, ...pedidoData } = createPedidoDto;
    const pedido = this.pedidoRepository.create({
      ...pedidoData,
      usuario: { id: usuarioId } as any,
      pedidoProductos: pedidoProductos.map((p) => ({
        ...p,
        productoProveedor: { id: p.productoProveedorId } as any,
      })),
    });
    const savedPedido = await this.pedidoRepository.save(pedido);

    await this.movimientoService.logMovimiento(
      usuarioId,
      TipoMovimiento.CREACION,
      'Pedido',
      savedPedido.id,
      `Creación de pedido`
    );

    return savedPedido;
  }

  async findAll(): Promise<Pedido[]> {
    return this.pedidoRepository.find({
      relations: ['usuario'],
    });
  }

  async findOne(id: string): Promise<Pedido> {
    const pedido = await this.pedidoRepository.findOne({
      where: { id },
      relations: [
        'pedidoProductos',
        'pedidoProductos.productoProveedor',
        'pedidoProductos.productoProveedor.producto',
        'usuario',
      ],
    });
    if (!pedido) {
      throw new NotFoundException(`Pedido with ID ${id} not found`);
    }
    return pedido;
  }

  async update(id: string, updatePedidoDto: UpdatePedidoDto, userId?: string): Promise<Pedido> {
    const pedido = await this.findOne(id);
    this.pedidoRepository.merge(pedido, updatePedidoDto);
    const savedPedido = await this.pedidoRepository.save(pedido);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ACTUALIZACION,
        'Pedido',
        savedPedido.id,
        `Actualización de pedido`
      );
    }

    return savedPedido;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const pedido = await this.pedidoRepository.findOne({
      where: { id },
      relations: ['pedidoProductos', 'recepcionesPedido'],
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido with ID ${id} not found`);
    }

    // Manually delete related RecepcionPedido entries
    if (pedido.recepcionesPedido && pedido.recepcionesPedido.length > 0) {
      await this.pedidoRepository.manager.delete(
        RecepcionPedido,
        { pedido: { id: id } }
      );
    }

    // Let's try deleting the Pedido now.
    const result = await this.pedidoRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Pedido with ID ${id} not found`);
    }

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ELIMINACION,
        'Pedido',
        id,
        `Eliminación de pedido`
      );
    }
  }
}
