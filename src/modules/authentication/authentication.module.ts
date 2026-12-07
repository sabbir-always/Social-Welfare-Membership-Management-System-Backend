import { Module } from '@nestjs/common';
import { AuthenticationController } from './authentication.controller.js';
import { AuthenticationService } from './authentication.service.js';
import { Authentication, AuthenticationSchema } from './authentication.schema.js';
import { JwtStrategy } from '../../common/strategy/jwt.strategy.js';
import { PassportModule } from '@nestjs/passport';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    PassportModule,
    MongooseModule.forFeature([{ name: Authentication.name, schema: AuthenticationSchema }]),
    JwtModule.registerAsync({ global: true, inject: [ConfigService], useFactory: (configService: ConfigService) => ({ secret: configService.getOrThrow<string>('JWT_SECRET_ACCESS_TOKEN'), signOptions: { expiresIn: '15m' } }) })],
  controllers: [AuthenticationController],
  providers: [AuthenticationService, JwtStrategy],
})
export class AuthenticationModule { }
