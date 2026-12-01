import { ApiProperty } from "@nestjs/swagger";
import { ArrayNotEmpty, IsArray, IsUUID } from "class-validator";

export class CreateTicketDto {
  @ApiProperty({ default: ["UUID-del-asiento"] })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  seatIds: string[];
}
