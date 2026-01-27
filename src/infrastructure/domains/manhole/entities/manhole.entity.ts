import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { Location } from '../../location/entities/location.entity';
import { ManholeSupport } from '../../manhole-support/entities/manhole-support.entity';

@Entity({ name: 'recamaras' })
export class Manhole {
  @PrimaryGeneratedColumn('uuid', { name: 'recamara_id' })
  id: string;

  @Column({ name: 'numero_serial', unique: true })
  serialNumber: string;

  @Column({ name: 'largo', type: 'decimal', nullable: true })
  length: number;

  @Column({ name: 'ancho', type: 'decimal', nullable: true })
  width: number;

  @Column({ name: 'diametro', type: 'decimal', nullable: true })
  diameter: number;

  @Column({ name: 'propiedad' })
  ownership: string;

  @Column({ name: 'zona' })
  manholeZone: string;

  @Column({ name: 'material' })
  material: string;

  @Column({ name: 'estado' })
  state: string;

  @Column({ name: 'ruta_fotos', type: 'varchar', default: null, nullable: true })
  photoPath: string | null;

  @ManyToOne(() => Location, (location) => location.manholes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ubicacion_id' })
  location: Location;

  @OneToMany(() => ManholeSupport, (support) => support.manhole)
  supports: ManholeSupport[];
}
