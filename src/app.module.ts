import dns from 'node:dns';
if (process.env.NODE_ENV !== 'production') dns.setServers(['8.8.8.8', '1.1.1.1']);
import { AuthenticationModule } from './modules/authentication/authentication.module.js';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { MembersModule } from './modules/members/members.module.js';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { RolesGuard } from './common/guards/roles.guard.js';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { FeeCollectionModule } from './modules/fee-collection/fee-collection.module.js';
import { DashboardModule } from './modules/dashboard/dashboard.module.js';
import { BeneficiariesModule } from './modules/beneficiaries/beneficiaries.module.js';
import { WelfareProgramsModule } from './modules/welfare-programs/welfare-programs.module.js';
import { ExpenseModule } from './modules/expense/expense.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { DonationsModule } from './modules/donations/donations.module.js';
import { DistributionModule } from './modules/distribution/distribution.module.js';
export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot({ throttlers: [{ name: 'default', ttl: 60000, limit: 60 }] }), // 1 minute e max 60 request
    MongooseModule.forRootAsync({ inject: [ConfigService], useFactory: (configService: ConfigService) => ({ uri: configService.getOrThrow<string>('MONGODB_URI') }) }),
    AuthenticationModule, MembersModule, FeeCollectionModule, DashboardModule, BeneficiariesModule, WelfareProgramsModule, ExpenseModule, ReportsModule, DonationsModule, DistributionModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }, { provide: APP_GUARD, useClass: JwtAuthGuard }, { provide: APP_GUARD, useClass: RolesGuard }],
})
export class AppModule { }
