import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { promises as fs } from "fs";
import path from "path";
import type { FleetEvent, Trip, VehicleStatus } from "@shared/schema";

// Trip file mappings
const TRIP_FILES = [
  { id: "trip_20251103_080000", vehicle: "VH_001", file: "trip_1_cross_country_1762743055394.json", name: "Cross-Country Long Haul" },
  { id: "trip_20251103_090000", vehicle: "VH_002", file: "trip_2_urban_dense_1762743055395.json", name: "Urban Dense Delivery" },
  { id: "trip_20251103_100000", vehicle: "VH_003", file: "trip_3_mountain_cancelled_1762743055396.json", name: "Mountain Route" },
  { id: "trip_20251103_110000", vehicle: "VH_004", file: "trip_4_southern_technical_1762743055397.json", name: "Southern Route" },
  { id: "trip_20251103_120000", vehicle: "VH_005", file: "trip_5_regional_logistics_1762743055392.json", name: "Regional Logistics" },
];

// Load and process trip data
async function loadTripData() {
  const allEvents: FleetEvent[] = [];
  const trips: Trip[] = [];
  const vehicleStatuses: VehicleStatus[] = [];

  for (const tripConfig of TRIP_FILES) {
    try {
      const filePath = path.join(process.cwd(), "attached_assets", tripConfig.file);
      const fileContent = await fs.readFile(filePath, "utf-8");
      const events: FleetEvent[] = JSON.parse(fileContent);

      // Add all events to the master list
      allEvents.push(...events);

      // Find trip start and end events
      const tripStartEvent = events.find(e => e.event_type === "trip_started");
      const tripEndEvent = events.find(e => e.event_type === "trip_completed" || e.event_type === "trip_cancelled");
      
      // Get latest location ping
      const locationPings = events.filter(e => e.event_type === "location_ping");
      const latestPing = locationPings[locationPings.length - 1];

      // Calculate trip metrics
      const totalDistance = latestPing?.distance_travelled_km || 0;
      const plannedDistance = tripStartEvent && "planned_distance_km" in tripStartEvent 
        ? tripStartEvent.planned_distance_km 
        : totalDistance;
      const progress = plannedDistance > 0 ? (totalDistance / plannedDistance) * 100 : 0;

      // Count alerts (critical events)
      const alertEvents = events.filter(e => 
        e.event_type === "speed_violation" ||
        e.event_type === "fuel_level_low" ||
        e.event_type === "battery_low" ||
        e.event_type === "signal_lost" ||
        e.event_type === "device_error"
      );

      // Determine trip status
      let status: Trip["status"] = "pending";
      if (tripEndEvent?.event_type === "trip_completed") status = "completed";
      else if (tripEndEvent?.event_type === "trip_cancelled") status = "cancelled";
      else if (tripStartEvent) status = "active";

      // Get latest fuel and battery levels
      let fuelLevel: number | undefined;
      let batteryLevel: number | undefined;

      for (let i = events.length - 1; i >= 0; i--) {
        const event = events[i];
        if (event.device?.battery_level !== undefined) {
          batteryLevel = event.device.battery_level;
          break;
        }
      }

      // Check for telemetry events for fuel level
      const telemetryEvents = events.filter(e => e.event_type === "vehicle_telemetry");
      if (telemetryEvents.length > 0) {
        const latestTelemetry = telemetryEvents[telemetryEvents.length - 1];
        if ("telemetry" in latestTelemetry && latestTelemetry.telemetry?.fuel_level_percent) {
          fuelLevel = latestTelemetry.telemetry.fuel_level_percent;
        }
      }

      // Create trip object
      const trip: Trip = {
        trip_id: tripConfig.id,
        vehicle_id: tripConfig.vehicle,
        name: tripConfig.name,
        description: events[0]?.trip_id || tripConfig.name,
        status,
        start_time: tripStartEvent?.timestamp || events[0]?.timestamp || new Date().toISOString(),
        end_time: tripEndEvent?.timestamp,
        planned_distance_km: plannedDistance,
        total_distance_km: totalDistance,
        duration_minutes: tripEndEvent && "duration_minutes" in tripEndEvent ? tripEndEvent.duration_minutes : undefined,
        current_location: latestPing?.location,
        current_speed: latestPing?.movement?.speed_kmh || 0,
        progress_percent: Math.min(progress, 100),
        fuel_level_percent: fuelLevel,
        battery_level_percent: batteryLevel,
        alert_count: alertEvents.length,
        last_update: latestPing?.timestamp || events[events.length - 1]?.timestamp || new Date().toISOString(),
      };

      trips.push(trip);

      // Create vehicle status
      const vehicleStatus: VehicleStatus = {
        vehicle_id: tripConfig.vehicle,
        trip_id: tripConfig.id,
        name: tripConfig.name,
        status: status === "active" && latestPing?.movement?.moving ? "moving" : 
                status === "cancelled" ? "cancelled" :
                events.some(e => e.event_type === "signal_lost") ? "signal_lost" :
                "stopped",
        location: latestPing?.location || { lat: 0, lng: 0 },
        speed: latestPing?.movement?.speed_kmh || 0,
        heading: latestPing?.movement?.heading_degrees || 0,
        battery_level: batteryLevel || 0,
        fuel_level: fuelLevel,
        last_update: latestPing?.timestamp || new Date().toISOString(),
        route_trail: locationPings.slice(-50).map(e => e.location!).filter(Boolean),
      };

      vehicleStatuses.push(vehicleStatus);
    } catch (error) {
      console.error(`Error loading trip file ${tripConfig.file}:`, error);
    }
  }

  // Sort events by timestamp
  allEvents.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  // Load data into storage
  await storage.loadTripData({ trips, events: allEvents, vehicles: vehicleStatuses });

  console.log(`✅ Loaded ${trips.length} trips with ${allEvents.length} total events`);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize data on startup
  await loadTripData();

  // API Routes
  
  // Get all trips
  app.get("/api/trips", async (req, res) => {
    try {
      const trips = await storage.getAllTrips();
      res.json(trips);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trips" });
    }
  });

  // Get trip by ID
  app.get("/api/trips/:tripId", async (req, res) => {
    try {
      const trip = await storage.getTripById(req.params.tripId);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      res.json(trip);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch trip" });
    }
  });

  // Get all events
  app.get("/api/events", async (req, res) => {
    try {
      const { tripId, vehicleId, startTime, endTime, limit } = req.query;

      let events: FleetEvent[];

      if (startTime && endTime) {
        events = await storage.getEventsByTimeRange(startTime as string, endTime as string);
      } else if (tripId) {
        events = await storage.getEventsByTripId(tripId as string);
      } else if (vehicleId) {
        events = await storage.getEventsByVehicleId(vehicleId as string);
      } else {
        events = await storage.getAllEvents();
      }

      // Apply limit if specified
      if (limit) {
        const limitNum = parseInt(limit as string, 10);
        events = events.slice(0, limitNum);
      }

      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  // Get fleet metrics
  app.get("/api/fleet/metrics", async (req, res) => {
    try {
      const metrics = await storage.getFleetMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch fleet metrics" });
    }
  });

  // Get vehicle statuses
  app.get("/api/vehicles", async (req, res) => {
    try {
      const vehicles = await storage.getVehicleStatuses();
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle statuses" });
    }
  });

  // Get vehicle status by ID
  app.get("/api/vehicles/:vehicleId", async (req, res) => {
    try {
      const vehicle = await storage.getVehicleStatus(req.params.vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle status" });
    }
  });

  // Get simulation time bounds
  app.get("/api/simulation/time-bounds", async (req, res) => {
    try {
      const events = await storage.getAllEvents();
      if (events.length === 0) {
        return res.json({ start_time: new Date().toISOString(), end_time: new Date().toISOString() });
      }

      const startTime = events[0].timestamp;
      const endTime = events[events.length - 1].timestamp;

      res.json({ start_time: startTime, end_time: endTime });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch time bounds" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
