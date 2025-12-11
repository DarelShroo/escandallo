import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateRecetaDto {
    @IsString()
    @IsNotEmpty()
    nombre: string;

    @IsOptional()
    ingredientes?: { productoId: string; cantidad: number; unidad: string }[];

    @IsString()
    @IsOptional()
    instrucciones?: string;

    @IsString()
    @IsOptional()
    tiempo?: string;

    @IsString()
    @IsOptional()
    dificultad?: string;
}
