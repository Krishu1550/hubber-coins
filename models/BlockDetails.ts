import mongoose, { Model } from "mongoose";

interface IBlockDetail {
  to: string;
  from: string;
  amount: string;

  txType: "transfer" | "mint" | "burn";

  createdAt: Date;
}

const BlockDetailSchema = new mongoose.Schema<IBlockDetail>(
  {
    to: { type: String, required: true },
    from: { type: String, required: true },
    amount: { type: String, required: true },
    txType: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const BlockDetails: Model<IBlockDetail> =
  mongoose.models.BlockDetails ||
  mongoose.model<IBlockDetail>("BlockDetails", BlockDetailSchema);

export default BlockDetails;
export type { IBlockDetail };
