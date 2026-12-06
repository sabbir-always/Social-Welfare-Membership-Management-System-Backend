import { Authentication, AuthenticationDocument } from '../../modules/authentication/authentication.schema.js';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Model, Types } from 'mongoose';


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(@InjectModel(Authentication.name) private readonly AuthModel: Model<AuthenticationDocument>, configService: ConfigService) {
        super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), ignoreExpiration: false, secretOrKey: configService.getOrThrow<string>('JWT_SECRET_ACCESS_TOKEN'), algorithms: ['HS256'] });
    }

    async validate(payload: { sub: string }) {
        if (!payload || typeof payload.sub !== 'string' || !Types.ObjectId.isValid(payload.sub)) {
            throw new UnauthorizedException('Invalid token');
        }

        const user = await this.AuthModel.findById(payload.sub).select('role status').lean().exec();
        if (!user || user.status !== 'active') {
            throw new UnauthorizedException('Invalid or inactive account');
        }

        return { _id: String(user._id), role: user.role };
    }
}
