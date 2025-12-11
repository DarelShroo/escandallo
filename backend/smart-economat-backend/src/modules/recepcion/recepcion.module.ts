import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecepcionController } from './controller/recepcion.controller';
import { RecepcionService } from './service/recepcion.service';
import { RecepcionRepository } from './repository/recepcion.repository';
import { Recepcion } from './recepcion.entity/recepcion.entity';
import { RecepcionPedido } from './recepcion-pedido.entity/recepcion-pedido.entity';
import { RecepcionProducto } from './recepcion-productos.entity/recepcion-producto.entity';
import { IncidenciaResuelta } from './incidencia-resuelta.entity/incidencia-resuelta.entity';
import { Pedido } from '../pedidos/pedido.entity/pedido.entity';
import { PedidoProducto } from '../pedidos/pedido-producto.entity/pedido-producto.entity';
import { MovimientoModule } from '../movimiento/movimiento.module';

import { Usuario } from '../usuario/usuario.entity/usuario.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Recepcion,
      RecepcionPedido,
      RecepcionProducto,
      IncidenciaResuelta,
      Pedido,
      PedidoProducto,
      Usuario,
    ]),
    MovimientoModule,
  ],
  controllers: [RecepcionController],
  providers: [RecepcionService, RecepcionRepository],
  exports: [RecepcionService, RecepcionRepository],
})
export class RecepcionModule { }
