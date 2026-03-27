import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatTile(props: {
  title: string;
  value: string | number;
  hint?: string;
  className?: string;
}) {
  return (
    <Card className={cn("overflow-hidden border-border/80 shadow-sm", props.className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {props.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tabular-nums tracking-tight">
          {props.value}
        </p>
        {props.hint ? (
          <p className="mt-1 text-xs text-muted-foreground">{props.hint}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
