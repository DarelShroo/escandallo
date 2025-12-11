import { IsInt, IsEnum, IsOptional, IsUUID, IsString, Min } from 'class-validator';
import { TipoMovimiento } from '../enums/movimiento.enums';

export class CreateMovimientoDto {
  @IsEnum(TipoMovimiento)
  tipo: TipoMovimiento;

  @IsOptional()
  @IsInt()
  @Min(1)
  cantidad?: number;

  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsUUID()
  usuarioId: string;

  @IsOptional()
  @IsUUID()
  inventario?: string;

  @IsOptional()
  @IsString()
  entidad?: string;

  @IsOptional()
  @IsString()
  entidadId?: string;
}
