import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { HAZARDS, KINDS, STATUSES } from "./kinds";

const pointSchema = new Schema(
  {
    type: { type: String, enum: ["Point"], required: true },
    // Longitude first.
    coordinates: { type: [Number], required: true, default: undefined },
  },
  { _id: false },
);

const pileSchema = new Schema(
  {
    _id: { type: String, required: true },
    kind: { type: String, enum: KINDS, required: true },
    hazards: { type: [{ type: String, enum: HAZARDS }], default: [] },
    volunteerOk: { type: Boolean, required: true },
    // Left out completely when unknown. A null or half-empty point breaks the 2dsphere index.
    loc: { type: pointSchema, default: undefined },
    accuracy: { type: Number, default: undefined },
    nishani: { type: String, default: "" },
    photo: {
      publicId: { type: String, required: true },
      sha256: { type: String, required: true },
    },
    status: { type: String, enum: STATUSES, required: true },
    demo: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);
pileSchema.index({ loc: "2dsphere" });
pileSchema.index({ volunteerOk: 1, createdAt: -1 });

const limitSchema = new Schema(
  {
    _id: { type: String, required: true },
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);
limitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type PileRow = InferSchemaType<typeof pileSchema>;
type LimitRow = InferSchemaType<typeof limitSchema>;

// Reuse compiled models across dev reloads.
export const Pile =
  (mongoose.models.Pile as Model<PileRow> | undefined) ??
  mongoose.model<PileRow>("Pile", pileSchema, "piles");

export const Limit =
  (mongoose.models.Limit as Model<LimitRow> | undefined) ??
  mongoose.model<LimitRow>("Limit", limitSchema, "limits");
