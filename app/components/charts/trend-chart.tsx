import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { ClientOnly } from "~/components/client-only"

interface TrendChartProps {
  data: Array<{ date: string; total: number }>
}

export function TrendChart({ data }: TrendChartProps) {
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
          <LineChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              cursor={{ stroke: "var(--chart-2)", strokeWidth: 2 }}
              contentStyle={{
                borderRadius: 12,
                borderColor: "var(--border)",
                backgroundColor: "var(--card)",
              }}
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke="var(--chart-1)"
              strokeWidth={2}
              dot={{ r: 3, fill: "var(--chart-1)" }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ClientOnly>
  )
}
