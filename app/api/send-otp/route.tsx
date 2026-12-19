import redisConnection from "@/lib/redis";
import { resend } from "@/lib/resend";
import OtpEmail from "@/template/otp-email";
import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import z from "zod";

const otpSchema = z.object({
  email: z.email(), 
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validateEmail: any = otpSchema.safeParse(body);

    if (!validateEmail.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            z.flattenError(validateEmail.error) || "Something went wrong",
        },
        { status: 401 },
      );
    }

    const { email } = validateEmail.data;

    const otpGenerate: string = randomInt(100000, 1000000).toString();
    const redis = await redisConnection();

    await redis.set(`project-4-otp:${email}`, otpGenerate, {
      expiration: {
        type: "EX",
        value: 300,
      },
    });

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to: email,
      subject: "Your verification code",
      react: OtpEmail({
        otp: otpGenerate,
        appName: "ThoughtShare",
      }),
    });

    // const { data, error } = await resend.emails.send({
    //   from: "ThoughtShare <onboarding@resend.dev>",
    //   to: "mohit.hatwal.2004@gmail.com",
    //   subject: "Your verification code",
    //   react: OtpEmail({
    //     otp: otpGenerate,
    //     appName: "ThoughtShare",
    //   }),
    // });

    // console.log(" data, error : ", data, error);

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message || "Unable to send OTP" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
      emailId: data,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error || "Failed to Send OTP" },
      { status: 500 },
    );
  }
}
