import { Controller, Get, Post, Body, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { ROLES } from '../auth/constants/roles.constants';
import { Auth } from '../auth/decorators/auth.decorator';
import { ApiAuth } from '../auth/decorators/api.decorator';
import { UserData } from '../auth/decorators/user.decorator';

@ApiAuth()
@ApiTags('Tickets')
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Auth(ROLES.CUSTOMER)
  @Post()
  create(@Body() createTicketDto: CreateTicketDto, @UserData() user: any) {
    return this.ticketsService.create(createTicketDto, user);
  }

  @Auth()
  @Get()
  findAll() {
    return this.ticketsService.findAll();
  }

  @Auth(ROLES.CUSTOMER)
  @Get('/me')
  findMine(@UserData() user: any) {
    return this.ticketsService.findMine(user.userId);
  }

  @Auth()
  @Delete('/:id')
  remove(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.ticketsService.remove(id);
  }
}
