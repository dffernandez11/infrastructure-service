/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { promises as fs } from 'fs';
import { join, normalize } from 'path';

export interface UploadedFileInfo {
  filename: string;
  path: string;
  size: number;
  mimetype: string;
}

/**
 * Servicio centralizado para gestión de archivos.
 * Maneja todas las operaciones de almacenamiento, lectura y eliminación de archivos.
 */
@Injectable()
export class FileStorageService {
  private readonly logger = new Logger(FileStorageService.name);
  private readonly baseUploadPath = 'uploads';

  /**
   * Crea el directorio para almacenar fotos de una entidad si no existe.
   *
   * @param entityType Tipo de entidad (poles, manholes)
   * @param serialNumber Número serial de la entidad
   * @returns Ruta del directorio creado
   */
  async ensureDirectory(entityType: string, serialNumber: string): Promise<string> {
    const dirPath = join(this.baseUploadPath, entityType, serialNumber);

    try {
      await fs.mkdir(dirPath, { recursive: true });
      this.logger.log(`Directorio creado/verificado: ${dirPath}`);
      return dirPath;
    } catch (err: unknown) {
      this.logger.error(`Error creando directorio ${dirPath}:`, err);
      throw err;
    }
  }

  /**
   * Guarda múltiples archivos en el directorio especificado.
   *
   * @param files Archivos a guardar
   * @param directory Directorio donde guardar los archivos
   * @returns Información de los archivos guardados
   */
  async saveFiles(files: Express.Multer.File[], directory: string): Promise<UploadedFileInfo[]> {
    const uploadedFiles: UploadedFileInfo[] = [];
    let fileIndex = 0;

    for (const file of files) {
      try {
        const sanitizedName = this.sanitizeFilename(file.originalname);
        const uniqueFilename = `${Date.now()}-${Math.random().toString(36).substring(7)}-${sanitizedName}`;
        const filepath = join(directory, uniqueFilename);

        await fs.writeFile(filepath, file.buffer as Buffer);

        uploadedFiles.push({
          filename: uniqueFilename,
          path: filepath,
          size: file.size,
          mimetype: file.mimetype,
        });

        this.logger.log(`Archivo guardado: ${filepath} (${file.size} bytes)`);

        // Pequeño delay para evitar nombres duplicados cuando se procesan múltiples archivos
        fileIndex++;
        if (fileIndex < files.length) {
          await new Promise((resolve) => setTimeout(resolve, 1));
        }
      } catch (err: unknown) {
        this.logger.error(`Error guardando archivo ${file.originalname}:`, err);
        throw new BadRequestException(`Error al guardar archivo: ${file.originalname}`);
      }
    }

    return uploadedFiles;
  }

  /**
   * Lista todos los archivos en un directorio.
   *
   * @param directory Directorio a listar
   * @returns Array de nombres de archivos
   */
  async listFiles(directory: string): Promise<string[]> {
    try {
      const files = await fs.readdir(directory);
      return files.filter((file) => !file.startsWith('.')); // Excluir archivos ocultos
    } catch (err: unknown) {
      // Type guard para verificar si es un error de Node.js con código
      if (this.isNodeError(err) && err.code === 'ENOENT') {
        return []; // Directorio no existe = sin archivos
      }
      throw err;
    }
  }

  /**
   * Lee un archivo específico.
   *
   * @param filepath Ruta del archivo a leer
   * @returns Buffer con el contenido del archivo
   */
  async readFile(filepath: string): Promise<Buffer> {
    // Prevenir path traversal
    const normalizedPath = normalize(filepath);
    if (!normalizedPath.startsWith(this.baseUploadPath)) {
      throw new BadRequestException('Ruta de archivo inválida');
    }

    return await fs.readFile(normalizedPath);
  }

  /**
   * Elimina un archivo específico.
   *
   * @param filepath Ruta del archivo a eliminar
   */
  async deleteFile(filepath: string): Promise<void> {
    await fs.unlink(filepath);
    this.logger.log(`Archivo eliminado: ${filepath}`);
  }

  /**
   * Elimina un directorio y todo su contenido.
   *
   * @param directory Directorio a eliminar
   */
  async deleteDirectory(directory: string): Promise<void> {
    await fs.rm(directory, { recursive: true, force: true });
    this.logger.log(`Directorio eliminado: ${directory}`);
  }

  /**
   * Obtiene información de un directorio (cantidad de archivos, tamaño total).
   *
   * @param directory Directorio a analizar
   * @returns Información del directorio
   */
  async getDirectoryInfo(directory: string): Promise<{ fileCount: number; totalSize: number }> {
    try {
      const files = await this.listFiles(directory);
      let totalSize = 0;

      for (const file of files) {
        const filepath = join(directory, file);
        const stats = await fs.stat(filepath);
        totalSize += stats.size;
      }

      return { fileCount: files.length, totalSize };
    } catch {
      // Si hay cualquier error, retornar valores por defecto
      return { fileCount: 0, totalSize: 0 };
    }
  }

  /**
   * Sanitiza un nombre de archivo removiendo caracteres peligrosos.
   *
   * @param filename Nombre de archivo original
   * @returns Nombre de archivo sanitizado
   */
  private sanitizeFilename(filename: string): string {
    return filename.replace(/[^a-zA-Z0-9._-]/g, '_').substring(0, 255);
  }

  /**
   * Type guard para verificar si un error es un NodeJS.ErrnoException.
   *
   * @param err Error a verificar
   * @returns true si el error tiene la propiedad code
   */
  private isNodeError(err: unknown): err is NodeJS.ErrnoException {
    return typeof err === 'object' && err !== null && 'code' in err;
  }
}
