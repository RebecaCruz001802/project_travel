import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Route } from "../../routes/entities/route.entity";
import { Ticket } from "../../tickets/entities/ticket.entity";
import { SEAT_STATUS } from "../constants/seat-status.constants";

@Entity()
export class Seat {
  @PrimaryGeneratedColumn('uuid')
  seatId: string;

  @Column('int')
  seatNumber: number;

  @Column('text', {
    default: SEAT_STATUS.AVAILABLE,
  })
  seatStatus: string;

  // Correo del usuario que tiene apartado el asiento
  @Column('text', { nullable: true })
  seatReservedBy: string | null;

  // Momento en que se apartó; sirve para liberar el asiento cuando pasan los minutos
  @Column('timestamp', { nullable: true })
  seatReservedAt: Date | null;

  @ManyToOne(() => Route, (route) => route.seats, { onDelete: 'CASCADE' })
  @JoinColumn({ name: "routeId" })
  route: Route;

  @OneToOne(() => Ticket, (ticket) => ticket.seat)
  ticket: Ticket;
}
