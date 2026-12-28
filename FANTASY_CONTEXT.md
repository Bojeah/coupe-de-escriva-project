# Coupe de Escriva: current-system context for fantasy-feature design

## Evidence and scope

This describes the source and configuration present in the checkout, not a live database or a verified deployment. The repository already had extensive staged and unstaged changes when inspected; this file is the only file added for this request. No secret values, environment values, seed-row contents, or player names are reproduced here. References below are repository-relative paths.

The codebase does not contain database migration files. MongoDB models are defined by Mongoose schemas. Development seed files are explicitly described as fictional; do not treat them as authoritative live tournament data. The seed shape/count summary below is from those files, not a query against production.

## 1. Overview and pages

The site is the public-facing Coupe de Escriva multisport tournament site for Pan-Atlantic University. Visitors can browse fixtures/results, standings, teams, player profiles/stats, news posts, and YouTube highlights. Registered users can create an account and sign in; administrators have UI controls and guarded API access to enter tournament content. There is no fantasy-game user/account, scoring, team-building, draft, transfer-window, or private-league feature in the backend. The site README describes the product as the university tournament website and advertises football, basketball, and volleyball (`README.md`).

Routes declared in `apps/coupe-frontend/src/App.tsx`:

| Route | Current purpose / implementation |
|---|---|
| `/` | Landing/marketing page (`pages/Home/LandingPage.tsx`). |
| `/home` | Tournament home/dashboard (`pages/Home/HomePage.tsx`), with home fixtures, standings, posts, photos/highlights and team/hero components where data is available. |
| `/login` | Email/password and Google sign-in UI (`pages/Auth/Login.tsx`). |
| `/signup` | Account registration (`pages/Auth/SignUp.tsx`). |
| `/recover-password` | Request password reset (`pages/Auth/RecoverPassword.tsx`). |
| `/reset-password` | Reset form; receives `id` and `code` query parameters after the backend redirect (`pages/Auth/ResetPassword.tsx`). |
| `/fantasy` | **Not implemented**: only renders “Fantasy Coupe Coming Soon...” inside the common layout (`pages/Fantasy-Coupe/FantasyCoupePage.tsx`). |
| `/matches` | Fixtures/results with season, sport, division and gameweek selectors. Admins see the add-fixture action (`pages/Matches/MatchesPage.tsx`). |
| `/matches/:id` | Match details, lineups, player statistics, and admin start/end/lineup/stats actions (`pages/Matches/MatchDetails.tsx`). |
| `/players` | Player directory filtered by season/sport/division/team; admin add/edit controls (`pages/Players/PlayersPage.tsx`). |
| `/standings` | Season/sport/division standings (`pages/Standings/StandingsPage.tsx`). |
| `/stats` | Sortable player leaderboard for the selected sport stat and season/division (`pages/Stats/StatsPage.tsx`). |
| `/table-predictor` | **Half-built/placeholder**: renders the text “TablePredictorPage” only (`pages/Table-Predictor/TablePredictorPage.tsx`). |
| `/teams` | Four hardcoded team-brand tiles (`pages/Teams/TeamsPage.tsx`). |
| `/teams/:name` | Team detail view, with squad, standings and fixture-related sections; route labels/brand assets are hardcoded (`pages/Teams/TeamDetails.tsx`). |
| `/videos` | YouTube video list/highlights (`pages/Media/VideosPage.tsx`). |
| `/posts` | News/posts (`pages/Media/PostsPage.tsx`). |
| `/posts/:id` | Individual post (`pages/Media/PostPage.tsx`). |
| `*` | Not-found page (`pages/Errors/NotFound.tsx`). |

`pages/Media/PicturesPage.tsx` exists but its contents are commented out and it is not routed. There is no corresponding backend pictures module/controller. `AddPictureModal.tsx` is also commented/unused. The frontend API slice nevertheless declares picture queries/mutations; see API and quality notes.

## 2. Stack and configuration

- **Monorepo/package manager:** npm workspaces (`apps/*`), Turbo (`package.json`, `turbo.json`). `.nvmrc` pins Node `20.19.0`; package engines also require Node 20.
- **Frontend:** React 18, TypeScript 5.9, React Router 6, Vite 5, Tailwind 3, Flowbite, Redux Toolkit/RTK Query, Redux Persist, Formik/Yup. Versions in package manifests are mostly ranges, not exact pins (`apps/coupe-frontend/package.json`).
- **Backend:** Node/TypeScript, NestJS 10 with Express, Swagger/OpenAPI, class-validator/class-transformer, Passport/JWT, bcrypt, Winston. Manifest versions are ranges (`apps/coupe-backend/package.json`).
- **Database/ODM:** MongoDB through Mongoose 8 and `@nestjs/mongoose`. There is no relational ORM. There are no migration scripts or schema-version migrations in the checkout.
- **Authentication:** custom JWT bearer-like token passed in `x-access-token`; bcrypt password hashes; Google OAuth is integrated through a browser access-token flow. A Passport Google strategy exists, but its redirect routes are commented out.
- **Hosting:** README claims the frontend is on Netlify and backend on Render. No Render, Netlify, Docker, or other deployment manifest was found in the repository; actual hosting/runtime configuration is **Unknown**. Do not assume the deployed system matches this checkout.
- **Real-time:** no WebSocket, Socket.IO, SSE, or server push implementation found. The README’s “real-time updates” wording is not backed by a real-time transport. Some RTK Query requests set `refetchOnMountOrArgChange: 10`; this is mount/argument staleness behavior, not periodic polling.
- **Caching:** RTK Query in Redux; `keepUnusedDataFor: 0` in the API slice. Redux Persist persists the root Redux reducer to browser storage. No server-side cache layer found. `@tanstack/react-query` is installed but unused in the inspected source.
- **Background work:** `@nestjs/schedule` runs the YouTube video import cron every 30 minutes (`modules/videos/videos.service.ts`). No other scheduled jobs or queues found.
- **Third parties:** Google OAuth/profile endpoints; YouTube Data API; SMTP email via `@nestjs-modules/mailer`/Nodemailer; Netlify/Render are README-reported hosts. Cloudinary is a declared backend dependency but no Cloudinary use was found. No analytics, payments, or fantasy provider integration found.
- **SSR/PWA:** README claims SSR and PWA. Actual entry point uses `ReactDOM.createRoot`; hydration code is commented out (`apps/coupe-frontend/src/main.tsx`). Vite PWA plugin is commented out (`vite.config.ts`); a custom service-worker source exists but is not wired up. Treat SSR and offline-first/PWA behavior as **not active / unverified**, not implemented capabilities.
- **Environment variable names (values intentionally omitted):** backend `.env.example` lists `DB_URI`, `JWT_SECRET`, `JWT_TIME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `EMAIL_HOST`, `EMAIL_USER`, `EMAIL_PASSWORD`, `CLIENT_URL`, `SERVER_URL`, `APP_NAME`, `APP_DESCRIPTION`, `API_VERSION`, `APP_SERVER_LISTEN_PORT`, `CORS_ORIGINS`, `THROTTLE_TTL_SECONDS`, `THROTTLE_LIMIT`, `CHANNEL_ID`, `API_KEY`. Frontend `.env.example` lists `VITE_REACT_APP_GOOGLE_CLIENT_ID` and `VITE_BACKEND_URL`.
- **API base URL caveat:** the running Nest app has URI versioning enabled but no `@Version()` annotations on controllers. Swagger is configured at `/api`. The frontend RTK Query base URL is hardcoded in `apps/coupe-frontend/src/store/slices/appSlice.ts`; the development proxy in `vite.config.ts` is therefore not the base used by this API slice. The configured runtime/API URL for a real deployment is **Unknown**.

## 3. Data models, schema definitions, and static data

The following are the complete current backend schema and domain interface/enum definitions for persisted tournament and account data, transcribed from the cited files. They are included verbatim to make the actual field contracts explicit. `customTimestampPlugin` adds timestamp fields/hooks/UTC virtuals to schemas where applied (`apps/coupe-backend/src/utils/custom-timestamp.plugin.ts`).

### Fixture-results schema and domain types

Source: `apps/coupe-backend/src/modules/matches/schemas/match.schema.ts`

```typescript
import { HydratedDocument, Types } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';
import { Season } from '@/modules/seasons/schemas/season.schema';
import { Fixture, FixtureResultProps } from '../interfaces/match.interfaces';

