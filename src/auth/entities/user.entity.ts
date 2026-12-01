import { Customer } from "../../customers/entities/customer.entity";
import { Ticket } from "../../tickets/entities/ticket.entity";
import { Entity, PrimaryGeneratedColumn, Column, OneToOne, OneToMany } from "typeorm";

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  userId: string;

  @Column('text', {
    unique: true,
  })
  userEmail: string;

  @Column('text')
  userPassword: string;

  @Column('simple-array', {
    default: "Customer"
  })
  userRoles: string[];

  @OneToOne(() => Customer, (customer) => customer.user)
  customer: Customer;

  @OneToMany(() => Ticket, (ticket) => ticket.user)
  tickets: Ticket[];
}
