import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { FleetEvent } from "@shared/schema";
import { 
  MapPin, 
  AlertTriangle, 
  Gauge, 
  Fuel, 
  Battery, 
  Radio,
  CheckCircle2,
  XCircle,
  Activity,
  Wrench,
  CircleDot,
  PlayCircle,
  StopCircle
} from "lucide-react";
import { format } from "date-fns";

interface EventStreamProps {
  events: FleetEvent[];
  maxEvents?: number;
}

export function EventStream({ events, maxEvents = 100 }: EventStreamProps) {
  const displayEvents = events.slice(0, maxEvents);

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case "trip_started":
      case "trip_completed":
        return PlayCircle;
      case "trip_cancelled":
        return XCircle;
      case "location_ping":
        return MapPin;
      case "speed_violation":
        return Gauge;
      case "fuel_level_low":
      case "refueling_started":
      case "refueling_completed":
        return Fuel;
      case "battery_low":
        return Battery;
      case "signal_lost":
      case "signal_recovered":
        return Radio;
      case "vehicle_stopped":
        return StopCircle;
      case "vehicle_moving":
        return CircleDot;
      case "device_error":
        return Wrench;
      case "vehicle_telemetry":
        return Activity;
      default:
        return AlertTriangle;
    }
  };

  const getEventColor = (event: FleetEvent) => {
    switch (event.event_type) {
      case "trip_started":
        return "text-blue-600 bg-blue-500/10 border-blue-500/20";
      case "trip_completed":
        return "text-green-600 bg-green-500/10 border-green-500/20";
      case "trip_cancelled":
      case "speed_violation":
      case "signal_lost":
        return "text-alert-critical bg-alert-critical/10 border-alert-critical/20";
      case "fuel_level_low":
      case "battery_low":
        return "text-alert-warning bg-alert-warning/10 border-alert-warning/20";
      case "signal_recovered":
      case "vehicle_moving":
      case "refueling_completed":
        return "text-status-moving bg-green-500/10 border-green-500/20";
      default:
        return "text-muted-foreground bg-muted/50 border-border";
    }
  };

  const getEventDescription = (event: FleetEvent) => {
    switch (event.event_type) {
      case "trip_started":
        return `Trip started - ${event.planned_distance_km.toFixed(0)} km planned`;
      case "trip_completed":
        return `Trip completed - ${event.total_distance_km.toFixed(0)} km in ${event.duration_minutes} min`;
      case "trip_cancelled":
        return `Trip cancelled - ${event.cancellation_reason}`;
      case "speed_violation":
        return `Speed violation - ${event.violation_amount_kmh} km/h over limit (${event.severity})`;
      case "fuel_level_low":
        return `Fuel low - ${event.fuel_level_percent.toFixed(0)}% remaining`;
      case "battery_low":
        return `Battery low - ${event.battery_level_percent.toFixed(0)}% remaining`;
      case "refueling_started":
        return "Refueling started";
      case "refueling_completed":
        return `Refueling completed - ${event.fuel_added_percent.toFixed(0)}% added`;
      case "signal_lost":
        return "GPS signal lost";
      case "signal_recovered":
        return `GPS signal recovered after ${event.signal_lost_duration_seconds}s`;
      case "vehicle_stopped":
        return "Vehicle stopped";
      case "vehicle_moving":
        return `Vehicle moving after ${event.stop_duration_minutes} min stop`;
      case "device_error":
        return `Device error - ${event.error_message} (${event.severity})`;
      case "location_ping":
        return `Location update - ${event.movement?.speed_kmh.toFixed(1)} km/h`;
      default:
        return event.event_type;
    }
  };

  return (
    <Card className="h-full flex flex-col border">
      <div className="p-4 border-b">
        <h3 className="text-base font-semibold">Event Stream</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Live events from all vehicles ({displayEvents.length} shown)
        </p>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3" data-testid="event-stream">
          {displayEvents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">No events yet</p>
            </div>
          ) : (
            displayEvents.map((event) => {
              const Icon = getEventIcon(event.event_type);
              const colorClass = getEventColor(event);
              
              return (
                <div
                  key={event.event_id}
                  className="flex gap-3 group"
                  data-testid={`event-${event.event_type}-${event.event_id}`}
                >
                  {/* Timeline connector */}
                  <div className="flex flex-col items-center">
                    <div className={`p-2 rounded-md border ${colorClass}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="w-px h-full bg-border mt-1.5" />
                  </div>

                  {/* Event content */}
                  <div className="flex-1 pb-4 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-medium line-clamp-2">
                        {getEventDescription(event)}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="text-xs font-mono">
                        {event.vehicle_id}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-mono">
                        {format(new Date(event.timestamp), "HH:mm:ss")}
                      </span>
                    </div>

                    {event.location && (
                      <p className="text-xs text-muted-foreground mt-1 font-mono">
                        {event.location.lat.toFixed(4)}, {event.location.lng.toFixed(4)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>
    </Card>
  );
}
