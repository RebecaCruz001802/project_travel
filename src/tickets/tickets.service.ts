import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { Ticket } from './entities/ticket.entity';
import { Seat } from '../seats/entities/seat.entity';
import { SEAT_STATUS } from '../seats/constants/seat-status.constants';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private ticketRepository: Repository<Ticket>,
    @InjectRepository(Seat)
    private seatRepository: Repository<Seat>,
  ) {}

  // Compra los asientos que el usuario tiene apartados
  async create(createTicketDto: CreateTicketDto, user: any) {
    const tickets: Ticket[] = [];
    for (const seatId of createTicketDto.seatIds) {
      // Solo se vende si el asiento sigue apartado por este mismo usuario
      const result = await this.seatRepository.update(
        { seatId: seatId, seatStatus: SEAT_STATUS.RESERVED, seatReservedBy: user.userEmail },
        { seatStatus: SEAT_STATUS.SOLD },
      );
      if (result.affected === 0) continue;
      const seat = await this.seatRepository.findOne({
        where: { seatId: seatId },
        relations: { route: true },
      });
      const ticket = await this.ticketRepository.save({
        ticketPrice: seat!.route.routePrice,
        seat: seat!,
        user: { userId: user.userId },
      });
      tickets.push(ticket);
    }
    if (tickets.length === 0) {
      throw new BadRequestException("No tienes asientos apartados para comprar");
    }
    return tickets;
  }

  findAll() {
    return this.ticketRepository.find({
      relations: { seat: { route: true }, user: true },
      order: { ticketPurchaseDate: 'DESC' },
    });
  }

  findMine(userId: string) {
    return this.ticketRepository.find({
      where: { user: { userId: userId } },
      relations: { seat: { route: true } },
      order: { ticketPurchaseDate: 'DESC' },
    });
  }

  // Cancela un boleto (administrador) y el asiento vuelve a estar disponible
  async remove(id: string) {
    const ticket = await this.ticketRepository.findOneBy({ ticketId: id });
    if (!ticket) throw new NotFoundException("Ticket not found");
    await this.ticketRepository.delete({ ticketId: id });
    await this.seatRepository.update(
      { seatId: ticket.seat.seatId },
      { seatStatus: SEAT_STATUS.AVAILABLE, seatReservedBy: null, seatReservedAt: null },
    );
    return { message: "Ticket deleted" };
  }
}
