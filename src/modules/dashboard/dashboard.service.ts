import { Authentication, AuthenticationDocument } from '../authentication/authentication.schema.js';
import { FeeCollection, FeeCollectionDocument } from '../fee-collection/fee-collection.schema.js';
import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Members, MembersDocument } from '../members/members.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

// Positive = Up, Negative = Down, Zero = No Change
const TrendPercentage = (current: number, previous: number): number | null => {
    return previous > 0 ? Number((((current - previous) / previous) * 100).toFixed(1)) : null;
}

const TrendDirection = (percentage: number | null): 'up' | 'down' | 'neutral' | null => {
    if (percentage === null) return null;
    if (percentage > 0) return 'up';
    if (percentage < 0) return 'down';
    return 'neutral';
};

const PreviousMonthOnly = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
const CurrentMonthOnly = new Date(new Date().getFullYear(), new Date().getMonth(), 1)

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(Authentication.name) private readonly AuthenticationModel: Model<AuthenticationDocument>,
        @InjectModel(Members.name) private readonly MembersModel: Model<MembersDocument>,
        @InjectModel(FeeCollection.name) private readonly FeeCollectionModel: Model<FeeCollectionDocument>
    ) { }

    async show() {
        try {
            const [TotalMembers, TotalPreviousMembers, TotalCurrentMembers, TotalApprovedMembers] = await Promise.all([
                this.MembersModel.countDocuments().lean().exec(),
                this.MembersModel.countDocuments({ createdAt: { $gte: PreviousMonthOnly, $lt: CurrentMonthOnly } }).lean().exec(), // Previous Month Only
                this.MembersModel.countDocuments({ createdAt: { $gte: PreviousMonthOnly, $lte: new Date() } }).lean().exec(), // Current Month Only
                this.MembersModel.countDocuments({ status: 'approved' }).lean().exec(), // Approved Members Only
            ])

            const TotalMembersTrend = TrendPercentage(TotalMembers, TotalMembers - TotalCurrentMembers);
            const CurrentMembersTrend = TrendPercentage(TotalCurrentMembers, TotalPreviousMembers);
            const ApprovedMembersTrend = TrendPercentage(TotalApprovedMembers, TotalPreviousMembers);

            return {
                success: true,
                message: "Dashboard Fetched Success",
                payload: {
                    total_members: {
                        value: TotalMembers,
                        trend_percentage: TotalMembersTrend,
                        trend_direction: TrendDirection(TotalMembersTrend)
                    },
                    total_current_members: {
                        value: TotalCurrentMembers,
                        trend_percentage: CurrentMembersTrend,
                        trend_direction: TrendDirection(CurrentMembersTrend)
                    },
                    total_approved_members: {
                        value: TotalApprovedMembers,
                        trend_percentage: ApprovedMembersTrend,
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
