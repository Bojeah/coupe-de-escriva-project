import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import {
  BasketballPosition,
  FootballPosition,
  PlayerRole,
  VolleyballPosition,
} from '../interfaces/player.interfaces';

export class PlayerDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  firstname: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  lastname: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  playerNumber: number;

  @ApiProperty()
  @IsMongoId()
  season: any;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  position: FootballPosition | BasketballPosition | VolleyballPosition;

  @ApiProperty({ enum: PlayerRole })
  @IsEnum(PlayerRole)
  playerRole: PlayerRole;

  @ApiProperty()
  @IsMongoId()
  team: any;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  profileImage?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  stats?: {
    goals?: number;
    assists?: number;
    yellowCards?: number;
    redCards?: number;
    shots?: number;
    shotsOnTarget?: number;
    fouls?: number;
    offsides?: number;
    corners?: number;
    points?: number;
    rebounds?: number;
    blocks?: number;
    steals?: number;
    turnovers?: number;
    fieldGoalsMade?: number;
    fieldGoalsAttempted?: number;
    threePointersMade?: number;
    threePointersAttempted?: number;
    freeThrowsMade?: number;
    freeThrowsAttempted?: number;
  };
}
