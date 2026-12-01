import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { Route } from './entities/route.entity';
import { Seat } from '../seats/entities/seat.entity';

@Injectable()
export class RoutesService implements OnModuleInit {
  constructor(
    @InjectRepository(Route)
    private routeRepository: Repository<Route>,
    @InjectRepository(Seat)
    private seatRepository: Repository<Seat>,
  ) {}

  // Las 4 rutas del PDF se crean solas la primera vez que arranca la API
  async onModuleInit() {
    const total = await this.routeRepository.count();
    if (total > 0) return;
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const initialRoutes: CreateRouteDto[] = [
      { routeOrigin: "Oaxaca", routeDestination: "Puebla", routeDepartureDate: `${tomorrow}T08:00`, routePrice: 650, routeTotalSeats: 20 },
      { routeOrigin: "Chihuahua", routeDestination: "Nuevo León", routeDepartureDate: `${tomorrow}T09:30`, routePrice: 1200, routeTotalSeats: 20 },
      { routeOrigin: "Baja California Norte", routeDestination: "Baja California Sur", routeDepartureDate: `${tomorrow}T07:00`, routePrice: 1500, routeTotalSeats: 20 },
      { routeOrigin: "Chihuahua", routeDestination: "CDMX", routeDepartureDate: `${tomorrow}T21:00`, routePrice: 1800, routeTotalSeats: 20 },
    ];
    for (const route of initialRoutes) {
      await this.create(route);
    }
  }

  // Al crear una ruta se generan sus asientos (1, 2, 3 ... routeTotalSeats)
  async create(createRouteDto: CreateRouteDto) {
    const route = await this.routeRepository.save(
      this.routeRepository.create({
        ...createRouteDto,
        routeDepartureDate: new Date(createRouteDto.routeDepartureDate),
      }),
    );
    const seats: Partial<Seat>[] = [];
    for (let i = 1; i <= createRouteDto.routeTotalSeats; i++) {
      seats.push({ seatNumber: i, route: route });
    }
    await this.seatRepository.save(seats);
    return route;
  }

  findAll() {
    return this.routeRepository.find({
      order: { routeDepartureDate: 'ASC' },
    });
  }

  async findOne(id: number) {
    const route = await this.routeRepository.findOneBy({
      routeId: id,
    });
    if (!route) throw new NotFoundException("Route not found");
    return route;
  }

  async update(id: number, updateRouteDto: UpdateRouteDto) {
    const route = await this.routeRepository.preload({
      routeId: id,
      ...updateRouteDto,
      routeDepartureDate: updateRouteDto.routeDepartureDate
        ? new Date(updateRouteDto.routeDepartureDate)
        : undefined,
    });
    if (!route) throw new NotFoundException("Route not found");
    return this.routeRepository.save(route);
  }

  async remove(id: number) {
    await this.routeRepository.delete({
      routeId: id,
    });
    return { message: "Route deleted" };
  }
}
