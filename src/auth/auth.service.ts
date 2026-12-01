import { Injectable, OnModuleInit, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "./entities/user.entity";
import { CreateUserDto } from "./dto/create-user.dto";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { LoginUserDto } from "./dto/login-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { ROLES } from "./constants/roles.constants";

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  // Crea el usuario administrador al iniciar la API (solo si no existe)
  async onModuleInit() {
    const adminEmail = process.env.admin_email ?? "admin@chihuahuenos.com";
    const adminPassword = process.env.admin_password ?? "Admin12345";
    const exists = await this.userRepository.findOneBy({ userEmail: adminEmail });
    if (exists) return;
    await this.userRepository.save({
      userEmail: adminEmail,
      userPassword: bcrypt.hashSync(adminPassword, 5),
      userRoles: [ROLES.ADMIN],
    });
  }

  // Todo usuario que se registra desde la página es Cliente
  async registerUser(createUserDto: CreateUserDto) {
    createUserDto.userPassword = bcrypt.hashSync(createUserDto.userPassword, 5);
    createUserDto.userRoles = [ROLES.CUSTOMER];
    const user = await this.userRepository.save(createUserDto);
    // No se regresa la contraseña cifrada
    return { userId: user.userId, userEmail: user.userEmail, userRoles: user.userRoles };
  }

  async loginUser(loginUserDto: LoginUserDto) {
    const user = await this.userRepository.findOne({
      where: { userEmail: loginUserDto.userEmail },
    });

    if (!user) throw new UnauthorizedException("El correo electrónico no está registrado");

    const match = await bcrypt.compare(
      loginUserDto.userPassword,
      user.userPassword,
    );

    if (!match) throw new UnauthorizedException("No estas autorizado");

    const payload = {
      userId: user.userId,
      userEmail: user.userEmail,
      userRoles: user.userRoles,
    };

    return this.jwtService.sign(payload);
  }

  async updateUser(userEmail: string, updateUserDto: UpdateUserDto) {
    if (updateUserDto.userPassword) {
      updateUserDto.userPassword = bcrypt.hashSync(updateUserDto.userPassword, 5);
    }
    const user = await this.userRepository.findOneBy({ userEmail });
    if (!user) throw new UnauthorizedException("No estas autorizado");
    const newUserData = await this.userRepository.preload({
      userId: user.userId,
      ...updateUserDto,
    });
    if (!newUserData) throw new UnauthorizedException("No estas autorizado");
    return await this.userRepository.save(newUserData);
  }
}
