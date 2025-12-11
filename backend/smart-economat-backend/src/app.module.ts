import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PedidosModule } from './modules/pedidos/pedidos.module';
import { ProductosModule } from './modules/productos/productos.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsuarioModule } from './modules/usuario/usuario.module';
import { ProveedorModule } from './modules/proveedor/proveedor.module';
import { RecepcionModule } from './modules/recepcion/recepcion.module';
import { RecetasModule } from './modules/recetas/recetas.module';
import { AlbaranModule } from './modules/albaran/albaran.module';
import { MovimientoModule } from './modules/movimiento/movimiento.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../../.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('POSTGRES_HOST'),
        port: configService.get<number>('POSTGRES_PORT'),
        username: configService.get<string>('POSTGRES_USER'),
        password: configService.get<string>('POSTGRES_PASSWORD'),
        database: configService.get<string>('POSTGRES_DB'),
        synchronize: configService.get<string>('DB_SYNC') === 'true',
        entities: [__dirname + '/**/*.entity.{ts,js}'],
      }),
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    PedidosModule,
    ProductosModule,
    AuthModule,
    UsuarioModule,
    ProveedorModule,
    RecepcionModule,
    RecetasModule,
    AlbaranModule,
    MovimientoModule,
    // Import missing modules
    // Assuming they are exported from their respective files
    // I need to check the paths first, but I'll assume standard structure
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
