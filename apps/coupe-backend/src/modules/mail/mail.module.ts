import { join } from 'path';
import { MailService } from './mail.service';
// import { ConfigService } from '@nestjs/config';
import { Global, Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import 'dotenv/config';

const { EMAIL_USER, EMAIL_HOST, EMAIL_PASSWORD } = process.env;

@Global()
@Module({
  imports: [
    MailerModule.forRootAsync({
      useFactory: async () => ({
        transport: {
          secure: false,
          port: 587,
          host: EMAIL_HOST,
          auth: {
            user: EMAIL_USER,
            pass: EMAIL_PASSWORD,
          },
        },
        defaults: {
          from: `"Coupe de Escriva" <sport@pau.edu.ng>`,
        },
        template: {
          dir: join(__dirname, '..', '../src/modules/mail/templates'),
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
      }),
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
