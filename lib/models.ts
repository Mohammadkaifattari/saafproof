import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { HAZARDS, KINDS, STATUSES } from "./kinds";
import { HAALS, ITEM_IDS } from "./marks";

const pointSchema = new Schema(
  {
    type: { type: String, enum: ["Point"], required: true },
    // Longitude first.
    coordinates: { type: [Number], required: true, default: undefined },
  },
  { _id: false },
);

const photoSchema = new Schema(
  {
    publicId: { type: String, required: true },
    sha256: { type: String, required: true },
  },
  { _id: false },
);

const claimSchema = new Schema(
  {
    name: { type: String, required: true },
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { _id: false },
);

// Never edited, only added.
const attemptSchema = new Schema(
  {
    at: { type: Date, required: true },
    name: { type: String, required: true },
    photo: { type: photoSchema, required: true },
    items: {
      type: [
        new Schema(
          {
            id: { type: String, enum: ITEM_IDS, required: true },
            haal: { type: String, enum: HAALS, required: true },
          },
          { _id: false },
        ),
      ],
      required: true,
    },
    result: { type: String, enum: ["saaf", "adhoora", "idara"] as const, required: true },
    checkedByAi: { type: Boolean, required: true },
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
    photo: { type: photoSchema, required: true },
    status: { type: String, enum: STATUSES, required: true },
    claim: { type: claimSchema, default: undefined },
    attempts: { type: [attemptSchema], default: [] },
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
