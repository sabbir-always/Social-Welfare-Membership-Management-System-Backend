import * as bcrypt from 'bcrypt';
import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
export type AuthenticationDocument = HydratedDocument<Authentication>;

@Schema({ timestamps: true })
export class Authentication {
    @Prop({ type: Date, default: null })
    date_and_time: Date | null;

    @Prop({ type: String, default: null })
    date_and_time_formatted: string | null;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 30 })
    first_name: string;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 30 })
    last_name: string;

    @Prop({ type: String, required: true, unique: true, trim: true, lowercase: true, minlength: 3, maxlength: 50 })
    email: string;

    @Prop({ type: String, required: true, unique: true, trim: true, minlength: 11, maxlength: 11 })
    phone: string;

    @Prop({ type: String, required: true, trim: true, select: false, minlength: 6, set: (value: string) => bcrypt.hashSync(value, bcrypt.genSaltSync(10)) })
    password: string;

    @Prop({ type: Date, default: null })
    password_changed_time: Date | null;

    @Prop({ type: [{ _id: false, provider: { type: String, enum: ['google', 'facebook', 'github'] }, provider_id: { type: String } }], default: [] })
    providers: {
        provider_id: string;
        provider: 'google' | 'facebook' | 'github';
    }[];

    @Prop({ type: String, enum: ['superadmin', 'admin', 'agent', 'anonymous'], default: 'anonymous' })
    role: 'superadmin' | 'admin' | 'agent' | 'anonymous';

    @Prop({ type: String, enum: ['active', 'inactive'], default: 'inactive' })
    status: 'active' | 'inactive';
}

export const AuthenticationSchema = SchemaFactory.createForClass(Authentication);
