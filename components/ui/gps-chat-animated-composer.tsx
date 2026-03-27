"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LoaderIcon, SendIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function useAutoResizeTextarea(minHeight: number, maxHeight?: number) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const adjustHeight = useCallback(
    (reset?: boolean) => {
      const el = textareaRef.current;
      if (!el) return;
      if (reset) {
        el.style.height = `${minHeight}px`;
        return;
      }
      el.style.height = `${minHeight}px`;
      const next = Math.max(
        minHeight,
        Math.min(el.scrollHeight, maxHeight ?? Number.POSITIVE_INFINITY)
      );
      el.style.height = `${next}px`;
    },
    [minHeight, maxHeight]
  );

  useEffect(() => {
    const el = textareaRef.current;
    if (el) el.style.height = `${minHeight}px`;
  }, [minHeight]);

  useEffect(() => {
    const onResize = () => adjustHeight();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [adjustHeight]);

  return { textareaRef, adjustHeight };
}

export type GpsChatAnimatedComposerProps = {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onRegenerate?: () => void;
  disabled?: boolean;
  busy?: boolean;
  placeholder?: string;
};

export function GpsChatAnimatedComposer({
  value,
  onChange,
  onSend,
  onRegenerate,
  disabled,
  busy,
  placeholder = "Message GPS Chat…",
}: GpsChatAnimatedComposerProps) {
  const { textareaRef, adjustHeight } = useAutoResizeTextarea(52, 200);
  const [focused, setFocused] = useState(false);

  return (
    <motion.div
      className="relative rounded-2xl border border-border/80 bg-card/90 shadow-lg backdrop-blur-md"
      initial={{ opacity: 0.95, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="p-3">
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={value}
            disabled={disabled}
            onChange={(e) => {
              onChange(e.target.value);
              adjustHeight();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!disabled && !busy && value.trim()) onSend();
              }
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            rows={1}
            className={cn(
              "min-h-[52px] w-full resize-none rounded-xl border-0 bg-transparent px-3 py-3 text-sm text-foreground",
              "placeholder:text-muted-foreground focus-visible:outline-none"
            )}
            style={{ overflow: "hidden" }}
          />
          {focused ? (
            <motion.span
              className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-primary/25 ring-offset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            />
          ) : null}
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-border/60 px-3 py-2">
        {onRegenerate ? (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={disabled || busy}
            onClick={() => onRegenerate()}
          >
            Regenerate
          </Button>
        ) : null}
        <motion.button
          type="button"
          disabled={disabled || busy || !value.trim()}
          onClick={() => onSend()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
            value.trim() && !disabled && !busy
              ? "bg-primary text-primary-foreground shadow-md"
              : "cursor-not-allowed bg-muted text-muted-foreground"
          )}
        >
          {busy ? (
            <LoaderIcon className="h-4 w-4 animate-spin" />
          ) : (
            <SendIcon className="h-4 w-4" />
          )}
          Send
        </motion.button>
      </div>
      <AnimatePresence>
        {busy ? (
          <motion.div
            className="absolute inset-0 flex items-center justify-center rounded-2xl bg-background/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
