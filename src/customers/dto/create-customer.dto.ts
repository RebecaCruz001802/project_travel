import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength } from "class-validator";

export class CreateCustomerDto {
  @ApiProperty({ default: "Rebeca" })
  @IsString()
  @MaxLength(30)
  customerName: string;

  @ApiProperty({ default: "Cruz" })
  @IsString()
  @MaxLength(70)
  customerLastName: string;

  @ApiProperty({ default: "6141234567" })
  @IsString()
  @MaxLength(10)
  customerPhoneNumber: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  customerIdDocument?: string;
}
