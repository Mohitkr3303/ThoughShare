import { authOptions } from "@/lib/nextAuth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        {
          status: false,
          message: "Unauthorised User",
        },
        {
          status: 500,
        },
      );
    }


    const getAllUser = await prisma.user.findMany({
    omit: {
        isEmailVerified: true,
        isTwoFactorVerified: true,
        password: true,
        provider: true
    }
});

    if (!getAllUser) {
      return NextResponse.json(
        {
          status: false,
          message: "failed to Get All User From Database",
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json(
        {
          status: true,
          message: "Find All User Successfully",
          data: getAllUser
        },
        {
          status: 200,
        },
      );
  } catch (error) {
    console.error("Failed to Get All User: ", error);
    return NextResponse.json(
      {
        status: false,
        message: error || "failed to Get All User",
      },
      {
        status: 500,
      },
    );
  }
}
