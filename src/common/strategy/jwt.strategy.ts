import { Authentication, AuthenticationDocument } from '../../modules/authentication/authentication.schema.js';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(@InjectModel(Authentication.name) private readonly AuthModel: Model<AuthenticationDocument>) {
        super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), ignoreExpiration: false, secretOrKey: process.env.JWT_SECRET_ACCESS_TOKEN as string, algorithms: ['HS256'] });
    }

    // token valid hole Passport ei function call kore, return value-i request.user hoy
    async validate(payload: { sub: string }) {
        if (!payload?.sub) throw new UnauthorizedException('Invalid token');
        const user = await this.AuthModel.findById(payload.sub).select('role status').lean();
        if (!user || user.status !== 'active') throw new UnauthorizedException('Account is not active');
        return { _id: String(user._id), role: user.role };
    }
}