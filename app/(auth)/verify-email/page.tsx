import OtpVerification from "@/components/OtpVerification";
import { useSearchParams } from "next/navigation";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("token");

  
  return <OtpVerification />;
}
