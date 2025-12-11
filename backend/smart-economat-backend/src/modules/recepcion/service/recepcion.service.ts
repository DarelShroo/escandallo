import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecepcionRepository } from '../repository/recepcion.repository';
import { CreateRecepcionDto } from '../dto/create-recepcion.dto';
import { UpdateRecepcionDto } from '../dto/update-recepcion.dto';
import { ResolverIncidenciaDto } from '../dto/resolver-incidencia.dto';
import { Recepcion } from '../recepcion.entity/recepcion.entity';
import { Pedido } from '../../pedidos/pedido.entity/pedido.entity';
import { RecepcionPedido } from '../recepcion-pedido.entity/recepcion-pedido.entity';
import { RecepcionProducto } from '../recepcion-productos.entity/recepcion-producto.entity';
import { IncidenciaResuelta } from '../incidencia-resuelta.entity/incidencia-resuelta.entity';
import { PedidoProducto } from '../../pedidos/pedido-producto.entity/pedido-producto.entity';
import { EstadoPedido } from '../../pedidos/enums/estado-pedido.enum';

import { MovimientoService } from '../../movimiento/service/movimiento.service';
import { TipoMovimiento } from '../../movimiento/enums/movimiento.enums';

import { Usuario } from '../../usuario/usuario.entity/usuario.entity';

@Injectable()
export class RecepcionService {
  constructor(
    @InjectRepository(RecepcionRepository)
    private recepcionRepository: RecepcionRepository,
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
    @InjectRepository(RecepcionPedido)
    private recepcionPedidoRepository: Repository<RecepcionPedido>,
    @InjectRepository(RecepcionProducto)
    private recepcionProductoRepository: Repository<RecepcionProducto>,
    @InjectRepository(IncidenciaResuelta)
    private incidenciaResueltaRepository: Repository<IncidenciaResuelta>,
    @InjectRepository(PedidoProducto)
    private pedidoProductoRepository: Repository<PedidoProducto>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    private readonly movimientoService: MovimientoService
  ) { }

