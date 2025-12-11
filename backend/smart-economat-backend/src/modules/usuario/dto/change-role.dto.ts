import { IsEnum } from 'class-validator';
import { rolUsuario } from '../enums/usuario.enums';

export class ChangeRoleDto {
    @IsEnum(rolUsuario)
    rol!: rolUsuario;
}
