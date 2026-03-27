"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";

export function useTeacherSocket(enabled: boolean) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState<
    { t: string; p: Record<string, unknown> }[]
  >([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!enabled) {
      setConnected(false);
      setSocket(null);
      return;
    }
    let cancelled = false;

    void (async () => {
      const res = await fetch("/api/socket/token");
      if (!res.ok || cancelled) return;
      const { token } = (await res.json()) as { token?: string };
      if (!token || cancelled) return;
      const url =
        process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";
      const s = io(url, { auth: { token }, transports: ["websocket", "polling"] });
      socketRef.current = s;

      const onConnect = () => {
        if (!cancelled) setConnected(true);
      };
      const onDisconnect = () => {
        if (!cancelled) setConnected(false);
      };

      s.on("connect", onConnect);
      s.on("disconnect", onDisconnect);
      s.on("connect_error", onDisconnect);
      s.on("student:message", (p) =>
        setEvents((e) => [...e.slice(-99), { t: "student:message", p }])
      );
      s.on("safety:alert", (p) =>
        setEvents((e) => [...e.slice(-99), { t: "safety:alert", p }])
      );
      s.on("student:session_start", (p) =>
        setEvents((e) => [...e.slice(-99), { t: "student:session_start", p }])
      );
      s.on("student:session_end", (p) =>
        setEvents((e) => [...e.slice(-99), { t: "student:session_end", p }])
      );

      if (!cancelled) {
        setSocket(s);
        setConnected(s.connected);
      }
    })();

    return () => {
      cancelled = true;
      const s = socketRef.current;
      socketRef.current = null;
      s?.removeAllListeners();
      s?.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [enabled]);

  return { socket, connected, events };
}
