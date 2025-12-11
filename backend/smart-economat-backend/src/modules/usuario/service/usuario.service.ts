import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UsuarioRepository } from '../repository/usuario.repository';
import { CreateUsuarioDto } from '../dto/create-usuario.dto';
import { UpdateUsuarioDto } from '../dto/update-usuario.dto';
import { Usuario } from '../usuario.entity/usuario.entity';
import * as bcrypt from 'bcrypt';
import { rolUsuario } from '../enums/usuario.enums';

import { MovimientoService } from '../../movimiento/service/movimiento.service';
import { TipoMovimiento } from '../../movimiento/enums/movimiento.enums';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(UsuarioRepository)
    private usuarioRepository: UsuarioRepository,
    private readonly movimientoService: MovimientoService
  ) { }

  async create(createUsuarioDto: CreateUsuarioDto, userId?: string): Promise<Usuario> {
    // Check if username already exists
    const existingUser = await this.usuarioRepository.findOne({
      where: { username: createUsuarioDto.username },
    });

    if (existingUser) {
      throw new ConflictException('El nombre de usuario ya existe');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(createUsuarioDto.password, salt);

    const usuario = this.usuarioRepository.create({
      ...createUsuarioDto,
      password: hashedPassword,
      rol: createUsuarioDto.rol || rolUsuario.ALUMNO,
    });
    const savedUsuario = await this.usuarioRepository.save(usuario);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.CREACION,
        'Usuario',
        savedUsuario.id,
        `Creación de usuario: ${savedUsuario.username}`
      );
    }

    return savedUsuario;
  }

  async findByUsername(username: string): Promise<Usuario | undefined> {
    const user = await this.usuarioRepository.findOne({ where: { username } });
    return user || undefined;
  }

  async findAll(): Promise<Usuario[]> {
    return await this.usuarioRepository.find();
  }

  async findOne(id: string): Promise<Usuario> {
    const usuario = await this.usuarioRepository.findOne({
      where: { id },
    });

    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return usuario;
  }

  async update(
    id: string,
    updateUsuarioDto: UpdateUsuarioDto,
    userId?: string
  ): Promise<Usuario> {
    const usuario = await this.findOne(id);

    // Check if username is being updated and already exists
    if (
      updateUsuarioDto.username &&
      updateUsuarioDto.username !== usuario.username
    ) {
      const existingUser = await this.usuarioRepository.findOne({
        where: { username: updateUsuarioDto.username },
      });

      if (existingUser) {
        throw new ConflictException('El nombre de usuario ya existe');
      }
    }

    Object.assign(usuario, updateUsuarioDto);

    const savedUsuario = await this.usuarioRepository.save(usuario);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ACTUALIZACION,
        'Usuario',
        savedUsuario.id,
        `Actualización de usuario: ${savedUsuario.username}`
      );
    }

    return savedUsuario;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const usuario = await this.findOne(id);
    const result = await this.usuarioRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ELIMINACION,
        'Usuario',
        id,
        `Eliminación de usuario: ${usuario.username}`
      );
    }
  }

  async changeRole(id: string, rol: rolUsuario): Promise<Usuario> {
    const usuario = await this.findOne(id);
    usuario.rol = rol;
    return await this.usuarioRepository.save(usuario);
  }
}
