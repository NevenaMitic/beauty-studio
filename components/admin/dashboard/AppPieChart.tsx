"use client";

import { useEffect, useState } from "react";
import { Label, Pie, PieChart } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../../ui/chart";
import { TrendingUp } from "lucide-react";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const chartConfig = {
  visitors: {
    label: "Termini",
  },
  approved: {
    label: "Odobreni",
    color: "var(--chart-1)",
  },
  pending: {
    label: "Na čekanju",
    color: "var(--chart-2)",
  },
  rejected: {
    label: "Odbijeni",
    color: "var(--chart-3)",
  },
  cancelled: {
    label: "Otkazani",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

function AppPieChart() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/dashboard");
        const json = await res.json();

        // ✅ KLJUČNA ISPRAVKA
        const stats = json.statusStats || [];

        const formatted = stats.map((item: any) => ({
          browser: item._id || "unknown",
          visitors: item.count || 0,
          fill: `var(--chart-${
            item._id === "approved"
              ? 1
              : item._id === "pending"
              ? 2
              : item._id === "rejected"
              ? 3
              : 4
          })`,
        }));

        setData(formatted);
      } catch (err) {
        console.error("Greška:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const total = data.reduce((sum, item) => sum + item.visitors, 0);

  if (loading) {
    return <LoadingSkeleton/>
  }

  if (!data.length) {
    return <p className="text-sm text-muted-foreground text-center">Nema podataka o statusu</p>;
  }

  return (
    <div>
      <h1 className="text-lg font-medium mb-6">Status termina</h1>

      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square max-h-62.5"
      >
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />

          <Pie
            data={data}
            dataKey="visitors"
            nameKey="browser"
            innerRadius={60}
            strokeWidth={5}
          >
            <Label
              content={({ viewBox }) => {
                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                  return (
                    <text
                      x={viewBox.cx}
                      y={viewBox.cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className="fill-foreground text-3xl font-bold"
                      >
                        {total}
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) + 24}
                        className="fill-muted-foreground"
                      >
                        Ukupno termina
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>

      <div className="mt-4 flex flex-col items-center gap-2">
        <div className="flex items-center gap-2 leading-none font-medium">
          Pregled svih statusa termina{" "}
          <TrendingUp className="h-4 w-4 text-secondary" />
        </div>
        <div className="leading-none text-muted-foreground text-xs">
          Podaci iz baze u realnom vremenu
        </div>
      </div>
    </div>
  );
}

export default AppPieChart;