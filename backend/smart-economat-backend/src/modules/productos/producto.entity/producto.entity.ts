import {
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Column,
  Check,
} from 'typeorm';
import { TipoProducto, UnidadProducto } from '../enums/producto.enums';
import { ProductoAlergeno } from '../producto-alergeno.entity/producto-alergeno.entity';
import { ProductoProveedor } from '../producto-proveedor.entity/producto-proveedor.entity';

@Entity({ name: 'producto' })
export class Producto {
  @PrimaryGeneratedColumn('uuid', { name: 'id_producto' })
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  nombre!: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  marca?: string;

  @Column({ type: 'text', nullable: true })
  descripcion?: string;

  @Column({ type: 'enum', enum: UnidadProducto, nullable: true })
  unidad?: UnidadProducto;

  @Column({ type: 'float', nullable: true })
  cantidad?: number;



  @Column({ type: 'varchar', length: 200, nullable: true, name: 'path_img' })
  pathImg?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  codigo?: string;

  @Column({ type: 'enum', enum: TipoProducto, nullable: true })
  tipo?: TipoProducto;

  @OneToMany(() => ProductoAlergeno, (pa: ProductoAlergeno) => pa.producto, {
    cascade: true,
  })
  alergenos?: ProductoAlergeno[];

  @OneToMany(() => ProductoProveedor, (pp: ProductoProveedor) => pp.producto, {
    cascade: true,
  })
  proveedores?: ProductoProveedor[];
}
