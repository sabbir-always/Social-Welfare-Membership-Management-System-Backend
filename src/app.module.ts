import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { MembersModule } from './modules/members/members.module.js';
import { AuthenticationModule } from './modules/authentication/authentication.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({ useFactory: () => ({ uri: process.env.MONGODB_URI as string }) }),
    AuthenticationModule, MembersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
