import { authOptions } from "@/lib/nextAuth";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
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

    const User = session?.user;

    if (!User) {
      return NextResponse.json(
        {
          status: false,
          message: "Failed to Get User",
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json(
      {
        status: true,
        message: "User Get Successfully",
        data: User
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Failed To Get User", error);
    return NextResponse.json(
      {
        status: false,
        message: error || "failed to Get User",
      },
      {
        status: 500,
      },
    );
  }
}
