import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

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
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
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
  )
}
