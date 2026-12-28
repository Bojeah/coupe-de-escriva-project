import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsObject,
  IsOptional,
  Min,
  ValidateNested,
} from 'class-validator';
import { Types } from 'mongoose';
import { GameWeek, PlayerStats } from '../interfaces/match.interfaces';
import { Division, Sports } from '../../teams/interfaces/team.interfaces';

export class PlayerLineupDto {
  @ApiProperty()
  @IsMongoId()
  player_id: Types.ObjectId;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  stats?: PlayerStats;

  @ApiProperty()
  @IsBoolean()
  isSubstitute: boolean;
}

export class TeamLineupDto {
  @ApiProperty()
  @IsMongoId()
  team_id: Types.ObjectId;

  @ApiProperty({ type: [PlayerLineupDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlayerLineupDto)
  players: PlayerLineupDto[];
}

export class FixtureResultScoreDto {
  @ApiProperty()
  @IsNumber()
  @Min(0)
  home_team_score: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  away_team_score: number;
}

export class FixtureLineupsDto {
  @ApiProperty({ required: false, type: TeamLineupDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => TeamLineupDto)
  home?: TeamLineupDto;

  @ApiProperty({ required: false, type: TeamLineupDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => TeamLineupDto)
  away?: TeamLineupDto;
}

export class FixtureDto {
  @ApiProperty()
  @IsMongoId()
  home_team_id: Types.ObjectId;

  @ApiProperty()
  @IsMongoId()
  away_team_id: Types.ObjectId;

  @ApiProperty()
  @Type(() => Date)
  @IsDate()
  date: Date;

  @ApiProperty({ required: false, type: FixtureResultScoreDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => FixtureResultScoreDto)
  result?: FixtureResultScoreDto;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isLive?: boolean;

  @ApiProperty({ required: false, type: FixtureLineupsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => FixtureLineupsDto)
  lineup?: FixtureLineupsDto;

  @ApiProperty({ required: false, enum: GameWeek })
  @IsOptional()
  @IsEnum(GameWeek)
  gameweek?: GameWeek;
}

export class FixtureResultDto {
  @ApiProperty({ enum: Sports })
  @IsEnum(Sports)
  sport: string;

  @ApiProperty({ enum: Division })
  @IsEnum(Division)
  division: string;

  @ApiProperty()
  @IsMongoId()
  season: Types.ObjectId;

  @ApiProperty({ type: FixtureDto })
  @ValidateNested()
  @Type(() => FixtureDto)
  fixtures: FixtureDto;
}

export class SubstitutionDto {
  @ApiProperty()
  @IsMongoId()
  team: Types.ObjectId;

  @ApiProperty()
  @IsMongoId()
  playerOutId: Types.ObjectId;

  @ApiProperty()
  @IsMongoId()
  playerInId: Types.ObjectId;
}

export class UpdateStatsDto {
  @ApiProperty()
  @IsMongoId()
  team: Types.ObjectId;

  @ApiProperty()
  @IsObject()
  stat: PlayerStats;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsMongoId()
  player_id?: Types.ObjectId;
}
