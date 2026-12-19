import { authOptions } from "@/lib/nextAuth";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const UserId = Number(session?.user.id);
    if (!UserId) {
      return NextResponse.json(
        {
          status: false,
          message: "Failed to Get User ID",
        },
        {
          status: 500,
        },
      );
    }

    


  } catch (error) {
    console.error("Failed To Get Todos List: ", error);
    return NextResponse.json(
      {
        status: false,
        message: "Failed to Logout User",
      },
      {
        status: 500,
      },
    );
  }
}
