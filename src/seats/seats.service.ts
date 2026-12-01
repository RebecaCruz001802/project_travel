import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { Seat } from './entities/seat.entity';
import { RESERVATION_MINUTES, SEAT_STATUS } from './constants/seat-status.constants';

@Injectable()
export class SeatsService {
  constructor(
    @InjectRepository(Seat)
    private seatRepository: Repository<Seat>,
  ) {}

  private reservationLimit() {
    return new Date(Date.now() - RESERVATION_MINUTES * 60 * 1000);
  }

  // Lista los asientos de una ruta. No se envía el correo de otros usuarios,
  // solo se indica si el asiento apartado es "mío".
  async findByRoute(routeId: number, userEmail: string) {
    const seats = await this.seatRepository.find({
      where: { route: { routeId: routeId } },
      order: { seatNumber: 'ASC' },
    });
    const limit = this.reservationLimit();
    return seats.map((seat) => {
      let status = seat.seatStatus;
      const expired = status === SEAT_STATUS.RESERVED && seat.seatReservedAt! < limit;
      if (expired) status = SEAT_STATUS.AVAILABLE;
      return {
        seatId: seat.seatId,
        seatNumber: seat.seatNumber,
        seatStatus: status,
        mine: status === SEAT_STATUS.RESERVED && seat.seatReservedBy === userEmail,
      };
    });
  }

  // Aparta un asiento. Cada "update" es una sola instrucción en la base de datos,
  // así que si dos personas dan clic al mismo tiempo solo una lo consigue.
  async reserve(seatId: string, userEmail: string) {
    const newData = {
      seatStatus: SEAT_STATUS.RESERVED,
      seatReservedBy: userEmail,
      seatReservedAt: new Date(),
    };
    // 1. Si está disponible
    let result = await this.seatRepository.update(
      { seatId: seatId, seatStatus: SEAT_STATUS.AVAILABLE },
      newData,
    );
    // 2. Si estaba apartado pero ya venció el tiempo
    if (result.affected === 0) {
      result = await this.seatRepository.update(
        { seatId: seatId, seatStatus: SEAT_STATUS.RESERVED, seatReservedAt: LessThan(this.reservationLimit()) },
        newData,
      );
    }
    if (result.affected === 0) {
      throw new ConflictException("El asiento ya fue seleccionado por otra persona");
    }
    return { message: "Asiento apartado" };
  }

  // Libera un asiento que el mismo usuario había apartado
  async release(seatId: string, userEmail: string) {
    await this.seatRepository.update(
      { seatId: seatId, seatStatus: SEAT_STATUS.RESERVED, seatReservedBy: userEmail },
      { seatStatus: SEAT_STATUS.AVAILABLE, seatReservedBy: null, seatReservedAt: null },
    );
    return { message: "Asiento liberado" };
  }
}
