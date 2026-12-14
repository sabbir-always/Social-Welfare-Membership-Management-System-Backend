import { Authentication, AuthenticationDocument } from '../../modules/authentication/authentication.schema.js';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { isObjectIdOrHexString, Model } from 'mongoose';


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(@InjectModel(Authentication.name) private readonly AuthModel: Model<AuthenticationDocument>, configService: ConfigService) {
        super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), ignoreExpiration: false, secretOrKey: configService.getOrThrow<string>('JWT_SECRET_ACCESS_TOKEN'), algorithms: ['HS256'] });
    }

    async validate(payload: { sub: string; iat: number }) {
        if (!payload || typeof payload.sub !== 'string' || !isObjectIdOrHexString(payload.sub)) {
            throw new UnauthorizedException('Invalid token');
        }

        const user = await this.AuthModel.findById(payload.sub).select('role status password_changed_time').lean().exec();
        if (!user || user.status !== 'active' || user.role === 'anonymous') {
            throw new UnauthorizedException('Invalid or inactive account');
        }

        if (user.password_changed_time && Math.floor(user.password_changed_time.getTime() / 1000) > payload.iat) {
            throw new UnauthorizedException('Password changed, please login again');
        }

        return { _id: String(user._id), role: user.role };
    }
}
