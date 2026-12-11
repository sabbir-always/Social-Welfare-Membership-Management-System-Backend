import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
export type DonationsDocument = HydratedDocument<Donations>;

@Schema({ timestamps: true })
export class Donations {
    @Prop({ type: Date, required: true, default: Date.now })
    date_and_time: Date | null;

    @Prop({ type: String, default: null })
    date_and_time_formatted: string | null;

    @Prop({ type: String, required: true, trim: true, minlength: 2, maxlength: 60 })
    donor_name: string;

    @Prop({ type: String, trim: true, minlength: 11, maxlength: 11, default: null })
    donor_phone: string | null;

    @Prop({ type: Number, required: true, min: 1 })
    amount: number;

    @Prop({ type: String, required: true, enum: ['cash', 'bkash', 'nagad', 'bank', 'other'] })
    donation_method: 'cash' | 'bkash' | 'nagad' | 'bank' | 'other';

    // @Prop({ type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' })
    // status: 'pending' | 'completed' | 'failed' | 'refunded';

    @Prop({ type: String, trim: true, maxlength: 500, default: null })
    notes: string | null;

    @Prop({ type: Types.ObjectId, ref: 'Authentication', default: null })
    collected_by: Types.ObjectId;
}
export const DonationsSchema = SchemaFactory.createForClass(Donations);
