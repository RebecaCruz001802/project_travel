import { ApiProperty } from "@nestjs/swagger";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Seat } from "../../seats/entities/seat.entity";

@Entity()
export class Route {
  @PrimaryGeneratedColumn('increment')
  routeId: number;

  @ApiProperty({ default: "Chihuahua" })
  @Column('text')
  routeOrigin: string;

  @ApiProperty({ default: "CDMX" })
  @Column('text')
  routeDestination: string;

  @ApiProperty({ default: "2026-12-20T08:00" })
  @Column('timestamp')
  routeDepartureDate: Date;

  @ApiProperty({ default: 950 })
  @Column('float')
  routePrice: number;

  @ApiProperty({ default: 20 })
  @Column('int')
  routeTotalSeats: number;

  @OneToMany(() => Seat, (seat) => seat.route)
  seats: Seat[];
}
