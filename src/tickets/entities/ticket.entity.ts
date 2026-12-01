import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Seat } from "../../seats/entities/seat.entity";
import { User } from "../../auth/entities/user.entity";

@Entity()
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  ticketId: string;

  @Column('float')
  ticketPrice: number;

  @CreateDateColumn()
  ticketPurchaseDate: Date;

  @OneToOne(() => Seat, (seat) => seat.ticket, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: "seatId" })
  seat: Seat;

  @ManyToOne(() => User, (user) => user.tickets)
  @JoinColumn({ name: "userId" })
  user: User;
}
