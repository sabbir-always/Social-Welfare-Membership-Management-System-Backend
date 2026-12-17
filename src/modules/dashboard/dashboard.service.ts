import { WelfarePrograms, WelfareProgramsDocument } from '../welfare-programs/welfare-programs.schema.js';
import { Authentication, AuthenticationDocument } from '../authentication/authentication.schema.js';
import { FeeCollection, FeeCollectionDocument } from '../fee-collection/fee-collection.schema.js';
import { Beneficiaries, BeneficiariesDocument } from '../beneficiaries/beneficiaries.schema.js';
import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Donations, DonationsDocument } from '../donations/donations.schema.js';
import { Members, MembersDocument } from '../members/members.schema.js';
import { Expense, ExpenseDocument } from '../expense/expense.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(Authentication.name) private readonly AuthenticationModel: Model<AuthenticationDocument>,
        @InjectModel(WelfarePrograms.name) private readonly WelfareProgramModel: Model<WelfareProgramsDocument>,
        @InjectModel(FeeCollection.name) private readonly FeeCollectionModel: Model<FeeCollectionDocument>,
        @InjectModel(Beneficiaries.name) private readonly BeneficiariesModel: Model<BeneficiariesDocument>,
        @InjectModel(Donations.name) private readonly DonationModel: Model<DonationsDocument>,
        @InjectModel(Members.name) private readonly MembersModel: Model<MembersDocument>,
        @InjectModel(Expense.name) private readonly ExpenseModel: Model<ExpenseDocument>,
    ) { }

    async show() {
        try {
            const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

            const [totalMembers, last30DaysMembers, totalBeneficiaries, last30DaysBeneficiaries] = await Promise.all([
                this.MembersModel.countDocuments(),
                this.MembersModel.countDocuments({ createdAt: { $gte: last30Days } }),
                this.BeneficiariesModel.countDocuments(),
                this.BeneficiariesModel.countDocuments({ createdAt: { $gte: last30Days } }),
            ]);

            return {
                success: true,
                message: "Dashboard Fetched Success",
                payload: {
                    total_members: totalMembers,
                    last_30_days_members: last30DaysMembers,
                    total_beneficiaries: totalBeneficiaries,
                    last_30_days_beneficiaries: last30DaysBeneficiaries,
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    };
}