import { GpsChatApp } from "@/components/gps-chat-app";

export default function ChatConversationPage({
  params,
}: {
  params: { conversationId: string };
}) {
  return <GpsChatApp initialConversationId={params.conversationId} />;
}
