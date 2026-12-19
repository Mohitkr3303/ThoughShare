"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { registerUserSchema } from "@/lib/validations";

type FormValues = z.infer<typeof registerUserSchema>;

function Register() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    resetField,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(registerUserSchema) });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const handleRegister = async (formData: FormValues): Promise<void> => {
    try {
      setLoading(true);

      const response = await axios.post("/api/register", {
        ...formData,
      });

      if (response.data?.status) {
        router.push("/login");
      }

      resetField("email");
      resetField("username");
      resetField("password");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
      resetField("email");
      resetField("username");
      resetField("password");
    } finally {
      setLoading(false);
      resetField("email");
      resetField("username");
      resetField("password");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold">
            T
          </div>

          <h1 className="text-3xl font-bold tracking-tight">Create Account</h1>

          <p className="mt-2 text-sm text-slate-400">
            Join us and start organizing your todos.
          </p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit(handleRegister)} className="space-y-5">
          {/* Username */}
          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Username
            </label>

            <input
              id="username"
              type="text"
              {...register("username", { required: true })}
              placeholder="Enter your username"
              autoComplete="username"
              minLength={3}
              maxLength={30}
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Email */}

          {/* Email + OTP Verification */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              {...register("email", { required: true })}
              placeholder="Enter your email"
              autoComplete="email"
              disabled={otpVerified}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-indigo-500"
            />

            {/* Send OTP */}
            {!otpSent && !otpVerified && (
              <button
                type="button"
                disabled={otpLoading}
                onClick={async () => {
                  const email = getValues("email");

                  if (!email || errors.email) {
                    setError("Please enter a valid email address.");
                    return;
                  }

                  try {
                    setOtpLoading(true);
                    setError("");

                    await axios.post("/api/send-otp", { email });

                    setOtpSent(true);
                  } catch (err) {
                    setError(
                      axios.isAxiosError(err)
                        ? err.response?.data?.message || "Unable to send OTP."
                        : "Something went wrong.",
                    );
                  } finally {
                    setOtpLoading(false);
                  }
                }}
                className="mt-2 text-sm font-semibold text-indigo-400 hover:text-indigo-300 disabled:opacity-50"
              >
                {otpLoading ? "Sending OTP..." : "Send OTP"}
              </button>
            )}

            {/* OTP Input */}
            {otpSent && !otpVerified && (
              <div className="mt-4">
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Enter 6-digit OTP
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter OTP"
                    className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 tracking-widest outline-none focus:border-indigo-500"
                  />

                  <button
                    type="button"
                    disabled={otp.length !== 6 || otpLoading}
                    onClick={async () => {
                      try {
                        setOtpLoading(true);
                        setError("");

                        const email = getValues("email");

                        await axios.post("/api/verify-otp", {
                          email,
                          otp,
                        });

                        setOtpVerified(true);
                        setOtpSent(false);
                        setOtp("");
                      } catch (err) {
                        setError(
                          axios.isAxiosError(err)
                            ? err.response?.data?.message || "Invalid OTP."
                            : "Something went wrong.",
                        );
                      } finally {
                        setOtpLoading(false);
                      }
                    }}
                    className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
                  >
                    Verify
                  </button>
                </div>

                <button
                  type="button"
                  disabled={otpLoading}
                  onClick={async () => {
                    try {
                      setOtpLoading(true);
                      setError("");

                      await axios.post("/api/send-otp", {
                        email: getValues("email"),
                      });

                      setOtp("");
                    } catch (err) {
                      setError("Unable to resend OTP.");
                    } finally {
                      setOtpLoading(false);
                    }
                  }}
                  className="mt-3 text-sm text-indigo-400 hover:text-indigo-300"
                >
                  Resend OTP
                </button>
              </div>
            )}

            {/* Verified Status */}
            {otpVerified && (
              <p className="mt-2 text-sm font-medium text-green-400">
                ✓ Email verified successfully
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Password
            </label>

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              {...register("password", { required: true, min: 7 })}
              placeholder="Create a password"
              autoComplete="new-password"
              minLength={8}
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Confirm Password
            </label>

            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              {...register("password", { required: true, min: 7 })}
              placeholder="Confirm your password"
              autoComplete="new-password"
              minLength={8}
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Show Password */}
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="h-4 w-4 accent-indigo-500"
            />
            Show password
          </label>

          {/* Error */}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400"
            >
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !otpVerified}
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <a
            href="/login"
            className="font-medium text-indigo-400 hover:text-indigo-300"
          >
            Login
          </a>
        </p>
      </div>
    </main>
  );
}

export default Register;
