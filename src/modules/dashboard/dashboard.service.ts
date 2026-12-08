import { Authentication, AuthenticationDocument } from '../authentication/authentication.schema.js';
import { FeeCollection, FeeCollectionDocument } from '../fee-collection/fee-collection.schema.js';
import { Members, MembersDocument } from '../members/members.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';

@Injectable()
export class DashboardService {
    constructor(
        @InjectModel(Authentication.name) private readonly AuthenticationModel: Model<AuthenticationDocument>,
        @InjectModel(Members.name) private readonly MembersModel: Model<MembersDocument>,
        @InjectModel(FeeCollection.name) private readonly FeeCollectionModel: Model<FeeCollectionDocument>
    ) { }
}
