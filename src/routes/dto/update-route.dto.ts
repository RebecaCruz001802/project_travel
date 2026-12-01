import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateRouteDto } from './create-route.dto';

// El número de asientos no se cambia después de crear la ruta
export class UpdateRouteDto extends PartialType(OmitType(CreateRouteDto, ['routeTotalSeats'] as const)) {}
