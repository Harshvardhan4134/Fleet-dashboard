import type { FleetEvent, Trip, FleetMetrics, VehicleStatus } from "@shared/schema";

// Storage interface for fleet tracking data
export interface IStorage {
  // Trip data management
  getAllTrips(): Promise<Trip[]>;
  getTripById(tripId: string): Promise<Trip | undefined>;
  
  // Event management
  getAllEvents(): Promise<FleetEvent[]>;
  getEventsByTripId(tripId: string): Promise<FleetEvent[]>;
  getEventsByVehicleId(vehicleId: string): Promise<FleetEvent[]>;
  getEventsByTimeRange(startTime: string, endTime: string): Promise<FleetEvent[]>;
  
  // Fleet metrics
  getFleetMetrics(): Promise<FleetMetrics>;
  
  // Vehicle status
  getVehicleStatuses(): Promise<VehicleStatus[]>;
  getVehicleStatus(vehicleId: string): Promise<VehicleStatus | undefined>;
}

export class MemStorage implements IStorage {
  private trips: Map<string, Trip>;
  private events: FleetEvent[];
  private vehicleStatuses: Map<string, VehicleStatus>;

  constructor() {
    this.trips = new Map();
    this.events = [];
    this.vehicleStatuses = new Map();
  }

  // Initialize with trip data
  async loadTripData(tripData: { trips: Trip[], events: FleetEvent[], vehicles: VehicleStatus[] }) {
    this.trips.clear();
    this.events = [];
    this.vehicleStatuses.clear();

    tripData.trips.forEach(trip => this.trips.set(trip.trip_id, trip));
    this.events = tripData.events;
    tripData.vehicles.forEach(vehicle => this.vehicleStatuses.set(vehicle.vehicle_id, vehicle));
  }

  async getAllTrips(): Promise<Trip[]> {
    return Array.from(this.trips.values());
  }

  async getTripById(tripId: string): Promise<Trip | undefined> {
    return this.trips.get(tripId);
  }

  async getAllEvents(): Promise<FleetEvent[]> {
    return this.events;
  }

  async getEventsByTripId(tripId: string): Promise<FleetEvent[]> {
    return this.events.filter(event => event.trip_id === tripId);
  }

  async getEventsByVehicleId(vehicleId: string): Promise<FleetEvent[]> {
    return this.events.filter(event => event.vehicle_id === vehicleId);
  }

  async getEventsByTimeRange(startTime: string, endTime: string): Promise<FleetEvent[]> {
    const start = new Date(startTime);
    const end = new Date(endTime);
    return this.events.filter(event => {
      const eventTime = new Date(event.timestamp);
      return eventTime >= start && eventTime <= end;
    });
  }

  async getFleetMetrics(): Promise<FleetMetrics> {
    const trips = Array.from(this.trips.values());
    const activeTrips = trips.filter(t => t.status === "active").length;
    const completedTrips = trips.filter(t => t.status === "completed").length;
    const cancelledTrips = trips.filter(t => t.status === "cancelled").length;
    
    const totalDistance = trips.reduce((sum, t) => sum + t.total_distance_km, 0);
    const avgSpeed = trips.length > 0
      ? trips.reduce((sum, t) => sum + (t.current_speed || 0), 0) / trips.length
      : 0;
    
    const totalAlerts = trips.reduce((sum, t) => sum + t.alert_count, 0);
    const vehiclesWithAlerts = trips.filter(t => t.alert_count > 0).length;

    return {
      active_trips: activeTrips,
      completed_trips: completedTrips,
      cancelled_trips: cancelledTrips,
      total_distance_km: totalDistance,
      average_speed_kmh: avgSpeed,
      total_alerts: totalAlerts,
      vehicles_with_alerts: vehiclesWithAlerts,
    };
  }

  async getVehicleStatuses(): Promise<VehicleStatus[]> {
    return Array.from(this.vehicleStatuses.values());
  }

  async getVehicleStatus(vehicleId: string): Promise<VehicleStatus | undefined> {
    return this.vehicleStatuses.get(vehicleId);
  }
}

export const storage = new MemStorage();
