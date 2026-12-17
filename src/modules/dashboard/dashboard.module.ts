import { WelfarePrograms, WelfareProgramsSchema } from '../welfare-programs/welfare-programs.schema.js';
import { Authentication, AuthenticationSchema } from '../authentication/authentication.schema.js';
import { FeeCollection, FeeCollectionSchema } from '../fee-collection/fee-collection.schema.js';
import { Beneficiaries, BeneficiariesSchema } from '../beneficiaries/beneficiaries.schema.js';
import { Donations, DonationsSchema } from '../donations/donations.schema.js';
import { Members, MembersSchema } from '../members/members.schema.js';
import { Expense, ExpenseSchema } from '../expense/expense.schema.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Module } from '@nestjs/common';

@Module({
  imports: [MongooseModule.forFeature([
    { name: Authentication.name, schema: AuthenticationSchema },
    { name: Members.name, schema: MembersSchema },
    { name: FeeCollection.name, schema: FeeCollectionSchema },
    { name: Beneficiaries.name, schema: BeneficiariesSchema },
    { name: Donations.name, schema: DonationsSchema },
    { name: Expense.name, schema: ExpenseSchema },
    { name: WelfarePrograms.name, schema: WelfareProgramsSchema }
  ])],
  controllers: [DashboardController],
  providers: [DashboardService]
})
export class DashboardModule { }
