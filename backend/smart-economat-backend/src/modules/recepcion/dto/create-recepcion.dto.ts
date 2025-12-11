import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateRecepcionDto {
  @IsUUID()
  idUsuarioReceptor!: string;

  @IsUUID()
  idPedido!: string;

  @IsOptional()
  @IsDateString()
  fechaRecepcion?: string;

  @IsOptional()
  @IsString()
  observaciones?: string;

  @IsOptional()
  productos?: {
    idPedidoProducto: string;
    cantidadRecibida: number;
    observaciones?: string;
  }[];
}
