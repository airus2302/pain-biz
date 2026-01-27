import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { ClientOnly } from "~/components/client-only"

interface ScoreBreakdownProps {
  scores: Record<string, number>
}

export function ScoreBreakdown({ scores }: ScoreBreakdownProps) {
  const data = [
    { name: "빈도", value: scores.frequency ?? 0 },
    { name: "대체재", value: scores.solutions ?? 0 },
    { name: "시장", value: scores.market ?? 0 },
    { name: "지불의사", value: scores.wtp ?? 0 },
  ]

  return (
    <ClientOnly
      fallback={
        <div className="flex h-56 w-full items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
          차트를 불러오는 중...
        </div>
      }
    >
      <div className="h-56 w-full" style={{ minWidth: 320 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={320} minHeight={200}>
          <BarChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              contentStyle={{
                borderRadius: 12,
                borderColor: "var(--border)",
                backgroundColor: "var(--card)",
              }}
            />
            <Bar dataKey="value" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ClientOnly>
  )
}
