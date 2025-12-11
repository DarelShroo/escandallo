import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Receta } from './receta.entity';
import { Producto } from '../productos/producto.entity/producto.entity';

@Entity('receta_ingredientes')
export class RecetaIngrediente {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Receta, (receta) => receta.ingredientes, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'receta_id' })
    receta: Receta;

    @ManyToOne(() => Producto, { eager: true }) // Eager load product details
    @JoinColumn({ name: 'producto_id' })
    producto: Producto;

    @Column('float')
    cantidad: number;

    @Column()
    unidad: string;
}