export type FixturesResultsDocument = HydratedDocument<FixtureResultProps>;

@Schema({ timestamps: true })
export class FixturesResults {
  @Prop({ required: true })
  sport: string;

  @Prop({ required: true })
  division: string;

  @Prop({ type: Types.ObjectId, ref: Season.name })
  season: Types.ObjectId;

  @Prop({ required: true, type: Object }) // Use Fixture interface directly here
  fixtures: Fixture;
}

export const FixturesResultsSchema =
  SchemaFactory.createForClass(FixturesResults);
FixturesResultsSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/matches/interfaces/match.interfaces.ts`

```typescript
import { Types } from 'mongoose';

// Enums for football positions
export enum FootballPosition {
  Goalkeeper = 'GK',
  RightBack = 'RB',
  LeftBack = 'LB',
  CenterBack = 'CB',
  DefensiveMidfielder = 'DM',
  CentralMidfielder = 'CM',
  AttackingMidfielder = 'AM',
  RightMidfielder = 'RM',
  LeftMidfielder = 'LM',
  RightWinger = 'RW',
  LeftWinger = 'LW',
  Striker = 'ST',
  Substitute = 'SUB',
}

// Enums for football formations
export enum FootballFormation {
  FourFourTwo = '4-4-2',
  FourThreeThree = '4-3-3',
  ThreeFiveTwo = '3-5-2',
  FourTwoThreeOne = '4-2-3-1',
  FourFiveOne = '4-5-1',
  FiveFourOne = '5-4-1',
  FourOneFourOne = '4-1-4-1',
}

// Enums for basketball positions
export enum BasketballPosition {
  PointGuard = 'PG',
  ShootingGuard = 'SG',
  SmallForward = 'SF',
  PowerForward = 'PF',
  Center = 'C',
  SixthMan = '6th Man',
}

// Enums for basketball formations
export enum BasketballFormation {
  ThreeTwo = '3-2',
  FourOne = '4-1',
  FiveOut = '5-Out',
  TwoThree = '2-3',
  OneTwoTwo = '1-2-2',
  Triangle = 'Triangle',
}

// Enums for volleyball positions
export enum VolleyballPosition {
  Setter = 'Setter',
  OutsideHitter = 'Outside Hitter',
  MiddleBlocker = 'Middle Blocker',
  OppositeHitter = 'Opposite Hitter',
  Libero = 'Libero',
  Substitute = 'SUB',
}

// Enums for volleyball formations
export enum VolleyballFormation {
  FiveOne = '5-1',
  SixTwo = '6-2',
  FourTwo = '4-2',
  ThreeThree = '3-3',
  FourFour = '4-4',
}

// Define types for stats
export interface PlayerStats {
  [stat: string]: number;
}

// Define interface for player lineup
interface PlayerLineup {
  stats?: PlayerStats; // Change to PlayerStats (object) instead of PlayerStats[] (array)
  player_id: Types.ObjectId;
  isSubstitute: boolean;
}

export enum GameWeek {
  GameWeek1 = 'GameWeek 1',
  GameWeek2 = 'GameWeek 2',
  GameWeek3 = 'GameWeek 3',
  GameWeek4 = 'GameWeek 4',
  GameWeek5 = 'GameWeek 5',
  GameWeek6 = 'GameWeek 6',
  Finals = 'Finals',
  Playoffs = 'Playoffs',
}

// Define interface for team lineup
export interface TeamLineup {
  team_id: Types.ObjectId;
  players: PlayerLineup[];
}

// Define interface for fixture
export interface Fixture {
  home_team_id: Types.ObjectId;
  away_team_id: Types.ObjectId;
  date: Date;
  result?: {
    home_team_score: number;
    away_team_score: number;
  };
  lineup?: {
    home?: TeamLineup;
    away?: TeamLineup;
  };
  gameweek?: GameWeek;
}

// Define interface for fixture result properties
export interface FixtureResultProps {
  _id?: any;
  sport: string;
  division: string;
  season: any;
  fixtures: Fixture;
  toObject?: () => any;
}
```

### Player schema and domain types

Source: `apps/coupe-backend/src/modules/players/schemas/player.schema.ts`

```typescript
import { HydratedDocument, Types } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  BasketballPosition,
  FootballPosition,
  PlayerProps,
  PlayerRole,
  VolleyballPosition,
} from '../interfaces/player.interfaces';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';
import { Teams } from '@/modules/teams/schemas/team.schema';
import { Season } from '@/modules/seasons/schemas/season.schema';

export type PlayerDocument = HydratedDocument<PlayerProps>;

@Schema({ timestamps: true })
export class Player {
  @Prop()
  firstname: string;

  @Prop()
  lastname: string;

  @Prop()
  playerNumber: number;

  @Prop({ type: Types.ObjectId, ref: Season.name })
  season: Types.ObjectId;

  @Prop()
  position: FootballPosition | BasketballPosition | VolleyballPosition;

  @Prop({ enum: PlayerRole })
  playerRole: PlayerRole;

  @Prop({ type: Types.ObjectId, ref: Teams.name })
  team: Types.ObjectId;

