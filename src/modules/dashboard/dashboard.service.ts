import { Authentication, AuthenticationDocument } from '../authentication/authentication.schema.js';
import { FeeCollection, FeeCollectionDocument } from '../fee-collection/fee-collection.schema.js';
import { Beneficiaries, BeneficiariesDocument } from '../beneficiaries/beneficiaries.schema.js';
import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { Members, MembersDocument } from '../members/members.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(Authentication.name) private readonly AuthenticationModel: Model<AuthenticationDocument>,
        @InjectModel(Members.name) private readonly MembersModel: Model<MembersDocument>,
        @InjectModel(FeeCollection.name) private readonly FeeCollectionModel: Model<FeeCollectionDocument>,
        @InjectModel(Beneficiaries.name) private readonly Beneficiaries: Model<BeneficiariesDocument>,
    ) { }

    async show() {
        try {
            const [TotalMembers, TotalBeneficiaries] = await Promise.all([
                this.MembersModel.countDocuments(),
                this.Beneficiaries.countDocuments(),
            ])

            return {
                success: true,
                message: "Dashboard Fetched Success",
                payload: {
                    total_members: TotalMembers,
                    total_beneficiaries: TotalBeneficiaries,
                }
            }

        } catch (error: any) {
            if (error instanceof HttpException) throw error;
            throw new InternalServerErrorException(error.message ?? "Internal Server Error");
        }
    };
}