
import Chat from "@/components/Chat";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/nextAuth";

interface PageProps {
  params: Promise<{
    receiverId: string;
  }>;
}

export default async function ChatPage({
  params,
}: PageProps) {

  const session = await getServerSession(authOptions);

  console.log("session: ",session);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { receiverId } = await params;

  console.log("receiverId: ",receiverId);

  return (
    <Chat
      userId={String(session.user.id)}
      receiverId={receiverId}
    />
  );
}
