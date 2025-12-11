import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../modules/usuario/usuario.entity/usuario.entity';
import {
  ROLES_DISPONIBLES,
  rolUsuario,
} from '../modules/usuario/enums/usuario.enums';

const NUM_USUARIOS_A_CREAR = 10;

export const runSeeder = async (dataSource: DataSource) => {
  const { faker } = await import('@faker-js/faker');
  const usuarioRepo = dataSource.getRepository(Usuario);

  await dataSource.query(`TRUNCATE TABLE "usuario" RESTART IDENTITY CASCADE;`);

  const usuarios: Usuario[] = [];
  for (let i = 0; i < NUM_USUARIOS_A_CREAR; i++) {
    const usuario = usuarioRepo.create({
      nombre: faker.person.fullName(),
      username: faker.internet.username(),
      password: await bcrypt.hash('password123', 10), // Use fixed password for random users too for easier testing if needed
      email: faker.internet.email(),
      rol: faker.helpers.arrayElement(ROLES_DISPONIBLES) as rolUsuario,
      activo: faker.datatype.boolean(0.8),
    });
    usuarios.push(usuario);
  }

  // Create specific Admin user
  const adminUser = usuarioRepo.create({
    nombre: 'Admin User',
    username: 'admin',
    password: await bcrypt.hash('adminpassword', 10),
    email: 'admin@test.com',
    rol: rolUsuario.ADMINISTRADOR,
    activo: true,
  });
  usuarios.push(adminUser);

  await usuarioRepo.save(usuarios);
  console.log('Seeder de usuarios ejecutado correctamente.');
};
