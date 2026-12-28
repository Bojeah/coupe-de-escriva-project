import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ParseObjectIdPipe } from './parse-object-id.pipe';
import {
  FixtureResultDto,
  SubstitutionDto,
  TeamLineupDto,
  UpdateStatsDto,
} from '@/modules/matches/dto/create-match.dto';
import { PlayerDto } from '@/modules/players/dto/create-player.dto';
import { CreateTeamsDto } from '@/modules/teams/dto/create-team.dto';
import { StandingDto } from '@/modules/standings/dto/create-standing.dto';
import { UpdateStandingsDto } from '@/modules/standings/dto/update-standing.dto';
import {
  ChangePasswordDto,
  CreateUserDto,
  GoogleLoginDto,
} from '@/modules/users/dto/create-user.dto';

describe('Global ValidationPipe & DTOs', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
  const oid = '507f1f77bcf86cd799439011';

  it('ParseObjectIdPipe accepts valid ObjectIds and rejects invalid ones', () => {
    const idPipe = new ParseObjectIdPipe();
    expect(idPipe.transform(oid)).toBe(oid);
    expect(() => idPipe.transform('not-an-id')).toThrow(BadRequestException);
  });

  it('accepts valid FixtureResultDto and rejects unknown properties', async () => {
    const valid = await pipe.transform(
      {
        sport: 'football',
        division: 'mens',
        season: oid,
        fixtures: {
          home_team_id: oid,
          away_team_id: oid,
          date: '2026-12-28T15:00:00.000Z',
          gameweek: 'GameWeek 1',
        },
      },
      { type: 'body', metatype: FixtureResultDto },
    );
    expect(valid.sport).toBe('football');

    await expect(
      pipe.transform(
        {
          sport: 'football',
          division: 'mens',
          season: oid,
          fixtures: {
            home_team_id: oid,
            away_team_id: oid,
            date: '2026-12-28T15:00:00.000Z',
          },
          extraField: 'nope',
        },
        { type: 'body', metatype: FixtureResultDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('validates TeamLineupDto, SubstitutionDto, and UpdateStatsDto', async () => {
    await expect(
      pipe.transform(
        {
          team_id: oid,
          players: [{ player_id: oid, isSubstitute: false }],
        },
        { type: 'body', metatype: TeamLineupDto },
      ),
    ).resolves.toBeDefined();

    await expect(
      pipe.transform(
        { team: 'bad-id', playerOutId: oid, playerInId: oid },
        { type: 'body', metatype: SubstitutionDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      pipe.transform(
        { team: oid, stat: { goals: 1 }, player_id: oid },
        { type: 'body', metatype: UpdateStatsDto },
      ),
    ).resolves.toBeDefined();
  });

  it('validates PlayerDto, CreateTeamsDto, StandingDto, and UpdateStandingsDto', async () => {
    await expect(
      pipe.transform(
        {
          firstname: 'Ada',
          lastname: 'Lovelace',
          playerNumber: 10,
          season: oid,
          position: 'Forward',
          playerRole: 'Player',
          team: oid,
        },
        { type: 'body', metatype: PlayerDto },
      ),
    ).resolves.toBeDefined();

    await expect(
      pipe.transform(
        { name: 'Blue Jays', sport: 'chess', division: 'mens' },
        { type: 'body', metatype: CreateTeamsDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      pipe.transform(
        {
          team: oid,
          season: oid,
          position: 1,
          metrics: [{ metric: 'Points', value: 3 }],
        },
        { type: 'body', metatype: StandingDto },
      ),
    ).resolves.toBeDefined();

    await expect(
      pipe.transform(
        { position: 2 },
        { type: 'body', metatype: UpdateStandingsDto },
      ),
    ).resolves.toBeDefined();
  });

  it('validates CreateUserDto password match, GoogleLoginDto, and ChangePasswordDto', async () => {
    await expect(
      pipe.transform(
        {
          email: 'a@example.com',
          password: 'Password123',
          cpassword: 'DifferentPassword',
        },
        { type: 'body', metatype: CreateUserDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      pipe.transform(
        { accessToken: '' },
        { type: 'body', metatype: GoogleLoginDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    await expect(
      pipe.transform(
        {
          id: 'bad-id',
          code: 'abc',
          password: 'Password123',
          cpassword: 'Password123',
        },
        { type: 'body', metatype: ChangePasswordDto },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
