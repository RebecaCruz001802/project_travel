import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

  findAll() {
    return this.customerRepository.find({
      relations: { user: true },
    });
  }

  findMine(userId: string) {
    return this.customerRepository.findOne({
      where: { user: { userId: userId } },
    });
  }

  // Guarda los datos del cliente: si no existen los crea, si existen los actualiza
  async saveMine(userId: string, updateCustomerDto: UpdateCustomerDto) {
    const customer = await this.findMine(userId);
    if (!customer) {
      return this.customerRepository.save({
        ...updateCustomerDto,
        user: { userId: userId },
      });
    }
    const customerToUpdate = await this.customerRepository.preload({
      customerId: customer.customerId,
      ...updateCustomerDto,
      // Si sube una nueva identificación, se debe revisar otra vez
      customerVerified: updateCustomerDto.customerIdDocument ? false : customer.customerVerified,
    });
    return this.customerRepository.save(customerToUpdate!);
  }

  async verify(id: string, verified: boolean) {
    const customer = await this.customerRepository.preload({
      customerId: id,
      customerVerified: verified,
    });
    if (!customer) throw new NotFoundException("Customer not found");
    return this.customerRepository.save(customer);
  }
}
