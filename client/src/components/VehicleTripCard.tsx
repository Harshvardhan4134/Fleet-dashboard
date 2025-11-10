import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Trip } from "@shared/schema";
import { 
  Navigation, 
  Gauge, 
  TrendingUp, 
  Fuel, 
  Battery, 
  AlertTriangle,
  Circle,
  Clock
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface VehicleTripCardProps {
  trip: Trip;
}

export function VehicleTripCard({ trip }: VehicleTripCardProps) {
  const statusConfig = {
    active: { 
      color: "bg-status-moving", 
      label: "Active",
      badgeVariant: "default" as const,
      animated: true
    },
    completed: { 
      color: "bg-blue-600", 
      label: "Completed",
      badgeVariant: "secondary" as const,
      animated: false
    },
    cancelled: { 
      color: "bg-status-cancelled", 
      label: "Cancelled",
      badgeVariant: "destructive" as const,
      animated: false
    },
    pending: { 
      color: "bg-status-stopped", 
      label: "Pending",
      badgeVariant: "outline" as const,
      animated: false
    },
  };

  const config = statusConfig[trip.status];

  return (
    <Card 
      className="p-6 space-y-4 hover-elevate transition-all duration-200 border"
      data-testid={`trip-card-${trip.vehicle_id}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold" data-testid={`trip-vehicle-${trip.vehicle_id}`}>
              {trip.vehicle_id}
            </h3>
            {config.animated && (
              <Circle className="h-2 w-2 fill-status-moving text-status-moving animate-pulse-dot" />
            )}
          </div>
          <p className="text-xs text-muted-foreground line-clamp-1">
            {trip.name}
          </p>
        </div>
        <Badge variant={config.badgeVariant} className="text-xs" data-testid={`trip-status-${trip.vehicle_id}`}>
          {config.label}
        </Badge>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground font-medium">Progress</span>
          <span className="font-semibold tabular-nums" data-testid={`trip-progress-${trip.vehicle_id}`}>
            {trip.progress_percent.toFixed(1)}%
          </span>
        </div>
        <Progress value={trip.progress_percent} className="h-2" />
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Gauge className="h-3.5 w-3.5" />
            <span className="text-xs font-medium uppercase tracking-wide">Speed</span>
          </div>
          <p className="text-lg font-bold tabular-nums" data-testid={`trip-speed-${trip.vehicle_id}`}>
            {trip.current_speed?.toFixed(1) || "0.0"} <span className="text-xs font-normal text-muted-foreground">km/h</span>
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5" />
            <span className="text-xs font-medium uppercase tracking-wide">Distance</span>
          </div>
          <p className="text-lg font-bold tabular-nums" data-testid={`trip-distance-${trip.vehicle_id}`}>
            {trip.total_distance_km.toFixed(0)} <span className="text-xs font-normal text-muted-foreground">km</span>
          </p>
        </div>

        {trip.fuel_level_percent !== undefined && (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Fuel className="h-3.5 w-3.5" />
              <span className="text-xs font-medium uppercase tracking-wide">Fuel</span>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-lg font-bold tabular-nums" data-testid={`trip-fuel-${trip.vehicle_id}`}>
                {trip.fuel_level_percent.toFixed(0)}<span className="text-xs font-normal text-muted-foreground">%</span>
              </p>
              <div className="flex-1">
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 rounded-full ${
                      trip.fuel_level_percent < 15 ? 'bg-alert-critical' :
                      trip.fuel_level_percent < 30 ? 'bg-alert-warning' :
                      'bg-primary'
                    }`}
                    style={{ width: `${trip.fuel_level_percent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {trip.battery_level_percent !== undefined && (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Battery className="h-3.5 w-3.5" />
              <span className="text-xs font-medium uppercase tracking-wide">Battery</span>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-lg font-bold tabular-nums" data-testid={`trip-battery-${trip.vehicle_id}`}>
                {trip.battery_level_percent.toFixed(0)}<span className="text-xs font-normal text-muted-foreground">%</span>
              </p>
              <div className="flex-1">
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 rounded-full ${
                      trip.battery_level_percent < 10 ? 'bg-alert-critical' :
                      trip.battery_level_percent < 25 ? 'bg-alert-warning' :
                      'bg-primary'
                    }`}
                    style={{ width: `${trip.battery_level_percent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Alerts */}
      {trip.alert_count > 0 && (
        <div className="flex items-center gap-2 p-3 bg-alert-critical/10 border border-alert-critical/20 rounded-md">
          <AlertTriangle className="h-4 w-4 text-alert-critical" />
          <span className="text-sm font-medium" data-testid={`trip-alerts-${trip.vehicle_id}`}>
            {trip.alert_count} active {trip.alert_count === 1 ? 'alert' : 'alerts'}
          </span>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-2 border-t">
        <Clock className="h-3.5 w-3.5" />
        <span data-testid={`trip-last-update-${trip.vehicle_id}`}>
          Updated {formatDistanceToNow(new Date(trip.last_update), { addSuffix: true })}
        </span>
      </div>
    </Card>
  );
}
