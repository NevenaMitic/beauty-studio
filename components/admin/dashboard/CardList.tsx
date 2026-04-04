"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Card, CardContent, CardFooter, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const CardList = ({ type }: { type: "services" | "appointments" }) => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch("/api/dashboard");
                const json = await res.json();
                setData(json);
            } catch (err) {
                console.error("Fetch error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <LoadingSkeleton />

    const list =
        type === "services"
            ? data?.popularServices || []
            : data?.latestAppointments || [];

    if (!list.length) return <p className="text-sm text-muted-foreground text-center">Trenutno nema podataka</p>;

    return (
        <div>
            <h1 className="text-lg font-medium mb-6">
                {type === "services"
                    ? "Najpopularnije usluge"
                    : "Poslednji termini"}
            </h1>

            <div className="flex flex-col gap-2">
                {list.map((item: any, index: number) => {
                    // ✅ USLUGE
                    if (type === "services") {
                        const service = item.service;

                        return (
                            <Card
                                key={String(item._id)}
                                className="flex-row items-center justify-between gap-4 p-2"
                            >
                                <div className="w-12 h-12 relative overflow-hidden rounded">
                                    <Image
                                        src={service?.image || "/placeholder.png"}
                                        alt={service?.name || "Usluga"}
                                        fill
                                        className="object-cover"
                                    />
                                </div>

                                <CardContent className="flex-1 p-0">
                                    <CardTitle className="text-sm font-medium max-w-40 truncate">
                                        {service?.name}
                                    </CardTitle>
                                    <Badge variant="secondary" className="text-black dark:text-white text-xs">
                                        {item.count} {item.count === 1 ? "zakazivanje" : "zakazivanja"}
                                    </Badge>
                                </CardContent>

                                <CardFooter className="p-0 text-sm text-secondary">
                                    #{index + 1}
                                </CardFooter>
                            </Card>
                        );
                    }

                    // ✅ TERMINI
                    const firstService = item.services?.[0];

                    return (
                        <Card
                            key={String(item._id)}
                            className="flex flex-col p-2 gap-2"
                        >
                            {/* GORNJI DEO */}
                            <div className="flex items-center gap-4">
                                {/* slika */}
                                <div className="w-12 h-12 relative overflow-hidden rounded shrink-0">
                                    <Image
                                        src={firstService?.image || "/placeholder.png"}
                                        alt={firstService?.name || "Usluga"}
                                        fill
                                        className="object-cover"
                                    />
                                </div>

                                {/* ime + usluga */}
                                <div className="flex flex-col flex-1 min-w-0">
                                    <CardTitle className="text-sm font-medium">
                                        {item.name}
                                    </CardTitle>

                                    <p
                                        className="text-black dark:text-white mt-1 max-w-64 truncate"
                                    >
                                        {firstService?.name || "Bez usluge"}
                                    </p>
                                </div>
                            </div>

                            {/* DONJI DEO - STATUS */}
                            <CardFooter className="p-0 text-xs capitalize text-secondary">
                                {item.status || "nepoznato"}
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};

export default CardList;