  @Prop()
  profileImage?: string;

  @Prop({
    type: {
      goals: { type: Number },
      assists: { type: Number },
      yellowCards: { type: Number },
      redCards: { type: Number },
      shots: { type: Number },
      shotsOnTarget: { type: Number },
      fouls: { type: Number },
      offsides: { type: Number },
      corners: { type: Number },
      points: { type: Number },
      rebounds: { type: Number },
      blocks: { type: Number },
      steals: { type: Number },
      turnovers: { type: Number },
      fieldGoalsMade: { type: Number },
      fieldGoalsAttempted: { type: Number },
      threePointersMade: { type: Number },
      threePointersAttempted: { type: Number },
      freeThrowsMade: { type: Number },
      freeThrowsAttempted: { type: Number },
    },
  })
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

export const PlayerSchema = SchemaFactory.createForClass(Player);
PlayerSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/players/interfaces/player.interfaces.ts`

```typescript
import { Types } from 'mongoose';

export enum FootballPosition {
  GOALKEEPER = 'Goalkeeper',
  DEFENDER = 'Defender',
  MIDFIELDER = 'Midfielder',
  FORWARD = 'Forward',
}

export enum BasketballPosition {
  POINT_GUARD = 'Point Guard',
  SHOOTING_GUARD = 'Shooting Guard',
  SMALL_FORWARD = 'Small Forward',
  POWER_FORWARD = 'Power Forward',
  CENTER = 'Center',
}

export enum VolleyballPosition {
  SETTER = 'Setter',
  OUTSIDE_HITTER = 'Outside Hitter',
  MIDDLE_BLOCKER = 'Middle Blocker',
  LIBERO = 'Libero',
  OPPOSITE_HITTER = 'Opposite Hitter',
}

export enum PlayerRole {
  CAPTAIN = 'Captain',
  COACH = 'Coach',
  ASSISTANT_COACH = 'Assistant Coach',
  ASSISTANT_CAPTAIN = 'Assistant Captain',
  PLAYER = 'Player',
  // Add more roles as needed
}

export interface PlayerProps {
  _id?: Types.ObjectId;
  firstname: string;
  lastname: string;
  playerNumber: number;
  season: Types.ObjectId;
  position: FootballPosition | BasketballPosition | VolleyballPosition;
  playerRole: PlayerRole;
  team: Types.ObjectId;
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
  profileImage?: string;
  toObject?: () => any;
}
```

### Team schema and domain types

Source: `apps/coupe-backend/src/modules/teams/schemas/team.schema.ts`

```typescript
import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';
import { Division, Sports, TeamsProps } from '../interfaces/team.interfaces';

export type TeamsDocument = HydratedDocument<TeamsProps>;

@Schema({ timestamps: true })
export class Teams {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  sport: Sports;

  @Prop({ required: true })
  division: Division;
}

export const TeamsSchema = SchemaFactory.createForClass(Teams);
TeamsSchema.index({ name: 1, sport: 1, division: 1 }, { unique: true });
TeamsSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/teams/interfaces/team.interfaces.ts`

```typescript
import { Types } from 'mongoose';

export enum Division {
  Mens = 'mens',
  Womens = 'womens',
}

export enum Sports {
  Football = 'football',
  Basketball = 'basketball',
  Volleyball = 'volleyball',
}

export interface TeamsProps {
  _id?: Types.ObjectId;
  name: string;
  sport: Sports;
  division: Division;
  toObject?: () => any;
}
```

### Standing schema and domain types

Source: `apps/coupe-backend/src/modules/standings/schemas/standing.schema.ts`

```typescript
import { HydratedDocument, Types } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import {
  BasketballStandingMetric,
  FootballStandingMetric,
  StandingsProps,
  VolleyballStandingMetric,
} from '../interfaces/standing.interfaces';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';
import { Season } from '@/modules/seasons/schemas/season.schema';
import { Teams } from '@/modules/teams/schemas/team.schema';

export type StandingDocument = HydratedDocument<StandingsProps>;

@Schema({ timestamps: true })
export class Standing {
  @Prop({ type: Types.ObjectId, required: true, ref: Season.name })
  season: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: Teams.name })
  team: Types.ObjectId;

  @Prop({ required: true })
  position: number;

  @Prop({
    default: [],
  })
  metrics: (
    | { metric: FootballStandingMetric; value: number }
    | { metric: BasketballStandingMetric; value: number }
    | { metric: VolleyballStandingMetric; value: number }
  )[];

  @Prop()
  prevPosition?: number;
}

export const StandingSchema = SchemaFactory.createForClass(Standing);
StandingSchema.index({ season: 1, team: 1 }, { unique: true });
StandingSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/standings/interfaces/standing.interfaces.ts`

```typescript
import { Types } from 'mongoose';

export enum FootballStandingMetric {
  PLAYED = 'Played',
  WINS = 'Wins',
  DRAWS = 'Draws',
  LOSSES = 'Losses',
  GOALS_FOR = 'Goals For',
  GOALS_AGAINST = 'Goals Against',
  GOAL_DIFFERENCE = 'Goal Difference',
  POINTS = 'Points',
}

export enum BasketballStandingMetric {
  PLAYED = 'Played',
  WINS = 'Wins',
  LOSSES = 'Losses',
  WINNING_PERCENTAGE = 'Winning Percentage',
  POINTS_FOR = 'Points For',
  POINTS_AGAINST = 'Points Against',
  POINT_DIFFERENCE = 'Point Difference',
  POINTS = 'Points',
}

export enum VolleyballStandingMetric {
  PLAYED = 'Played',
  WINS = 'Wins',
  LOSSES = 'Losses',
  WINNING_PERCENTAGE = 'Winning Percentage',
  SETS_WON = 'Sets Won',
  SETS_LOST = 'Sets Lost',
  SET_DIFFERENCE = 'Set Difference',
  POINTS = 'Points',
}

export interface StandingsProps {
  _id?: Types.ObjectId;
  season: Types.ObjectId;
  team: any;
  position: number;
  metrics: (
    | { metric: FootballStandingMetric; value: number }
    | { metric: BasketballStandingMetric; value: number }
    | { metric: VolleyballStandingMetric; value: number }
  )[];
  prevPosition?: number;
  toObject?: () => any;
}

// {
//   "season": "615f012c9c2dfc6a1fd1d5d8",
//   "team": "615f012c9c2dfc6a1fd1d5d9",
//   "position": 1,
//   "metrics": [
//     {
//       "metric": "Wins",
//       "value": 0
//     },
//     {
//       "metric": "Draws",
//       "value": 0
//     },
//     {
//       "metric": "Losses",
//       "value": 0
//     },
//     {
//       "metric": "Goals For",
//       "value": 0
//     },
//     {
//       "metric": "Goals Against",
//       "value": 0
//     },
//     {
//       "metric": "Goal Difference",
//       "value": 0
//     },
//     {
//       "metric": "Points",
//       "value": 0
//     }
//   ],
//   "prevPosition": 0
// }

