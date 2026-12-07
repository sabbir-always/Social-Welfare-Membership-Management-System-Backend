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

    @Prop({ type: Date, default: null })
    date_of_birth: Date | null;

    @Prop({ type: String, enum: ['male', 'female', 'other'], default: null })
    gender: 'male' | 'female' | 'other' | null;

    @Prop({ type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], default: null })
    blood_group: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | null;

    @Prop({ type: String, required: true, enum: ['general', 'life', 'donor', 'executive', 'honorary', 'volunteer'] })
    members_type: 'general' | 'life' | 'donor' | 'executive' | 'honorary' | 'volunteer';

    @Prop({ type: Number, required: true, min: 0, default: 0 })
    members_fee: number;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 50 })
    district: string;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 50 })
    upazila: string;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 50 })
    union: string;

    @Prop({ type: String, required: true, trim: true, minlength: 10, maxlength: 150 })
    address: string;

    @Prop({ type: String, default: null })
    image: string | null;

    @Prop({ type: String, enum: ['pending', 'approved', 'rejected', 'inactive'], default: 'pending' })
    status: 'pending' | 'approved' | 'rejected' | 'inactive';

    @Prop({ type: Types.ObjectId, ref: 'Authentication', required: true })
    created_by: Types.ObjectId;
}

export const MembersSchema = SchemaFactory.createForClass(Members);