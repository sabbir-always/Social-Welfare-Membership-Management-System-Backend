import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type MembersDocument = HydratedDocument<Members>;

@Schema({ timestamps: true })
export class Members {
    @Prop({ type: Date, required: true, default: Date.now })
    date_and_time: Date | null;

    @Prop({ type: String, default: null })
    date_and_time_formatted: string | null;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 30 })
    first_name: string;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 30 })
    last_name: string;

    @Prop({ type: String, required: true, unique: true, trim: true, minlength: 11, maxlength: 11 })
    phone: string;

    @Prop({ type: String, required: true, unique: true, trim: true, })
    nid_number: string;

    @Prop({ type: String, required: true, enum: ['male', 'female', 'other'] })
    gender: 'male' | 'female' | 'other' | null;

    @Prop({ type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], default: null })
    blood_group: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | null;

    @Prop({ type: String, required: true, enum: ['weekly', 'monthly', 'yearly', 'donation'] })
    members_type: 'weekly' | 'monthly' | 'yearly' | 'donation';

    @Prop({ type: Number, required: true, min: 0, default: 0 })
    members_fee: number;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 50 })
    district: string;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 50 })
    upazila: string;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 50 })
    union: string;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 50 })
    village: string;

    @Prop({ type: { public_id: String, secure_url: String }, _id: false, default: null })
    image: { public_id: string; secure_url: string } | null;

    @Prop({ type: String, enum: ['pending', 'approved', 'rejected', 'inactive'], default: 'pending' })
    status: 'pending' | 'approved' | 'rejected' | 'inactive';

    @Prop({ type: Types.ObjectId, ref: 'Authentication', default: null })
    created_by: Types.ObjectId;
}

export const MembersSchema = SchemaFactory.createForClass(Members);