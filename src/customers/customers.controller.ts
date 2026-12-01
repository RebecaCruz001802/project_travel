import { Controller, Get, Body, Patch, Param, UseInterceptors, UploadedFile, ParseUUIDPipe, ParseBoolPipe } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { ROLES } from '../auth/constants/roles.constants';
import { Auth } from '../auth/decorators/auth.decorator';
import { ApiAuth } from '../auth/decorators/api.decorator';
import { UserData } from '../auth/decorators/user.decorator';
import { AwsService } from '../aws/aws.service';

@ApiAuth()
@ApiTags('Customers')
@Controller('customers')
export class CustomersController {
  constructor(
    private readonly customersService: CustomersService,
    private readonly awsService: AwsService,
  ) {}

  @Auth()
  @Get()
  findAll() {
    return this.customersService.findAll();
  }

  @Auth(ROLES.CUSTOMER)
  @Get('/me')
  findMine(@UserData() user: any) {
    return this.customersService.findMine(user.userId);
  }

  // Guarda datos del cliente y, si viene, sube la identificación a S3 (BONUS)
  @Auth(ROLES.CUSTOMER)
  @UseInterceptors(FileInterceptor("customerIdDocument"))
  @Patch('/me')
  async saveMine(
    @UserData() user: any,
    @Body() updateCustomerDto: UpdateCustomerDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file && file.size > 0) {
      updateCustomerDto.customerIdDocument = await this.awsService.uploadFile(file);
    }
    return this.customersService.saveMine(user.userId, updateCustomerDto);
  }

  @Auth()
  @Patch('/:id/verify/:value')
  verify(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Param('value', ParseBoolPipe) value: boolean,
  ) {
    return this.customersService.verify(id, value);
  }
}
