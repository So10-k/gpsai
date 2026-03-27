"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const [dark, setDark] = React.useState(false);

  React.useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setDark(isDark);
  }, []);

  const toggle = () => {
    document.documentElement.classList.toggle("dark");
    setDark((d) => !d);
    try {
      localStorage.setItem(
        "gpsai-theme",
        document.documentElement.classList.contains("dark") ? "dark" : "light"
      );
    } catch {
      /* ignore */
    }
  };

  React.useEffect(() => {
    try {
      const t = localStorage.getItem("gpsai-theme");
      if (t === "dark") document.documentElement.classList.add("dark");
      if (t === "light") document.documentElement.classList.remove("dark");
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
}
