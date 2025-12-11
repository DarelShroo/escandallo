import {
    IsUUID,
    IsNumber,
    IsOptional,
    IsString,
    IsEnum,
    IsDateString,
} from 'class-validator';
import { localInventario } from '../enums/inventario.enums';

export class CreateInventarioDto {
    @IsUUID()
    productoProveedorId: string;

    @IsNumber()
    cantidad_actual: number;

    @IsNumber()
    cantidad_minima: number;

    @IsOptional()
    @IsNumber()
    cantidad_maxima?: number;

    @IsEnum(localInventario)
    ubicacion_almacen: localInventario;

    @IsDateString()
    fecha_caducidad: Date;
}