// {
//   "season": "615f012c9c2dfc6a1fd1d5d8",
//   "team": "615f012c9c2dfc6a1fd1d5d9",
//   "position": 1,
//   "metrics": [
//     {
//       "metric": "Wins",
//       "value": 0
//     },
//     {
//       "metric": "Losses",
//       "value": 0
//     },
//     {
//       "metric": "Winning Percentage",
//       "value": 0
//     },
//     {
//       "metric": "Points For",
//       "value": 0
//     },
//     {
//       "metric": "Points Against",
//       "value": 0
//     },
//     {
//       "metric": "Point Difference",
//       "value": 0
//     },
//     {
//       "metric": "Points",
//       "value": 0
//     }
//   ],
//   "prevPosition": 0
// }

// {
//   "season": "615f012c9c2dfc6a1fd1d5d8",
//   "team": "615f012c9c2dfc6a1fd1d5d9",
//   "position": 1,
//   "metrics": [
//     {
//       "metric": "Wins",
//       "value": 0
//     },
//     {
//       "metric": "Losses",
//       "value": 0
//     },
//     {
//       "metric": "Winning Percentage",
//       "value": 0
//     },
//     {
//       "metric": "Sets Won",
//       "value": 0
//     },
//     {
//       "metric": "Sets Lost",
//       "value": 0
//     },
//     {
//       "metric": "Set Difference",
//       "value": 0
//     },
//     {
//       "metric": "Points",
//       "value": 0
//     }
//   ],
//   "prevPosition": 0
// }
```

### Season schema and domain type

Source: `apps/coupe-backend/src/modules/seasons/schemas/season.schema.ts`

```typescript
import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';
import { SeasonProps } from '../interfaces/season.interfaces';

export type SeasonDocument = HydratedDocument<SeasonProps>;

@Schema({ timestamps: true })
export class Season {
  @Prop({ unique: true, required: true })
  season: string;

  @Prop({ default: false })
  currentSeason: boolean;
}

export const SeasonSchema = SchemaFactory.createForClass(Season);
SeasonSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/seasons/interfaces/season.interfaces.ts`

```typescript
export interface SeasonProps {
  _id?: string;
  season: string;
  currentSeason: boolean;
  toObject?: () => any;
}
```

### Post schema and domain type

Source: `apps/coupe-backend/src/modules/posts/schemas/post.schema.ts`

```typescript
import { HydratedDocument, Types } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';
import { PostProps } from '../interfaces/post.interfaces';
import { Season } from '@/modules/seasons/schemas/season.schema';

export type PostsDocument = HydratedDocument<PostProps>;

@Schema({ timestamps: true })
export class Post {
  @Prop({ type: Types.ObjectId, ref: Season.name })
  season: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({})
  image?: string;

  @Prop({ required: true })
  content: string;

  @Prop({ required: true })
  author: string;
}

export const PostSchema = SchemaFactory.createForClass(Post);
PostSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/posts/interfaces/post.interfaces.ts`

```typescript
import { Types } from 'mongoose';

export interface PostProps {
  _id?: Types.ObjectId;
  season: Types.ObjectId;
  title?: string;
  image?: string;
  content?: string;
  author?: string;
  toObject?: () => any;
}
```

### Video schema and domain type

Source: `apps/coupe-backend/src/modules/videos/schemas/video.schema.ts`

```typescript
import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';
import { VideoProps } from '../interfaces/video.interfaces';

export type VideosDocument = HydratedDocument<VideoProps>;

@Schema({ timestamps: true })
export class Video {
  @Prop({ unique: true, required: true })
  videoId: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  publishedAt: string;

  @Prop({ required: true })
  duration: string;

  @Prop({ required: true })
  tags: string[];
}

export const VideoSchema = SchemaFactory.createForClass(Video);
VideoSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/videos/interfaces/video.interfaces.ts`

```typescript
export interface VideoProps {
  videoId: string;
  title: string;
  description: string;
  publishedAt: string;
  duration: string;
  tags: string[];
  toObject?: () => any;
}

// Define type for the array of videos with details
export type VideosWithDetails = VideoProps[];
```

### User, verification, and password-recovery schemas/types

Source: `apps/coupe-backend/src/modules/users/schemas/user.schema.ts`

```typescript
import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';
import { UserProps } from '../interfaces/user.interfaces';

export type UserDocument = HydratedDocument<UserProps>;

enum Role {
  User = 'user',
  Admin = 'admin',
  Client = 'client',
}

@Schema({ timestamps: true })
export class User {
  @Prop()
  firstname: string;

  @Prop()
  lastname: string;

  @Prop()
  profileImage: string;

  @Prop()
  password: string;

  @Prop({ unique: true })
  email: string;

  @Prop()
  updated_at: Date;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ type: [String], enum: Object.values(Role), default: [Role.User] })
  roles: Role[];

  @Prop({ default: false })
  isBanned: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/users/schemas/userEmailVerification.schema.ts`

```typescript
import { Types } from 'mongoose';
import { User } from './user.schema';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';

@Schema({ timestamps: true })
export class UserEmailVerification {
  @Prop({ type: Types.ObjectId, required: true, ref: User.name })
  user: User;

  @Prop({ required: true })
  emailToken: string;

  @Prop({ default: false })
  isVerified: boolean;
}

export const UserEmailVerificationSchema = SchemaFactory.createForClass(
  UserEmailVerification,
);

UserEmailVerificationSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/users/schemas/passwordRecover.schema.ts`

```typescript
import { Types } from 'mongoose';
import { User } from './user.schema';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { customTimestampPlugin } from '@/utils/custom-timestamp.plugin';

@Schema({ timestamps: true })
export class PasswordRecover {
  @Prop({ type: Types.ObjectId, required: true, ref: User.name })
  user: User;

  @Prop({ required: true })
  code: string;
}

export const PasswordRecoverSchema =
  SchemaFactory.createForClass(PasswordRecover);
PasswordRecoverSchema.plugin(customTimestampPlugin);
```

Source: `apps/coupe-backend/src/modules/users/interfaces/user.interfaces.ts`

```typescript
import { Types } from 'mongoose';

export enum Role {
  User = 'user',
  Admin = 'admin',
}

