import { Authentication, AuthenticationDocument } from '../authentication/authentication.schema.js';
import { FeeCollection, FeeCollectionDocument } from '../fee-collection/fee-collection.schema.js';
import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Members, MembersDocument } from '../members/members.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

// Positive = Up, Negative = Down, Zero = No Change
const TrendCount = (current: number, previous: number): number => current - previous;

const TrendDirection = (count: number): 'up' | 'down' | 'neutral' => {
    if (count > 0) return 'up';
    if (count < 0) return 'down';
    return 'neutral';
};

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(Authentication.name) private readonly AuthenticationModel: Model<AuthenticationDocument>,
        @InjectModel(Members.name) private readonly MembersModel: Model<MembersDocument>,
        @InjectModel(FeeCollection.name) private readonly FeeCollectionModel: Model<FeeCollectionDocument>
    ) { }

    async show() {
        try {
            const now = new Date();
            const PreviousMonthOnly = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const CurrentMonthOnly = new Date(now.getFullYear(), now.getMonth(), 1);

            const [TotalMembers, TotalPreviousMembers, TotalCurrentMembers, TotalApprovedMembers, ApprovedBeforeThisMonth] = await Promise.all([
                this.MembersModel.countDocuments(), // All Members
                this.MembersModel.countDocuments({ createdAt: { $gte: PreviousMonthOnly, $lt: CurrentMonthOnly } }), // Previous Month Only
                this.MembersModel.countDocuments({ createdAt: { $gte: CurrentMonthOnly, $lte: now } }), // Current Month Only
                this.MembersModel.countDocuments({ status: 'approved' }), // Approved Members Only
                this.MembersModel.countDocuments({ status: 'approved', createdAt: { $lt: CurrentMonthOnly } }), // Approved before this month
            ])

            // Total: ei mash e koyta barlo
            const TotalMembersTrend = TrendCount(TotalMembers, TotalMembers - TotalCurrentMembers);
            // Current: ager mash er cheye koyta beshi/kom
            const CurrentMembersTrend = TrendCount(TotalCurrentMembers, TotalPreviousMembers);
            // Approved: ei mash e koyta approved barlo
            const ApprovedMembersTrend = TrendCount(TotalApprovedMembers, ApprovedBeforeThisMonth);

            return {
                success: true,
                message: "Dashboard Fetched Success",
                payload: {
                    total_members: {
                        value: TotalMembers,
                        trend_count: TotalMembersTrend,
                        trend_direction: TrendDirection(TotalMembersTrend)
                    },
                    total_current_members: {
                        value: TotalCurrentMembers,
                        trend_count: CurrentMembersTrend,
                        trend_direction: TrendDirection(CurrentMembersTrend)
                    },
                    total_approved_members: {
                        value: TotalApprovedMembers,
                        trend_count: ApprovedMembersTrend,
                        trend_direction: TrendDirection(ApprovedMembersTrend)
                    },
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    };
}