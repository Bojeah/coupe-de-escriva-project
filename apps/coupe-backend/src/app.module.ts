import { AppController } from './app.controller';
import { AppService } from './app.service';
// import { ServeStaticModule } from '@nestjs/serve-static';
// import { join } from 'path';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  utilities as nestWinstonModuleUtilities,
  WinstonModule,
} from 'nest-winston';
import * as winston from 'winston';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { CampusAwareThrottlerGuard } from './middleware/rate-limit/campus-throttler.guard';
import { ErrorFilter } from './filters/error.filter';
import { Logger, MiddlewareConsumer, Module } from '@nestjs/common';
import { ErrorInterceptor } from './interceptors/error.interceptor';
import { RequestLoggerMiddleware } from '@utils/request-logger.middleware';
import { MongooseModule } from '@nestjs/mongoose';
import { UserModule } from './modules/users/users.module';
import { MailModule } from './modules/mail/mail.module';
import { FixtureResultsModule } from './modules/matches/matches.module';
import { PlayerModule } from './modules/players/players.module';
import { StandingsModule } from './modules/standings/standings.module';
import { TeamModule } from './modules/teams/teams.module';
import { SeasonModule } from './modules/seasons/seasons.module';
import { PostsModule } from './modules/posts/posts.module';
import { VideosModule } from './modules/videos/videos.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          name: 'default',
          ttl: Number(configService.get('THROTTLE_TTL_SECONDS') || 60) * 1000,
          limit: Number(configService.get('THROTTLE_LIMIT') || 100),
        },
        {
          name: 'auth',
          ttl:
            Number(configService.get('AUTH_THROTTLE_TTL_SECONDS') || 900) *
            1000,
          limit: Number(configService.get('AUTH_THROTTLE_LIMIT') || 10),
        },
      ],
    }),
    // ServeStaticModule.forRoot({
    //   rootPath: join(__dirname, '../../..', 'coupe-frontend', 'dist'),
    //   exclude: ['/api*'],
    // }),
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get('DB_URI'),
      }),
      inject: [ConfigService],
    }),
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.ms(),
            nestWinstonModuleUtilities.format.nestLike('MyApp', {
              colors: true,
              prettyPrint: true,
            }),
          ),
        }),
      ],
    }),
    UserModule,
    MailModule,
    FixtureResultsModule,
    PlayerModule,
    StandingsModule,
    TeamModule,
    SeasonModule,
    PostsModule,
    VideosModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    Logger,
    {
      provide: APP_GUARD,
      useClass: CampusAwareThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ErrorInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: ErrorFilter,
    },
  ],
})
export class AppModule {
  constructor() {}

  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
