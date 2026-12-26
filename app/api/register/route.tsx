import { prisma } from "@/lib/prisma";
import redisConnection from "@/lib/redis";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { randomBytes, randomInt } from "node:crypto";

export async function POST(request: NextRequest) {
  try {
    const { username, email, password } = await request.json();

    if ([username, email, password].some((value) => value === ""))
      return NextResponse.json({
        status: false,
        message: "All Fields is required",
      },{
        status: 401 
      });

    const existedUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { name: username }],
      },
    });

    if (existedUser) {
      return NextResponse.json({
        status: false,
        message: "User Already Existed",
      },{
        status: 500
      });
    }

    const passwordEncryption = await bcrypt.hash(password, 10);

    if (!passwordEncryption) {
      return NextResponse.json({
        status: false,
        message: "Failed to Encrypt password",
      },{
        status: 500
      });
    }

    const createUser = await prisma.user.create({
      data: {
        name: username,
        email,
        password: passwordEncryption,
        provider: "Credentials",
        isEmailVerified: true
      },
    });

    if (!createUser) {
      return NextResponse.json(
        {
          status: false,
          message: "Failed to Create User",
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json(
      {
        status: true,
        message: "User Register Successfully"
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Failed To Register User", error);
    return NextResponse.json({
      status: false,
      message: error || "Failed to register User"
    },{
        status: 500
      });
  }
}
