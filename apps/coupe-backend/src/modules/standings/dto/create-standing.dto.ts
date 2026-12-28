import { Type } from 'class-transformer';
import {
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  FootballStandingMetric,
  BasketballStandingMetric,
  VolleyballStandingMetric,
} from '../interfaces/standing.interfaces';

export class StandingMetricDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  metric:
    | FootballStandingMetric
    | BasketballStandingMetric
    | VolleyballStandingMetric;

  @ApiProperty()
  @IsNumber()
  value: number;
}

export class StandingDto {
  @ApiProperty()
  @IsMongoId()
  team: string;

  @ApiProperty()
  @IsMongoId()
  season: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  position: number;

  @ApiProperty({ type: [StandingMetricDto] })
  @IsArray()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => StandingMetricDto)
  metrics: StandingMetricDto[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  prevPosition?: number;
}
