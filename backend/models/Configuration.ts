import mongoose, { Schema } from 'mongoose';
import type { Document, Types } from 'mongoose';

export interface IConfiguration extends Document {
  userId: Types.ObjectId;
  vehicleId: Types.ObjectId;
  title: string;
  selectedPower: {
    name: string;
    output: string;
    range: string;
    priceDelta: number;
  };
  selectedAero: {
    name: string;
    effect: string;
    priceDelta: number;
  };
  selectedColour: {
    name: string;
    finishType: string;
    dot: string;
    tone: string;
    side: string;
    top: string;
    priceDelta: number;
  };
  selectedWheel: {
    name: string;
    subtitle: string;
    hubIndex: number;
    priceDelta: number;
  };
  selectedInterior: {
    name: string;
    trim: string;
    assetId: string;
    priceDelta: number;
  };
  selectedInteriorColour: {
    name: string;
    swatch: string;
    stitch: string;
    priceDelta: number;
  };
  selectedPackages: Array<{
    id: string;
    name: string;
    summary: string;
    priceDelta: number;
  }>;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

const configurationSchema = new Schema<IConfiguration>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vehicleId: {
      type: Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Bespoke Commission',
    },
    selectedPower: {
      name: { type: String, required: true },
      output: { type: String, required: true },
      range: { type: String, required: true },
      priceDelta: { type: Number, default: 0, min: 0 },
    },
    selectedAero: {
      name: { type: String, required: true },
      effect: { type: String, required: true },
      priceDelta: { type: Number, default: 0, min: 0 },
    },
    selectedColour: {
      name: { type: String, required: true },
      finishType: { type: String, default: 'Metallic' },
      dot: { type: String, required: true },
      tone: { type: String, required: true },
      side: { type: String, required: true },
      top: { type: String, required: true },
      priceDelta: { type: Number, default: 0, min: 0 },
    },
    selectedWheel: {
      name: { type: String, required: true },
      subtitle: { type: String, default: 'Forged Aluminium' },
      hubIndex: { type: Number, required: true },
      priceDelta: { type: Number, default: 0, min: 0 },
    },
    selectedInterior: {
      name: { type: String, required: true },
      trim: { type: String, required: true },
      assetId: { type: String, required: true },
      priceDelta: { type: Number, default: 0, min: 0 },
    },
    selectedInteriorColour: {
      name: { type: String, required: true },
      swatch: { type: String, required: true },
      stitch: { type: String, required: true },
      priceDelta: { type: Number, default: 0, min: 0 },
    },
    selectedPackages: [
      {
        _id: false,
        id: { type: String, required: true },
        name: { type: String, required: true },
        summary: { type: String, default: '' },
        priceDelta: { type: Number, default: 0, min: 0 },
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

configurationSchema.index({ userId: 1, updatedAt: -1 });

export const Configuration = mongoose.model<IConfiguration>('Configuration', configurationSchema);
