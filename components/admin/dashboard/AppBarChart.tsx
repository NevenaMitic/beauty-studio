"use client";

import { useEffect, useState } from "react";
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const AppBarChart = () => {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch("/api/dashboard");
                const json = await res.json();

                const daysMap = ["Ned", "Pon", "Uto", "Sre", "Čet", "Pet", "Sub"];
                const base = [
                    { day: "Ned", total: 0 },
                    { day: "Pon", total: 0 },
                    { day: "Uto", total: 0 },
                    { day: "Sre", total: 0 },
                    { day: "Čet", total: 0 },
                    { day: "Pet", total: 0 },
                    { day: "Sub", total: 0 },
                ];

                (json.appointmentsByDay || []).forEach((item: any) => {
                    base[item._id - 1].total = item.count;
                });

                setData(base);
                
            } catch (err) {
                console.error("Greška:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <LoadingSkeleton/>;
    if (!data.length) return <p className="text-sm text-muted-foreground text-center">Trenutno nema podataka</p>;

    return (
        <div>
            <h1 className="text-lg font-medium mb-6">
                Termini po danima u nedelji
            </h1>

            <ChartContainer className="min-h-50 w-full" config={{}}>
                <BarChart data={data}>
                    <CartesianGrid vertical={false} />

                    <XAxis
                        dataKey="day"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={10}
                    />

                    <YAxis
                        tickLine={false}
                        axisLine={false}
                        tickMargin={10}
                    />

                    <ChartTooltip content={<ChartTooltipContent />} />

                    <Bar dataKey="total" fill="var(--chart-1)" radius={6} />
                </BarChart>
            </ChartContainer>
        </div>
    );
};

export default AppBarChart;