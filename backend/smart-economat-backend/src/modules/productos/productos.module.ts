import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductosController } from './controller/productos.controller';
import { ProductosService } from './service/productos.service';
import { Producto } from './producto.entity/producto.entity';
import { ProductoRepository } from './repository/producto.repository';
import { ProductoProveedorController } from './controller/producto-proveedor.controller';
import { ProductoProveedorService } from './service/producto-proveedor.service';
import { ProductoProveedorRepository } from './repository/producto-proveedor.repository';
import { ProductoProveedor } from './producto-proveedor.entity/producto-proveedor.entity';
import { ProveedorModule } from '../proveedor/proveedor.module';
import { MovimientoModule } from '../movimiento/movimiento.module';

import { InventarioController } from './controller/inventario.controller';
import { InventarioService } from './service/inventario.service';
import { InventarioRepository } from './repository/inventario.repository';
import { Inventario } from './inventario.entity/inventario.entity';
import { ImageOptimizationService } from '../../common/services/image-optimization.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Producto, ProductoProveedor, Inventario]),
    ProveedorModule,
    MovimientoModule
  ],
  controllers: [ProductosController, ProductoProveedorController, InventarioController],
  providers: [
    ProductosService,
    ProductoRepository,
    ProductoProveedorService,
    ProductoProveedorRepository,
    InventarioService,
    InventarioRepository,
    ImageOptimizationService
  ],
  exports: [ProductosService, ProductoRepository],
})
export class ProductosModule { }
