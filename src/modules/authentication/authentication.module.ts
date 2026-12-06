import { Module } from '@nestjs/common';
import { AuthenticationController } from './authentication.controller.js';
import { AuthenticationService } from './authentication.service.js';
import { Authentication, AuthenticationSchema } from './authentication.schema.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { JwtStrategy } from '../../common/strategy/jwt.strategy.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { PassportModule } from '@nestjs/passport';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    PassportModule,
    MongooseModule.forFeature([{ name: Authentication.name, schema: AuthenticationSchema }]),
    JwtModule.registerAsync({ global: true, useFactory: () => ({ secret: process.env.JWT_SECRET_ACCESS_TOKEN as string, signOptions: { expiresIn: '7d' } }) })],
  controllers: [AuthenticationController],
  providers: [AuthenticationService, JwtStrategy, { provide: APP_GUARD, useClass: JwtAuthGuard }, { provide: APP_GUARD, useClass: RolesGuard }],
})
export class AuthenticationModule { }
