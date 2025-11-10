import { Card } from "@/components/ui/card";
import type { FleetMetrics } from "@shared/schema";
import { Activity, CheckCircle2, XCircle, TrendingUp } from "lucide-react";

interface FleetMetricsProps {
  metrics: FleetMetrics;
}

export function FleetMetricsPanel({ metrics }: FleetMetricsProps) {
  const stats = [
    {
      label: "Active Trips",
      value: metrics.active_trips,
      icon: Activity,
      color: "text-status-moving",
      bgColor: "bg-green-500/10",
    },
    {
      label: "Completed",
      value: metrics.completed_trips,
      icon: CheckCircle2,
      color: "text-blue-600",
      bgColor: "bg-blue-500/10",
    },
    {
      label: "Total Distance",
      value: `${metrics.total_distance_km.toFixed(0)} km`,
      icon: TrendingUp,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Avg Speed",
      value: `${metrics.average_speed_kmh.toFixed(1)} km/h`,
      icon: TrendingUp,
      color: "text-muted-foreground",
      bgColor: "bg-muted",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-testid="fleet-metrics">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card
            key={index}
            className="p-6 hover-elevate transition-all duration-200 border"
            data-testid={`metric-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold tabular-nums" data-testid={`value-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
