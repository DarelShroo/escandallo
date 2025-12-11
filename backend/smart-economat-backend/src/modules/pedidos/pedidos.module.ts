import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PedidoController } from './controller/pedidos.controller';
import { PedidoService } from './service/pedidos.service';
import { PedidoRepository } from './repository/pedidos.repository';
import { Pedido } from './pedido.entity/pedido.entity';
import { MovimientoModule } from '../movimiento/movimiento.module';

@Module({
    imports: [TypeOrmModule.forFeature([Pedido]), MovimientoModule],
    controllers: [PedidoController],
    providers: [PedidoService, PedidoRepository],
    exports: [PedidoService, PedidoRepository],
})
export class PedidosModule { }
