import { Entity, PrimaryGeneratedColumn, Column, OneToMany, Unique } from 'typeorm';

import { Pole } from '../../pole/entities/pole.entity';
import { Manhole } from '../../manhole/entities/manhole.entity';

/**
 * Entidad Location
 * Representa una ubicación en coordenadas UTM.
 * Una ubicación queda definida de forma única por: Easting + Northing + UTM Zone.
 */
@Entity({ name: 'ubicacion' })
@Unique(['easting', 'northing', 'utmZone']) // Restricción compuesta
export class Location {
  @PrimaryGeneratedColumn('uuid', { name: 'ubicacion_id' })
  id: string;

  @Column({ name: 'direccion' })
  address: string;

  @Column({ name: 'descripcion', nullable: true })
  description: string;

  @Column({ name: 'zona' })
  zone: string;

  @Column({ name: 'este', type: 'double precision' })
  easting: number;

  @Column({ name: 'norte', type: 'double precision' })
  northing: number;

  @Column({ name: 'zona_utm' })
  utmZone: string;

  // Relaciones inversas
  @OneToMany(() => Pole, (pole) => pole.location)
  poles: Pole[];

  @OneToMany(() => Manhole, (manhole) => manhole.location)
  manholes: Manhole[];
}
