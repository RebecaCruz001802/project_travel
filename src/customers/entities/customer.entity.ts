import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "../../auth/entities/user.entity";

@Entity()
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  customerId: string;

  @Column('text')
  customerName: string;

  @Column('text')
  customerLastName: string;

  @Column('text')
  customerPhoneNumber: string;

  // URL del archivo de identificación guardado en AWS S3 (BONUS)
  @Column({
    type: 'text',
    nullable: true,
  })
  customerIdDocument?: string;

  // El administrador cambia este valor después de revisar la identificación
  @Column('boolean', { default: false })
  customerVerified: boolean;

  @OneToOne(() => User, (user) => user.customer)
  @JoinColumn({
    name: "userId"
  })
  user: User;
}
