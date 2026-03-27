import Link from "next/link";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/50 to-background p-2 md:p-6">
      <div className="mb-2 flex justify-end text-xs">
        <Link
          href="/account/password"
          className="text-muted-foreground underline hover:text-foreground"
        >
          Change password
        </Link>
      </div>
      {children}
    </div>
  );
}
