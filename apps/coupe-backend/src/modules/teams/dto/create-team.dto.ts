import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { Division, Sports } from '../interfaces/team.interfaces';

export class CreateTeamsDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ enum: Sports })
  @IsEnum(Sports)
  sport: Sports;

  @ApiProperty({ enum: Division })
  @IsEnum(Division)
  division: Division;
}
