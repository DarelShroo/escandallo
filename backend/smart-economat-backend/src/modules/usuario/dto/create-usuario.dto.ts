import {
  IsString,
  IsEmail,
  IsBoolean,
  IsOptional,
  Length,
  IsEnum,
} from 'class-validator';
import { rolUsuario } from '../../usuario/enums/usuario.enums';


export class CreateUsuarioDto {
  @IsString()
  @Length(1, 100)
  nombre!: string;

  @IsString()
  @Length(1, 100)
  username!: string;

  @IsString()
  @Length(6, 255)
  password!: string;



  @IsEmail()
  @Length(1, 150)
  email!: string;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;

  @IsOptional()
  @IsString()
  @Length(1, 100)
  cial_profesor?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  numero_clase?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  aula?: string;

  @IsOptional()
  @IsEnum(rolUsuario)
  rol?: rolUsuario;
}
