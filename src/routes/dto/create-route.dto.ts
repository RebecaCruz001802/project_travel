import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsInt, IsNumber, IsString, Max, MaxLength, Min } from "class-validator";

export class CreateRouteDto {
  @ApiProperty({ default: "Chihuahua" })
  @IsString()
  @MaxLength(40)
  routeOrigin: string;

  @ApiProperty({ default: "CDMX" })
  @IsString()
  @MaxLength(40)
  routeDestination: string;

  @ApiProperty({ default: "2026-12-20T08:00" })
  @IsDateString()
  routeDepartureDate: string;

  @ApiProperty({ default: 950 })
  @IsNumber()
  @Min(1)
  routePrice: number;

  @ApiProperty({ default: 20 })
  @IsInt()
  @Min(1)
  @Max(60)
  routeTotalSeats: number;
}
