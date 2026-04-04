"use client";

import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../../ui/chart";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const chartConfig = {
  revenue: {
    label: "Prihod",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const months = [
  "Jan", "Feb", "Mar", "Apr", "Maj", "Jun",
  "Jul", "Avg", "Sep", "Okt", "Nov", "Dec"
];

// 👉 formatter za RSD (centralizovan)
const formatRSD = (value: number) => {
  return `${value.toLocaleString("sr-RS")} RSD`;
};

const AppLineChart = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/dashboard");

        if (!res.ok) throw new Error("API error");

        const json = await res.json();

        if (!json.revenueByMonth || json.revenueByMonth.length === 0) {
          const empty = months.map((m) => ({
            month: m,
            revenue: 0,
          }));
          setData(empty);
          return;
        }

        const formatted = months.map((m, i) => {
          const found = json.revenueByMonth.find(
            (x: any) => x._id === i + 1
          );

          return {
            month: m,
            revenue: found?.revenue || 0,
          };
        });

        setData(formatted);
      } catch (err) {
        console.error(err);

        const empty = months.map((m) => ({
          month: m,
          revenue: 0,
        }));
        setData(empty);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <LoadingSkeleton />;
  }

  const isEmpty = data.every((d) => d.revenue === 0);

  if (isEmpty) {
    return (
      <div className="mt-6 text-sm text-muted-foreground text-center">
        Nema podataka o prihodima
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-lg font-medium mb-6">
        Ukupni prihod
      </h1>

      <ChartContainer config={chartConfig} className="mt-6">
        <LineChart
          accessibilityLayer
          data={data}
          margin={{ left: 12, right: 12 }}
        >
          <CartesianGrid vertical={false} />

          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
          />

          {/* ✅ Y osa sa RSD */}
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => formatRSD(value)}
          />

          {/* ✅ Tooltip sa RSD */}
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                formatter={(value) => {
                  const num = typeof value === "number" ? value : Number(value);
                  return formatRSD(num);
                }}
              />
            }
          />

          <Line
            dataKey="revenue"
            type="monotone"
            stroke="var(--color-revenue)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
};

export default AppLineChart;