import { NextRequest, NextResponse } from "next/server";
import initializeDatabase from "@/dbConfig/dbConfig";
import BlockDetails from "@/models/BlockDetails";

export async function POST(req: NextRequest) {
  try {
    await initializeDatabase();

    const body = await req.json();

    const saved = await BlockDetails.create({
      from: body.from,
      to: body.to,
      amount: body.amount,

      txHash: body.txHash,
      txType: body.txType,

      blockNumber: body.blockNumber,
      gasUsed: body.gasUsed,
    });

    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await initializeDatabase();
    const records = await BlockDetails.find().sort({ createdAt: -1 });

    return NextResponse.json({ success: true, data: records });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
