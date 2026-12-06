import { Authentication, AuthenticationDocument } from './authentication.schema.js';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';

@Injectable()
export class AuthenticationService {
    constructor(
        @InjectModel(Authentication.name) private readonly authModel: Model<AuthenticationDocument>,
        private readonly jwtService: JwtService,
    ) { }
}
