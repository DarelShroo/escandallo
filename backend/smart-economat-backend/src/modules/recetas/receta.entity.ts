import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { RecetaIngrediente } from './receta-ingrediente.entity';

@Entity('recetas')
export class Receta {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    nombre: string;

    @OneToMany(() => RecetaIngrediente, (recetaIngrediente) => recetaIngrediente.receta, { cascade: true })
    ingredientes: RecetaIngrediente[];

    @Column('text', { nullable: true })
    instrucciones: string;

    @Column({ nullable: true })
    tiempo: string;

    @Column({ nullable: true })
    dificultad: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
