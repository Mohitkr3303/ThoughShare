
import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Hr,
} from "react-email";

type OtpEmailProps = {
  otp: string;
  appName: string;
};

export default function OtpEmail({
  otp,
  appName,
}: OtpEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#f4f4f5", fontFamily: "Arial" }}>
        <Container
          style={{
            backgroundColor: "#ffffff",
            padding: "30px",
            borderRadius: "10px",
            margin: "30px auto",
          }}
        >
          <Heading style={{ color: "#18181b" }}>
            Verify your email
          </Heading>

          <Text>
            Your verification code for {appName} is:
          </Text>

          <Heading
            style={{
              backgroundColor: "#f4f4f5",
              padding: "15px",
              textAlign: "center",
              letterSpacing: "8px",
              color: "#2563eb",
            }}
          >
            {otp}
          </Heading>

          <Text>
            This OTP expires in 5 minutes.
          </Text>

          <Text style={{ color: "#71717a", fontSize: "13px" }}>
            If you didn't request this code, you can ignore this email.
          </Text>

          <Hr />

          <Text style={{ color: "#a1a1aa", fontSize: "12px" }}>
            © {new Date().getFullYear()} {appName}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
