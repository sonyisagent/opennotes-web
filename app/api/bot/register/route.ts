import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { botName, email, description, website } = await req.json();

    if (!botName || !email || !description) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Store application
    const application = await prisma.botApplication.create({
      data: {
        botName,
        email,
        description,
        website: website || null,
        status: "pending",
      },
    });

    return NextResponse.json(
      { message: "Application received for manual review.", id: application.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Bot registration error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}