import { authOptions } from "@/lib/nextAuth";
import { prisma } from "@/lib/prisma";
import redisConnection from "@/lib/redis";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

const verifySchema = z.object({
  email: z.email().trim(),
  otp: z.string().min(6).max(7),
});

export async function POST(request: NextRequest) {
  try {
    // const session = await getServerSession(authOptions);

    // if (!session?.user.id) {
    //   return NextResponse.json(
    //     { success: false, message: "Unauthorised user" },
    //     { status: 500 },
    //   );
    // }
    const body = await request.json();
    const verifyData = verifySchema.safeParse(body);

    if (!verifyData.success) {
      return NextResponse.json(
        { success: false, message: "Email Or OTP data type error" },
        { status: 500 },
      );
    }

    const { email, otp } = verifyData.data;

    if ([email, otp].some((value) => value?.trim() === "")) {
      return NextResponse.json(
        { success: false, message: "Email Or OTP is empty" },
        { status: 500 },
      );
    }

    const redis = await redisConnection();
    const getSendOTP = await redis.get(`project-4-otp:${email}`);

    if (!getSendOTP) {
      return NextResponse.json(
        { success: false, message: "OTP Expire" },
        { status: 500 },
      );
    }

    if (getSendOTP !== otp) {
      return NextResponse.json(
        { success: false, message: "Invalid OTP. Please Enter Valid OTP" },
        { status: 500 },
      );
    }

    // const verifyUser = await prisma.user.update({
    //   where: {
    //     id: Number(session.user.id),
    //   },
    //   data: {
    //     isEmailVerified: true,
    //   },
    // });

    // if (!verifyUser) {
    //   return NextResponse.json(
    //     { success: false, message: "Email Verification Failed" },
    //     { status: 500 },
    //   );
    // }

    return NextResponse.json(
      { success: true, message: "OTP verify Successfully" },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error || "Failed to Verify Code" },
      { status: 500 },
    );
  }
}
