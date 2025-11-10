import { Card } from "@/components/ui/card";
import type { VehicleStatus } from "@shared/schema";
import { MapPin, Navigation, Radio } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface FleetMapProps {
  vehicles: VehicleStatus[];
}

export function FleetMap({ vehicles }: FleetMapProps) {
  // For MVP, we'll create a stylized map visualization
  // In a production app, this would use Leaflet or Mapbox
  
  const getVehicleColor = (status: VehicleStatus["status"]) => {
    switch (status) {
      case "moving":
        return "bg-status-moving border-status-moving";
      case "stopped":
        return "bg-status-stopped border-status-stopped";
      case "signal_lost":
        return "bg-status-signal_lost border-status-signal_lost";
      case "cancelled":
        return "bg-status-cancelled border-status-cancelled";
      default:
        return "bg-muted border-border";
    }
  };

  const getStatusIcon = (status: VehicleStatus["status"]) => {
    switch (status) {
      case "moving":
        return Navigation;
      case "signal_lost":
        return Radio;
      default:
        return MapPin;
    }
  };

  return (
    <Card className="relative h-full border overflow-hidden bg-gradient-to-br from-card to-muted/30">
      {/* Map Header */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-start justify-between">
        <div className="bg-card/95 backdrop-blur-sm border rounded-lg px-4 py-2 shadow-md">
          <h3 className="text-sm font-semibold mb-1">Fleet Map</h3>
          <p className="text-xs text-muted-foreground">
            {vehicles.filter(v => v.status === "moving").length} of {vehicles.length} vehicles active
          </p>
        </div>

        <div className="bg-card/95 backdrop-blur-sm border rounded-lg px-3 py-2 shadow-md">
          <div className="flex flex-col gap-1.5">
            {[
              { status: "moving", label: "Moving" },
              { status: "stopped", label: "Stopped" },
              { status: "signal_lost", label: "Signal Lost" },
              { status: "cancelled", label: "Cancelled" },
            ].map(({ status, label }) => (
              <div key={status} className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${getVehicleColor(status as any)}`} />
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Map Canvas */}
      <div className="relative w-full h-full" data-testid="fleet-map">
        {/* Grid Pattern Background */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px),
              linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }}
        />

        {/* Vehicle Markers - Positioned based on normalized coordinates */}
        <div className="absolute inset-0 p-8">
          {vehicles.map((vehicle, index) => {
            const Icon = getStatusIcon(vehicle.status);
            // Distribute vehicles across the map for visual variety
            const positions = [
              { top: "20%", left: "15%" },
              { top: "45%", left: "60%" },
              { top: "65%", left: "25%" },
              { top: "30%", left: "80%" },
              { top: "75%", left: "70%" },
            ];
            const position = positions[index % positions.length];
            
            return (
              <div
                key={vehicle.vehicle_id}
                className="absolute transition-all duration-500 ease-in-out group"
                style={position}
                data-testid={`map-marker-${vehicle.vehicle_id}`}
              >
                {/* Route Trail */}
                {vehicle.route_trail.length > 0 && vehicle.status === "moving" && (
                  <svg
                    className="absolute -z-10 pointer-events-none opacity-40"
                    style={{
                      width: "200px",
                      height: "100px",
                      top: "-50px",
                      left: "-100px"
                    }}
                  >
                    <path
                      d="M 10 50 Q 60 20, 100 50 T 190 50"
                      stroke="hsl(var(--primary))"
                      strokeWidth="2"
                      fill="none"
                      strokeDasharray="4 4"
                      className="animate-pulse"
                    />
                  </svg>
                )}

                {/* Marker */}
                <div className={`
                  relative p-3 rounded-full border-2 shadow-lg
                  ${getVehicleColor(vehicle.status)}
                  ${vehicle.status === "moving" ? "animate-pulse-dot" : ""}
                  hover:scale-110 transition-transform cursor-pointer
                `}>
                  <Icon className="h-5 w-5 text-white" style={{
                    transform: vehicle.status === "moving" ? `rotate(${vehicle.heading}deg)` : undefined
                  }} />
                </div>

                {/* Info Tooltip - shows on hover */}
                <div className="
                  absolute top-full left-1/2 -translate-x-1/2 mt-2
                  opacity-0 group-hover:opacity-100
                  transition-opacity duration-200 pointer-events-none
                  z-20
                ">
                  <div className="bg-card/95 backdrop-blur-sm border rounded-lg shadow-xl p-3 min-w-[200px]">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" className="text-xs">
                        {vehicle.vehicle_id}
                      </Badge>
                      <Badge variant={vehicle.status === "moving" ? "default" : "secondary"} className="text-xs">
                        {vehicle.status}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium mb-1">{vehicle.name}</p>
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center justify-between">
                        <span>Speed:</span>
                        <span className="font-mono font-semibold text-foreground">
                          {vehicle.speed.toFixed(1)} km/h
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Battery:</span>
                        <span className="font-mono font-semibold text-foreground">
                          {vehicle.battery_level.toFixed(0)}%
                        </span>
                      </div>
                      {vehicle.fuel_level !== undefined && (
                        <div className="flex items-center justify-between">
                          <span>Fuel:</span>
                          <span className="font-mono font-semibold text-foreground">
                            {vehicle.fuel_level.toFixed(0)}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {vehicles.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <MapPin className="h-16 w-16 mx-auto mb-4 opacity-20" />
              <p className="text-sm">No vehicles to display</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
