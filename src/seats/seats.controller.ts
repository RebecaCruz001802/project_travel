import { Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SeatsService } from './seats.service';
import { ROLES } from '../auth/constants/roles.constants';
import { Auth } from '../auth/decorators/auth.decorator';
import { ApiAuth } from '../auth/decorators/api.decorator';
import { UserData } from '../auth/decorators/user.decorator';

@ApiAuth()
@ApiTags('Seats')
@Controller('seats')
export class SeatsController {
  constructor(private readonly seatsService: SeatsService) {}

  @Auth(ROLES.CUSTOMER)
  @Get('/route/:id')
  findByRoute(@Param('id') id: string, @UserData() user: any) {
    return this.seatsService.findByRoute(+id, user.userEmail);
  }

  @Auth(ROLES.CUSTOMER)
  @Patch('/:id/reserve')
  reserve(@Param('id') id: string, @UserData() user: any) {
    return this.seatsService.reserve(id, user.userEmail);
  }

  @Auth(ROLES.CUSTOMER)
  @Patch('/:id/release')
  release(@Param('id') id: string, @UserData() user: any) {
    return this.seatsService.release(id, user.userEmail);
  }
}
