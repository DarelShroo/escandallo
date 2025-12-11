import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { RecepcionPedido } from '../recepcion-pedido.entity/recepcion-pedido.entity';
import { RecepcionProducto } from '../recepcion-productos.entity/recepcion-producto.entity';
import { Usuario } from 'src/modules/usuario/usuario.entity/usuario.entity';
import { EstadoPedido } from 'src/modules/pedidos/enums/estado-pedido.enum';

@Entity('recepcion')
export class Recepcion {
  @PrimaryGeneratedColumn({ name: 'id_recepcion' })
  id: number;

  @ManyToOne(() => Usuario, (usuario) => usuario.recepciones, {
    nullable: false,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'id_usuario_receptor' })
  usuario!: Usuario;

  @Column({
    name: 'fecha_recepcion',
    type: 'date',
    default: () => 'CURRENT_DATE',
  })
  fechaRecepcion!: Date;

  @Column({ type: 'text', nullable: true })
  observaciones?: string;

  @Column({ type: 'boolean', default: false })
  incidencia: boolean;

  @Column({ type: 'enum', enum: EstadoPedido, default: EstadoPedido.RECIBIDO })
  estado!: EstadoPedido;

  @OneToMany(() => RecepcionPedido, (rp) => rp.recepcion)
  recepcionesPedido!: RecepcionPedido[];

  @OneToMany(() => RecepcionProducto, (rp) => rp.recepcion)
  recepcionesProducto!: RecepcionProducto[];
}
