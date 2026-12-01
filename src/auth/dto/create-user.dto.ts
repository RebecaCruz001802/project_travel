import { IsEmail, IsIn, IsOptional, IsString, MinLength, IsArray } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateUserDto {
  @ApiProperty({
    default: "cliente@gmail.com"
  })
  @IsEmail()
  userEmail: string;

  @ApiProperty({
    default: "12345678"
  })
  @IsString()
  @MinLength(8)
  userPassword: string;

  @ApiProperty({
    default: ["Customer"]
  })
  @IsOptional()
  @IsArray()
  @IsIn(["Admin", "Customer"], { each: true })
  userRoles: string[];
}
