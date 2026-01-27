import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { Location } from '../../location/entities/location.entity';
import { PoleSupport } from '../../pole-support/entities/pole-support.entity';

@Entity({ name: 'postes' })
export class Pole {
  @PrimaryGeneratedColumn('uuid', { name: 'poste_id' })
  id: string;

  @Column({ name: 'numero_serial', unique: true })
  serialNumber: string;

  @Column({ name: 'altura', type: 'decimal' })
  height: number;

  @Column({ name: 'carga', type: 'decimal' })
  load: number;

  @Column({ name: 'propiedad' })
  ownership: string;

  @Column({ name: 'material' })
  material: string;

  @Column({ name: 'estado' })
  state: string;

  @Column({ name: 'ruta_fotos', type: 'varchar', default: null, nullable: true })
  photoPath: string | null;

  @ManyToOne(() => Location, (location) => location.poles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ubicacion_id' })
  location: Location;

  @OneToMany(() => PoleSupport, (support) => support.pole)
  supports: PoleSupport[];
}