  async create(createRecepcionDto: CreateRecepcionDto): Promise<Recepcion> {
    const { idPedido, productos, ...recepcionData } = createRecepcionDto;

    // Validate User exists
    const usuario = await this.usuarioRepository.findOne({ where: { id: createRecepcionDto.idUsuarioReceptor } });
    if (!usuario) {
      throw new NotFoundException(`Usuario receptor con ID ${createRecepcionDto.idUsuarioReceptor} no encontrado. Es posible que su sesión haya expirado o el usuario haya sido eliminado.`);
    }

    // Verify Pedido exists
    const pedido = await this.pedidoRepository.findOne({
      where: { id: idPedido },
      relations: ['pedidoProductos'],
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${idPedido} no encontrado`);
    }

    // Create Recepcion
    const recepcion = this.recepcionRepository.create({
      ...recepcionData,
      usuario: { id: createRecepcionDto.idUsuarioReceptor } as any,
    });
    const savedRecepcion = await this.recepcionRepository.save(recepcion);

    // Link Recepcion to Pedido
    const recepcionPedido = this.recepcionPedidoRepository.create({
      recepcion: savedRecepcion,
      pedido: pedido,
    });
    await this.recepcionPedidoRepository.save(recepcionPedido);

    // Process Products and Check for Discrepancies
    let hasIncidencia = false;

    if (productos && productos.length > 0) {
      for (const prodDto of productos) {
        const pedidoProducto = await this.pedidoProductoRepository.findOne({
          where: { id: prodDto.idPedidoProducto },
        });

        if (!pedidoProducto) {
          console.warn(
            `PedidoProducto ${prodDto.idPedidoProducto} no encontrado, saltando...`
          );
          continue;
        }

        // Check for discrepancy
        if (prodDto.cantidadRecibida !== Number(pedidoProducto.cantidad)) {
          hasIncidencia = true;
        }

        const recepcionProducto = this.recepcionProductoRepository.create({
          recepcion: savedRecepcion,
          pedidoProducto: pedidoProducto,
          cantidadRecibida: prodDto.cantidadRecibida,
          observaciones: prodDto.observaciones,
        });
        await this.recepcionProductoRepository.save(recepcionProducto);
      }
    }

    // Update Recepcion and Pedido Estado based on discrepancies
    if (hasIncidencia) {
      savedRecepcion.incidencia = true;
      savedRecepcion.estado = EstadoPedido.INCIDENCIA;
      pedido.estado = EstadoPedido.INCIDENCIA;
    } else {
      savedRecepcion.estado = EstadoPedido.RECIBIDO;
      pedido.estado = EstadoPedido.RECIBIDO;
    }

    // Set delivery date to the reception date or current date
    pedido.fecha_entrega = recepcionData.fechaRecepcion ? new Date(recepcionData.fechaRecepcion) : new Date();

    await this.recepcionRepository.save(savedRecepcion);
    await this.pedidoRepository.save(pedido);

    await this.movimientoService.logMovimiento(
      createRecepcionDto.idUsuarioReceptor,
      TipoMovimiento.CREACION,
      'Recepcion',
      savedRecepcion.id.toString(),
      `Creación de recepción para pedido ${idPedido}`
    );

    return savedRecepcion;
  }

  async findAll(): Promise<Recepcion[]> {
    return await this.recepcionRepository.find({
      relations: [
        'usuario',
        'recepcionesPedido',
        'recepcionesPedido.pedido',
        'recepcionesProducto',
        'recepcionesProducto.pedidoProducto',
      ],
    });
  }

  async findOne(id: number): Promise<Recepcion> {
    const recepcion = await this.recepcionRepository.findOne({
      where: { id },
      relations: [
        'usuario',
        'recepcionesPedido',
        'recepcionesPedido.pedido',
        'recepcionesProducto',
        'recepcionesProducto.pedidoProducto',
        'recepcionesProducto.pedidoProducto.productoProveedor',
        'recepcionesProducto.pedidoProducto.productoProveedor.producto',
      ],
    });

    if (!recepcion) {
      throw new NotFoundException(`Recepción con ID ${id} no encontrada`);
    }

    return recepcion;
  }

  async update(
    id: number,
    updateRecepcionDto: UpdateRecepcionDto,
    userId?: string
  ): Promise<Recepcion> {
    const recepcion = await this.findOne(id);

    Object.assign(recepcion, updateRecepcionDto);

    const savedRecepcion = await this.recepcionRepository.save(recepcion);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ACTUALIZACION,
        'Recepcion',
        savedRecepcion.id.toString(),
        `Actualización de recepción`
      );
    }

    return savedRecepcion;
  }

  async remove(id: number, userId?: string): Promise<void> {
    const result = await this.recepcionRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Recepción con ID ${id} no encontrada`);
    }

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ELIMINACION,
        'Recepcion',
        id.toString(),
        `Eliminación de recepción`
      );
    }
  }

  async findIncidencias(): Promise<any[]> {
    // Load ALL recepciones, don't filter by incidencia flag (it may be incorrect in DB)
    const recepciones = await this.recepcionRepository.find({
      relations: [
        'usuario',
        'recepcionesPedido',
        'recepcionesPedido.pedido',
        'recepcionesPedido.pedido.usuario',
        'recepcionesProducto',
        'recepcionesProducto.pedidoProducto',
        'recepcionesProducto.pedidoProducto.productoProveedor',
        'recepcionesProducto.pedidoProducto.productoProveedor.producto',
        'recepcionesProducto.pedidoProducto.productoProveedor.proveedor',
      ],
      order: { fechaRecepcion: 'DESC' },
    });

    const recepcionesData = recepciones.map((recepcion) => {
      const pedido = recepcion.recepcionesPedido[0]?.pedido;

      return {
        id: recepcion.id,
        fechaRecepcion: recepcion.fechaRecepcion,
        observaciones: recepcion.observaciones,
        usuario: {
          nombre: recepcion.usuario.nombre,
          username: recepcion.usuario.username,
        },
        pedido: {
          id: pedido?.id,
          fecha_pedido: pedido?.fecha_pedido,
          estado: pedido?.estado,
          coste_total: pedido?.coste_total,
          usuario: {
            nombre: pedido?.usuario?.nombre,
            username: pedido?.usuario?.username,
          },
        },
        productos: recepcion.recepcionesProducto.map((rp) => {
          const pp = rp.pedidoProducto;
          const producto = pp.productoProveedor.producto;
          const proveedor = pp.productoProveedor.proveedor;

          return {
            producto: {
              id: producto.id,
              nombre: producto.nombre,
              pathImg: producto.pathImg,
            },
            proveedor: {
              id: proveedor.id,
              nombre: proveedor.nombre,
            },
            cantidadPedida: Number(pp.cantidad),
            cantidadRecibida: rp.cantidadRecibida,
            diferencia: rp.cantidadRecibida - Number(pp.cantidad),
            precioUnitario: Number(pp.precio_unitario),
            observaciones: rp.observaciones,
          };
        }),
      };
    });

    // Filter to only show recepciones that have at least one product with discrepancy
    return recepcionesData.filter(recepcion => {
      return recepcion.productos.some(p => p.diferencia !== 0);
    });
  }

  async resolverIncidencia(
    id: number,
    resolverDto: ResolverIncidenciaDto,
  ): Promise<Recepcion> {
    // Find the reception with all relations
    const recepcion = await this.findOne(id);

    if (!recepcion.incidencia) {
      throw new BadRequestException(
        `La recepción con ID ${id} no tiene una incidencia activa`,
      );
    }

    // Capture original data for audit trail
    const datosOriginales = {
      productos: await Promise.all(
        recepcion.recepcionesProducto.map(async (rp) => {
          const pp = rp.pedidoProducto;
          return {
            idPedidoProducto: pp.id,
            cantidadPedida: Number(pp.cantidad),
            cantidadRecibida: rp.cantidadRecibida,
            diferencia: rp.cantidadRecibida - Number(pp.cantidad),
            observaciones: rp.observaciones,
          };
        }),
      ),
      observacionesRecepcion: recepcion.observaciones,
    };

    // Create resolved incident record
    const incidenciaResuelta = this.incidenciaResueltaRepository.create({
      recepcion: recepcion,
      usuarioResolutor: { id: resolverDto.idUsuarioResolutor } as any,
      datosOriginales: datosOriginales,
      observacionesResolucion: resolverDto.observacionesResolucion,
    });
    await this.incidenciaResueltaRepository.save(incidenciaResuelta);

    // Update product quantities
    for (const productoDto of resolverDto.productos) {
      const recepcionProducto = await this.recepcionProductoRepository.findOne({
        where: {
          recepcion: { id: id },
          pedidoProducto: { id: productoDto.idPedidoProducto }
        },
      });

      if (recepcionProducto) {
        recepcionProducto.cantidadRecibida = productoDto.cantidadRecibida;
        if (productoDto.observaciones !== undefined) {
          recepcionProducto.observaciones = productoDto.observaciones;
        }
        await this.recepcionProductoRepository.save(recepcionProducto);
      }
    }


    // Check if there are still discrepancies after update
    let stillHasIncidencia = false;
    for (const rp of recepcion.recepcionesProducto) {
      const updatedRp = await this.recepcionProductoRepository.findOne({
        where: { id: rp.id },
        relations: ['pedidoProducto'],
      });

      if (updatedRp) {
        const pp = updatedRp.pedidoProducto;
        if (updatedRp.cantidadRecibida !== Number(pp.cantidad)) {
          stillHasIncidencia = true;
          break;
        }
      }
    }

    // Clear incident flag if all discrepancies are resolved
    recepcion.incidencia = stillHasIncidencia;

    if (!stillHasIncidencia) {
      recepcion.estado = EstadoPedido.RESUELTO;

      // Update Pedido status
      if (recepcion.recepcionesPedido && recepcion.recepcionesPedido.length > 0) {
        const pedido = recepcion.recepcionesPedido[0].pedido;
        if (pedido) {
          pedido.estado = EstadoPedido.RESUELTO;
          await this.pedidoRepository.save(pedido);
        }
      }
    }

    await this.recepcionRepository.save(recepcion);

    // Log the resolution
    await this.movimientoService.logMovimiento(
      resolverDto.idUsuarioResolutor,
      TipoMovimiento.ACTUALIZACION,
      'Recepcion',
      recepcion.id.toString(),
      `Resolución de incidencia en recepción`,
    );

    return this.findOne(id);
  }
}
