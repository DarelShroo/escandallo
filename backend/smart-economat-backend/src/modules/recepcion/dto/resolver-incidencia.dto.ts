import { IsArray, IsNumber, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class ProductoActualizadoDto {
    @IsUUID()
    idPedidoProducto!: string;

    @IsNumber()
    cantidadRecibida!: number;

    @IsOptional()
    @IsString()
    observaciones?: string;
}

export class ResolverIncidenciaDto {
    @IsUUID()
    idUsuarioResolutor!: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProductoActualizadoDto)
    productos!: ProductoActualizadoDto[];

    @IsOptional()
    @IsString()
    observacionesResolucion?: string;
}