export interface UserProps {
  id?: string;
  _id?: string;
  firstname?: string;
  lastname?: string;
  password?: string;
  cpassword?: string;
  company?: Types.ObjectId;
  notifications?: Types.ObjectId;
  email?: string;
  profileImage?: string;
  isVerified?: boolean;
  isRegistered?: boolean;
  roles?: Role[];
  msg?: string;
  isBanned?: boolean;
  code?: string;
  createdAt?: Date;
  updatedAt?: Date;
  toObject?: () => any;
}

export interface AuthProps {
  email?: string;
  password?: string;
}
```

### Relationship, constraints, and indexing notes

- `Season` is referenced by players, standings, fixtures, and posts. `Teams` is referenced by player and standing documents. Fixture team IDs and lineup player IDs are embedded in a `fixtures` object typed as generic `Object`; the schema does not declare/populate those nested fields as typed refs. Service aggregation code manually joins fixture teams.
- A `Player` is one season/team roster record, with its own Mongo `_id`. There is no `personId` or stable cross-season identity. `team` and `season` are references but no schema-level uniqueness prevents duplicate players/jersey numbers.
- A `Standing` is one team/season row; `metrics` is an array of `{metric,value}` unions. `position` and `prevPosition` are numbers. Explicit compound unique index `(season, team)`.
- Unique constraints: `Season.season`, `User.email`, `Video.videoId`, `Teams(name,sport,division)`, `Standing(season,team)`. Mongo `_id` is also present. No other explicit indexes found.
- `Division`: `mens`, `womens`; `Sports`: `football`, `basketball`, `volleyball`; `PlayerRole`: Captain, Coach, Assistant Coach, Assistant Captain, Player; positions are sport-specific. The match file also declares formations, but they are not stored by the fixture model or used by the line-up DTO.
- The persisted schema’s private `Role` enum includes `client`, but exported `users/interfaces/user.interfaces.ts` `Role` includes only `user` and `admin`; signup explicitly assigns `user`. No API to grant/administer roles or clients was found.
- Mongoose timestamps are enabled and custom timestamp plugin also adds `createdAt`/`updatedAt`; no lifecycle/audit-history collection exists.
- DTOs are separate and do not always match the schema. For example, post creation DTO has no `season`, while `Post` has an optional `season` reference. `Fixture` is effectively a mixed embedded object rather than a normalized match/event schema.

### JSON, constants, and spreadsheet data

- `apps/coupe-backend/seed-data/README.md` says the JSON is fictional development data and must be imported manually into an empty development DB. Files: `seasons.json` (1 row), `teams.json` (24), `players.json` (192), `fixturesresults.json` (36), `standings.json` (24), `posts.json` (6), and `videos.json` (3). These quantities describe the checked-in seed snapshot only.
- Seed team dimensions cover all 3 sports × both divisions. The four seed team labels are Blue Jays, Cirok, Madiba, and TSG Walkers (`teams.json`, `seed-data/README.md`). This looks like four named tournament units replicated across sport/division in the seed; the code does not define whether they are faculties, houses, or departments.
- Seed fixture records have `home_team_id`, `away_team_id`, `date`, `result`, `gameweek`, and `isLive`; sample seed weeks span GameWeek 1–3. Seed records are not a formal group/bracket schedule.
- `apps/coupe-frontend/src/utils/constants.ts` duplicates sports, positions, player roles, stats helper, `GameWeek`, fixture/lineup types, and team brand metadata. `teamsList` includes hardcoded sample player entries; the repeated sample personal values are intentionally not reproduced here. Treat these as front-end constants/mock display data, not canonical player identity records.
- `apps/coupe-backend/src/utils/constants.ts` contains unrelated Applicant/Student/Lecturer/Assessment/Course enums; these are not part of tournament models and appear unused by the tournament modules.
- No spreadsheet or other CSV data source was found.

## 4. Tournament structure and standings

- **Sports:** football, basketball, volleyball (enum and seed data).
- **Divisions/gender categories:** `mens` and `womens` (enum and seed data).
- **Tournament units:** `Teams` records have only `name`, `sport`, and `division`. The seed has four labels per sport/division; no faculty/department/house taxonomy, team grouping key, or separate competition object is modeled. Treat the four names and exact membership as seed-only.
- **Stages:** `GameWeek 1` through `GameWeek 6`, `Finals`, and `Playoffs` are enum values in match interfaces. Seed records use the first three gameweeks only. There are no explicit group entities, bracket rounds, advancement rules, or playoff links. A gameweek is only a string field inside the fixture object.
- **Fixtures:** each `FixturesResults` document represents one fixture (despite plural model/collection naming). It has a sport, division, season reference, and one embedded fixture with home/away team IDs, date, optional score, lineups, gameweek, and a DTO-level optional `isLive`. No match-clock/events/periods/sets/bracket slot is modeled.
- **Standings:** rows store position, previous position, and sport-specific metric/value arrays. `create-all` initializes rows from all teams and cycles the position counter back to 1 after every four teams; it does not explicitly partition the counter by sport/division. The code assumes four teams in the sorted sequence.
- **Calculation behavior:** football awards 3 points for a win and 1 for a draw, records W/D/L and goals for/against, and calculates goal difference. Basketball intends 2 points per win and computes point difference/percentage. Volleyball metric enums exist, but the match update switch contains no volleyball standings implementation. The standings ordering compares points, then football goal difference, then team name; it does not apply basketball/volleyball-specific tie-breakers. Some standings are directly editable by admins.
- **Groups/brackets/standings source of truth:** no groups or bracket schema. Match and standing mutations update derived fields procedurally; standings are not computed from a replayable event ledger.

## 5. Players, rosters, positions, transfers

- Individual player records do exist in MongoDB: `firstname`, `lastname`, `playerNumber`, `position`, `playerRole`, `team`, `season`, optional `profileImage`, and aggregate `stats`.
- `_id` is stable for that one database row, but no stable person ID links the same human across sports or seasons. The season field on each player suggests records are scoped to a season; no cross-season deduplication/identity-resolution logic was found.
- A player references one team and one season; no explicit roster collection or roster lock/deadline. Positions are string enums by sport. Players also include non-playing role labels for captain/coach/assistant roles.
- A lineup is stored inside a fixture as home/away `TeamLineup`; it contains team ID and player IDs with `isSubstitute` and optional match-level stats. There is no formation field in the persisted fixture and no minimum/maximum starters, eligibility, or cross-team membership validation in the schema.
- The admin player update endpoint accepts a partial player DTO including team/season, so an admin can change a player’s team/season field, but there is no dedicated transfer operation, history, effective date, audit record, or automatic lineup/stat migration.
- Player `stats` are season-record aggregates and include a set of football/basketball-like fields. The per-match lineup stats are another copy. They are not event records.

## 6. Results and statistics workflow

- **Who enters data / UI:** tournament write controls are intended for admins. Fixture creation is from the admin-only button/modal on `/matches`. Lineups, start/end game, and player stat entry are controls on `/matches/:id`; player create/edit is on `/players`. Server endpoints independently enforce admin guards for writes.
- **Fixture create:** `POST /fixture-results` creates a record from sport, division, season, team IDs, date and optional fixture fields. There is no result yet by default.
- **Start/live:** `PUT /fixture-results/result/:id` takes no request body. It sets `isLive: true`, creating a 0–0 result if absent. It increments played metrics when the result was absent. This is the only explicit “start” operation.
- **Lineups:** `PUT /fixture-results/lineup/:id` takes `team_id` and `players[]` (player ID, substitute flag, optional stats). It writes either the home or away lineup. The UI preloads all players from the selected team and defaults them all to substitutes; checking a player toggles them to non-substitute.
- **Player stats / score:** `PUT /fixture-results/stats/:id` takes `{team, stat, player_id?}`. The UI selects a side, player, relevant stat, and numeric value. The service increments the player’s match-lineup stat and aggregate player stat; for `goals` or `points`, it also increments the side’s score and tries to update standings. The stat payload is additive, not a replacement. It uses only the first stat key to decide whether to update the score. Volleyball standings are not updated by this path.
- **End game:** `PATCH /fixture-results/end-game/:id` only sets `isLive: false`; no explicit `completed` status or timestamp is stored.
- **Match edit:** `PUT /fixture-results/:id` accepts a partial fixture-result DTO and can overwrite fields/scores. This does not establish a coherent recalculation/replay mechanism.
- **Delete:** `DELETE /fixture-results/:id` removes the match document but does not reverse standing/player aggregates.
- **Status model:** no status enum. A fixture has optional `result` and optional `isLive`; scheduled/not-started, active, finished, abandoned, postponed, and cancelled are not fully represented. A false/absent `isLive` alone cannot distinguish scheduled from completed.
- **Corrections/undo:** admins can edit/delete the match or add further positive/negative numeric values through the additive stats endpoint, but there is no explicit stat correction/reversal workflow or audit history. Deleting a match does not undo derived standings/player totals.
- **Bad network/concurrency:** frontend mutations can report errors and provide loading/error modals, but no offline write queue, idempotency key, retry contract, conflict UI, or server-side optimistic concurrency check was found. No database transaction spans match, player, and standings changes. Concurrent admin edits can overwrite or double-apply incremental totals; behavior is not coordinated.
- **Audit:** no audit log, actor ID on score/stat entries, edit history, or immutable event stream found.
- **Potential consistency issues visible in code:** `updateStandings` starts async operations inside `forEach` without awaiting them; volleyball result handling is a placeholder branch; basketball score/standings logic only accounts for scoring while one side leads; standings lookup by team does not include season. These are source-level concerns, not claims that a production incident has occurred (`apps/coupe-backend/src/modules/matches/matches.service.ts`, `modules/standings/standings.service.ts`).

## 7. Users, sign-up, and permissions

- **Account roles:** exported roles are `user` and `admin`. New registrations are always assigned `user`. Admin assignment is not exposed as an endpoint; exact provisioning is **Unknown**. A schema-only `client` role is inconsistent with the exported role enum.
- **Signup:** `POST /user/register` accepts email, password, confirmation password, and optional first/last name/profile image. Password is bcrypt-hashed. Verification email code is generated and sent for unverified users. DTO checks email/password presence and minimum length but does not validate that signup confirmation matches password.
- **Login:** `POST /user/login` compares bcrypt password and returns a JWT token plus a user object. Token is sent on later requests in `x-access-token`. Frontend stores token in localStorage and persists Redux state.
- **Email verification:** link reaches public `GET /user/verify-account/:token`, which marks user and verification record verified and redirects to client login.
- **Google:** frontend gets an OAuth access token and posts it to `POST /user/login-with-google`. A separate Google Passport strategy is configured but its OAuth routes are commented out. The service creates new Google users using a hardcoded shared fallback password in source; this is a security concern. Do not depend on the dormant strategy as an active login route.
- **Password reset:** public request endpoint responds with a generic success for unknown email; code/reset check is email-based. `GET /user/reset-password?code=...` redirects to the frontend with user ID/code. `POST /user/change-password` changes password if code and ID validate.
- **Authorization:** `VerifyLogin` verifies JWT and loads current user. `RolesGuard` independently verifies token, loads user and checks role metadata. Protected write routes require `Role.Admin`; current-user GET/profile update require a valid token. Other reads and auth routes are public. Backend authorization is the security boundary; frontend admin controls are only display logic.
- **Enforcement caveat:** `VerifyLogin` does not reject `isBanned` accounts. JWT creation reads `JWT_SECRET`/`JWT_TIME`; no refresh-token endpoint found. `roles.guard.ts` retrieves current roles from DB, so role changes should affect requests immediately.

## 8. Backend API inventory

The API is NestJS/Express; Swagger setup is `/api`. Paths below omit any URI version prefix because no controller has `@Version()`; the effective version prefix is not explicitly configured on these handlers. “Admin” means `x-access-token` JWT plus `admin` role. Unless stated otherwise, successful reads return JSON object/array; errors generally return `{message}` or the global filter’s `{error:{statusCode,message}}` depending on how the controller handles the exception.

### Root

| Method and path | Input | Output | Required role |
|---|---|---|---|
| `GET /` | None | Text greeting from `AppService` | Public |

### Fixtures and results (`apps/coupe-backend/src/modules/matches/matches.controller.ts`)

Fixture body fields are `sport`, `division`, `season`, and `fixtures`; fixture fields include `home_team_id`, `away_team_id`, `date`, optional `result {home_team_score, away_team_score}`, optional `lineup {home,away}`, optional `gameweek`, and DTO-level optional `isLive`. Lineup player fields: `player_id`, `isSubstitute`, optional `stats` map.

| Method and path | Input | Output | Required role |
|---|---|---|---|
| `POST /fixture-results` | Fixture-result DTO | Created fixture result, HTTP 201 | Admin |
| `GET /fixture-results` | None | All fixture-result documents | Public |
| `GET /fixture-results/:id` | ID path | One aggregation result with home/away teams joined | Public |
| `GET /fixture-results/:seasonId/:division/:sport` | Three path params | Matching fixtures, joined team data, sorted by fixture date descending | Public |
| `PUT /fixture-results/result/:id` | No body | Updated fixture result; starts live and may initialize score 0–0 | Admin |
| `PATCH /fixture-results/end-game/:id` | No body | Updated fixture result with `isLive:false` | Admin |
| `PUT /fixture-results/stats/:id` | `{team, stat: Record<string,number>, player_id?}` | Updated fixture result | Admin |
| `PUT /fixture-results/lineup/:id` | `{team_id, players:[{player_id,isSubstitute,stats?}]}` | Updated fixture result | Admin |
| `PUT /fixture-results/:id/substitute` | `{team, playerOutId, playerInId}` | Saved fixture result; toggles `isSubstitute` on the selected IDs | Admin |
| `PUT /fixture-results/:id` | Partial fixture-result DTO | Updated fixture result | Admin |
| `DELETE /fixture-results/:id` | ID path | HTTP 204, no body | Admin |

### Players (`apps/coupe-backend/src/modules/players/players.controller.ts`)

Create/update player DTO fields: `firstname`, `lastname`, `playerNumber`, `season`, `position`, `playerRole`, `team`, optional `profileImage`, optional `stats`.

| Method and path | Input | Output | Required role |
|---|---|---|---|
| `POST /players` | Player DTO | Created player, HTTP 201 | Admin |
| `GET /players` | None | All players with team/season populated | Public |
| `GET /players/:id` | ID path | One player | Public |
| `GET /players/season/current-season-count` | None | Current-season player count | Public |
| `GET /players/:seasonId/:division/:sport` | Path filters | Players in matching teams/season; team and season populated | Public |
| `GET /players/season/:seasonId` | Season ID | Season players; team/season populated | Public |
| `GET /players/team/:teamId` | Team ID | Team players; team/season populated | Public |
| `PUT /players/:id` | Partial Player DTO | Updated player | Admin |
| `DELETE /players/:id` | ID path | HTTP 204, no body | Admin |

### Teams (`apps/coupe-backend/src/modules/teams/teams.controller.ts`)

Create/update fields: `name`, `sport`, `division`.

| Method and path | Input | Output | Required role |
|---|---|---|---|
| `POST /teams` | Team DTO | Created team, HTTP 201 | Admin |
| `GET /teams` | None | Teams sorted by name/sport | Public |
| `GET /teams/:id` | ID path | One team | Public |
| `PUT /teams/:id` | Partial team DTO | Updated team | Admin |
| `DELETE /teams/:id` | ID path | HTTP 204, no body | Admin |

### Standings (`apps/coupe-backend/src/modules/standings/standings.controller.ts`)

Standing input: `team`, `season`, `position`, `metrics:[{metric,value}]`, optional `prevPosition`.

| Method and path | Input | Output | Required role |
|---|---|---|---|
| `POST /standings` | Standing DTO | Created standing, HTTP 201 | Admin |
| `POST /standings/create-all` | None | Created standing rows, HTTP 201 | Admin |
| `GET /standings` | None | All standings with team/season populated | Public |
| `GET /standings/season/:seasonId` | Season ID | Season standings with team populated | Public |
| `GET /standings/:seasonId/:division/:sport` | Path filters | Matching standings sorted by position | Public |
| `PATCH /standings/:id` | Standing DTO (controller does not use the partial DTO class) | Updated standing and recalculated positions | Admin |
| `DELETE /standings/:id` | ID path | HTTP 204, no body | Admin |

### Seasons (`apps/coupe-backend/src/modules/seasons/seasons.controller.ts`)

Create/update fields: `season`, `currentSeason`.

| Method and path | Input | Output | Required role |
|---|---|---|---|
| `POST /seasons/create` | Season DTO | Created season, HTTP 201 | Admin |
| `GET /seasons` | None | All seasons | Public |
| `GET /seasons/current-season` | None | First record with `currentSeason:true`, or null | Public |
| `GET /seasons/:id` | ID path | One season | Public |
| `PUT /seasons/:id` | Partial season DTO | Updated season | Admin |
| `DELETE /seasons/:id` | ID path | HTTP 204, no body | Admin |

There is no unique constraint limiting the database to one `currentSeason:true` row.

### Users (`apps/coupe-backend/src/modules/users/users.controller.ts`)

| Method and path | Input | Output | Required role |
|---|---|---|---|
| `GET /user` | `x-access-token` header | `{user}` for authenticated user | Any authenticated user |
| `PUT /user` | Partial user DTO; `x-access-token` header | `{updated:true}` | Any authenticated user |
| `POST /user/register` | `email,password,cpassword`; optional `firstname,lastname,profileImage` | `{isRegistered:true,user}` | Public |
| `POST /user/login` | `{email,password}` | Auth status/message, token and user on success | Public |
| `POST /user/login-with-google` | `{accessToken}` | Auth status/message, token and user on success | Public |
| `POST /user/request-password` | `{email}` | `{msg,passwordRequested:true,...}`; unknown email gets generic response | Public |
| `GET /user/verify-account/:token` | Verification token in path | Redirect to client login with message | Public |
| `GET /user/reset-password?code=...` | Code query parameter | Redirect to reset page or recovery page | Public |
| `POST /user/change-password` | `{id,code,password,cpassword}` | `{msg,changed:true}` on accepted operation | Public, code-gated |

The controller also contains commented `/user/google` and `/user/google/redirect` routes; they are not endpoints.

### Posts (`apps/coupe-backend/src/modules/posts/posts.controller.ts`)

Create/update DTO fields: `title`, `content`, `author`, optional `image`; DTO omits season even though the model has an optional season reference.

| Method and path | Input | Output | Required role |
|---|---|---|---|
| `POST /posts` | Post DTO | Created post, HTTP 201 | Admin |
| `GET /posts` | None | All posts | Public |
| `GET /posts/:id` | ID path | One post | Public |
| `GET /posts/season/:seasonId` | Season ID | Season posts | Public |
| `GET /posts/season/:seasonId/posts-with-limit/:limit` | Season ID and integer limit | Limited season posts | Public |
| `PUT /posts/:id` | Partial Post DTO | Updated post | Admin |
| `DELETE /posts/:id` | ID path | HTTP 204, no body | Admin |

### Videos (`apps/coupe-backend/src/modules/videos/videos.controller.ts`)

Video records are fetched from YouTube by a scheduled job; there is no public create/update route.

| Method and path | Input | Output | Required role |
|---|---|---|---|
| `GET /videos` | None | Videos sorted newest first | Public |
| `GET /videos/:id` | ID path | One video record | Public |
| `GET /videos/videos-with-limit/:limit` | Integer limit | Newest videos up to limit | Public |
| `DELETE /videos/:id` | ID path | HTTP 204, no body | Admin |

### Declared frontend API calls with no matching backend endpoint

`apps/coupe-frontend/src/store/slices/appSlice.ts` also declares `GET /pictures/:id`, `GET /pictures/season/:seasonId/:sport`, another limited pictures path, and `POST /pictures`. There is no backend pictures controller/module, so those API calls are **Not implemented** server-side. The API slice also has route/method mismatches noted below.

## 9. Quality, CI, validation, and risk notes

- **Tests:** backend has unit spec files for most controllers/services and authorization guards, plus `test/app.e2e-spec.ts`; frontend has one visible test file, `src/utils/constants.test.ts`. Existing `coverage/` output is present but its freshness is **Unknown**. This context task did not run tests.
- **CI:** `.github/workflows/ci.yml` runs `npm ci`, root lint, root build, and `npm run test:ci` on pushes and pull requests. Dependabot config exists. No deployment job appears in CI.
- **Validation:** global Nest `ValidationPipe` is enabled. Some DTOs use class-validator, but not all fields have validators; no global `whitelist`/`forbidNonWhitelisted` options are set. Some nested objects/types have little or no runtime validation. `cpassword` equality is not checked on signup. API routes are mostly hand-coded and often return error messages directly.
- **Rate limiting:** global `ThrottlerGuard` is installed; configured by `THROTTLE_TTL_SECONDS` and `THROTTLE_LIMIT` (defaults are code-defined, values omitted here).
- **Security headers/CORS:** Helmet enabled. CORS allows configured origins and credentials. Auth token is stored in browser localStorage. No refresh flow. `VerifyLogin` does not reject banned users. Google new-user provisioning uses a hardcoded shared password. Verification/reset codes use `Math.random`; these are security-sensitive flows worth redesigning before relying on them.
- **Backend/frontend endpoint drift:** frontend RTK Query uses hardcoded local API base URL; frontend player season query uses `/players/:seasonId` but backend route is `/players/season/:seasonId`; frontend player update uses `PATCH /players/update/:id` while backend exposes `PUT /players/:id`; frontend standing update uses `PUT /standings/:id` while backend exposes `PATCH /standings/:id`. Picture calls have no backend implementation.
- **Potential current logic defects:** volleyball standings update is a placeholder; match mutations are multi-document and non-transactional; standings calculation has season/team lookup and async-iteration concerns described above; team/group/stage counts are assumed rather than modeled. Stat schema/relevant-stat lists do not fully align (e.g. helper includes MVP while persisted Player stats type does not). Admin fixture-add UI fetches all teams and does not itself enforce the selected sport/division match; server-side validation is also limited.
- **Unused/mock/half-built:** fantasy and table predictor pages are placeholders; picture page/modal are commented and pictures API calls are stale; SSR hydration and Vite PWA setup are inactive; a custom service-worker source and `subscribe = () => {}` stubs exist but are unused; Google Passport redirect routes are commented; Cloudinary and TanStack Query are declared but unused; team labels/branding/sample players are hardcoded in frontend constants.
- **Migrations/backup/audit/operations:** no DB migrations, transaction orchestration, event ledger, audit trail, queue/retry system, offline queue, or conflict-resolution mechanism found. DB hosting, backups, production logs/retention, admin provisioning and operational monitoring are **Unknown**. Winston daily files are configured in backend startup, and request logger warns on 401/404/405.
- **TODOs:** no meaningful TODO/FIXME roadmap for fantasy was found. Existing inline comments include placeholder volleyball standings logic and legacy/commented features. Comments are not proof that those capabilities are active.

## 10. Fantasy readiness

### Reusable as-is (with caution)

- Existing season, sport, division, team and individual player records provide catalog/read infrastructure.
- Player positions and season/team membership can seed a fantasy player pool, after resolving whether player records represent unique people or season-specific roster entries.
- Fixture dates, team references, result scores, and match lineups provide some schedule and performance inputs.
- Match-lineup stats and player aggregate stats provide a starting set of recorded events/aggregates for football and basketball; volleyball support is incomplete.
- JWT accounts and user roles provide a base for identifying fantasy managers, but regular user profile is not yet a fantasy team or competition entry.
- Existing UI route `/fantasy` is reserved but has no implementation.

### Missing / should not be assumed

- Fantasy manager teams, leagues/mini-leagues, invitations, membership, scoring rules/versioning, player prices/budget, player selection/bench/captain, transfers, transfer limits/penalties, deadlines/lock state, chips/boosts, points ledger, rankings, tie-breakers, and user-facing fantasy APIs.
- Person identity across seasons/sports, official roster eligibility/availability, transfer history, roster approval, and lineup validation.
- Stable match event/stat records with actor, timestamp, source, correction/version, period/quarter/set/minute, and idempotent result updates. Existing stats are mostly additive totals.
- A proper match lifecycle/status and reliable live update/refresh strategy.
- Explicit tournament competition, round/group, pool, bracket, advancement, and format rules.
- Consistent sport-specific event and fantasy-stat semantics; volleyball match/standing/stat recording needs implementation.
- Admin attribution/audit, correction/reversal and recalculation/replay. Existing aggregate adjustments cannot safely power an auditable points ledger without a reliable event source.
- Production API configuration and endpoint alignment before using current frontend calls as an integration contract.

### Likely schema/API additions

At minimum, expect new persisted entities for fantasy competitions/seasons, fantasy squads/managers, squad-player selections with slot/captain/vice-captain and price-at-pick, transfer history/deadlines, and per-manager/per-round scoring ledger. Add explicit stable person identity if the same real athlete must persist across seasons. Add a normalized match-event or stat-entry ledger linked to match, player, team, sport, actor, and correction/version; derive both tournament aggregates and fantasy points from this source, with idempotent processing and audit metadata. Model gameweek/round lock times and tournament-stage/group/bracket relations explicitly rather than overloading the existing `GameWeek` string. These are design implications of the current data gaps, not existing code.

## Questions the code cannot answer

1. What are the authoritative current tournament teams, exact team membership, and whether the four seed labels correspond to houses, faculties, departments, or another unit?
2. Are seed JSON files currently loaded anywhere, and does production database content match their season/team/player/fixture counts?
3. What are the official rules for each sport: player eligibility, roster sizes, match periods/sets, scoring, tie-breakers, group allocation, playoffs, finals and advancement?
4. Does each player database row denote one sport-specific roster registration or one human, and how should a human’s identity link across sports and years?
5. Who is permitted to create/promote administrators, and how are banned/verified status and account recovery administered?
6. Which backend/frontend versions and endpoint URLs are actually deployed, and are the local base URL and listed client/server routes corrected in deployment?
7. Is live score display expected to be near-real-time, and what are the network, offline, retry, conflict and score-correction requirements?
8. Who enters official results, when are lineups and statistics locked, who may correct them, and what is the desired audit/approval workflow?
9. What is the authoritative scoring specification for fantasy points, budgets/prices, squad composition, deadlines, transfers, captaincy, leagues and tie-breakers?
10. Is fantasy restricted to one sport/division/season, or must users combine sports and carry teams across seasons?
11. What hosting, MongoDB backup/retention, monitoring, data-protection and operational requirements apply to the real deployment?
