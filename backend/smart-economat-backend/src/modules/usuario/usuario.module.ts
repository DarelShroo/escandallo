import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioController } from './controller/usuario.controller';
import { UsuarioService } from './service/usuario.service';
import { UsuarioRepository } from './repository/usuario.repository';
import { Usuario } from './usuario.entity/usuario.entity';
import { MovimientoModule } from '../movimiento/movimiento.module';

@Module({
  imports: [TypeOrmModule.forFeature([Usuario]), MovimientoModule],
  controllers: [UsuarioController],
  providers: [UsuarioService, UsuarioRepository],
  exports: [UsuarioService, UsuarioRepository],
})
export class UsuarioModule { }
