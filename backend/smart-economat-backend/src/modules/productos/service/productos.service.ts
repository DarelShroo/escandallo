import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Producto } from '../producto.entity/producto.entity';
import { ProductoRepository } from '../repository/producto.repository';
import { CreateProductoDto } from '../dto/create-producto.dto';
import { UpdateProductoDto } from '../dto/update-producto.dto';
import { getProductMessage } from '../constants';
import { ErrorMessages } from '../../../common/enums/messages/errors/error-messages.enum';
import { LanguageEnum } from '../../../common/enums/languages/language.enum';
import * as fs from 'fs';
import * as path from 'path';
import { pipeline } from 'stream/promises';

import { MovimientoService } from '../../movimiento/service/movimiento.service';
import { TipoMovimiento } from '../../movimiento/enums/movimiento.enums';

import { ImageOptimizationService } from '../../../common/services/image-optimization.service';

@Injectable()
export class ProductosService {
  private readonly logger = new Logger(ProductosService.name);

  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: ProductoRepository,
    private readonly movimientoService: MovimientoService,
    private readonly imageOptimizationService: ImageOptimizationService
  ) { }

  async create(createProductoDto: CreateProductoDto, userId?: string): Promise<Producto> {
    const { imageUrl, ...productoData } = createProductoDto;
    const producto = this.productoRepository.create(productoData);

    if (!producto.pathImg) {
      producto.pathImg = 'uploads/productos/undefined.jpg';
    }

    const savedProducto = await this.productoRepository.save(producto);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.CREACION,
        'Producto',
        savedProducto.id,
        `Creación de producto: ${savedProducto.nombre}`
      );
    }

    if (imageUrl) {
      this.logger.log(`Attempting to download image for ${savedProducto.id} from ${imageUrl}`);
      const savedPath = await this.downloadImage(imageUrl, savedProducto.id);
      if (savedPath) {
        this.logger.log(`Image downloaded successfully to ${savedPath}`);
        savedProducto.pathImg = savedPath;
        return this.productoRepository.save(savedProducto);
      } else {
        this.logger.warn(`Image download returned null`);
      }
    } else {
      this.logger.log(`No imageUrl provided for ${savedProducto.id}`);
    }

    return savedProducto;
  }

  async findAll(): Promise<Producto[]> {
    return this.productoRepository.find();
  }

  async findOne(id: string): Promise<Producto> {
    const producto = await this.productoRepository.findOne({ where: { id } });
    if (!producto) {
      throw new NotFoundException(
        getProductMessage(ErrorMessages.NOT_FOUND, LanguageEnum.ES, id)
      );
    }
    return producto;
  }

  async update(
    id: string,
    updateProductoDto: UpdateProductoDto,
    userId?: string
  ): Promise<Producto> {
    const producto = await this.findOne(id);
    const { imageUrl, ...updateData } = updateProductoDto;

    this.productoRepository.merge(producto, updateData);

    if (imageUrl) {
      const savedPath = await this.downloadImage(imageUrl, producto.id);
      if (savedPath) {
        producto.pathImg = savedPath;
      }
    }

    const savedProducto = await this.productoRepository.save(producto);

    if (userId) {
      await this.movimientoService.logMovimiento(
        userId,
        TipoMovimiento.ACTUALIZACION,
        'Producto',
        savedProducto.id,
        `Actualización de producto: ${savedProducto.nombre}`
      );
    }

    return savedProducto;
  }

  async remove(id: string, userId?: string): Promise<void> {
    try {
      const producto = await this.findOne(id); // Fetch before delete to get name for log
      const result = await this.productoRepository.delete(id);
      if (result.affected === 0) {
        throw new NotFoundException(
          getProductMessage(ErrorMessages.NOT_FOUND, LanguageEnum.ES, id)
        );
      }

      if (userId) {
        await this.movimientoService.logMovimiento(
          userId,
          TipoMovimiento.ELIMINACION,
          'Producto',
          id,
          `Eliminación de producto: ${producto.nombre}`
        );
      }

    } catch (error) {
      if (error.code === '23503') {
        throw new ConflictException(
          'No se puede eliminar el producto porque está asociado a pedidos, recetas o proveedores existentes.'
        );
      }
      throw error;
    }
  }

  private async downloadImage(url: string, filename: string): Promise<string | null> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        console.error(`Failed to fetch image from ${url}: ${response.statusText}`);
        return null;
      }

      const uploadDir = path.join(process.cwd(), 'uploads', 'productos');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const filePath = path.join(uploadDir, `${filename}.jpg`);
      const fileStream = fs.createWriteStream(filePath);

      if (response.body) {
        // @ts-ignore
        await pipeline(response.body, fileStream);
        await this.imageOptimizationService.optimizeImage(filePath);
        return `uploads/productos/${filename}.jpg`;
      }
      return null;

    } catch (error) {
      console.error('Error downloading image:', error);
      return null;
    }
  }
}
