import type { FleetEvent, Trip, VehicleStatus, FleetMetrics } from "@shared/schema";

export interface SimulationState {
  currentTime: Date;
  events: FleetEvent[];
  trips: Map<string, Trip>;
  vehicles: Map<string, VehicleStatus>;
  processedEvents: FleetEvent[];
  isPlaying: boolean;
  speed: number; // 1, 5, or 10
  startTime: Date;
  endTime: Date;
}

export class FleetSimulationEngine {
  private state: SimulationState;
  private intervalId: number | null = null;
  private onUpdate: ((state: SimulationState) => void) | null = null;

  constructor(
    allEvents: FleetEvent[],
    trips: Trip[],
    vehicles: VehicleStatus[],
    startTime: string,
    endTime: string
  ) {
    this.state = {
      currentTime: new Date(startTime),
      events: [...allEvents].sort((a, b) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      ),
      trips: new Map(trips.map(t => [t.trip_id, { ...t }])),
      vehicles: new Map(vehicles.map(v => [v.vehicle_id, { ...v }])),
      processedEvents: [],
      isPlaying: false,
      speed: 1,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
    };
  }

  setOnUpdate(callback: (state: SimulationState) => void) {
    this.onUpdate = callback;
  }

  play() {
    if (this.state.isPlaying) return;
    this.state.isPlaying = true;
    this.startSimulation();
  }

  pause() {
    this.state.isPlaying = false;
    this.stopSimulation();
  }

  setSpeed(speed: 1 | 5 | 10) {
    const wasPlaying = this.state.isPlaying;
    if (wasPlaying) this.pause();
    this.state.speed = speed;
    if (wasPlaying) this.play();
  }

  seekToProgress(percent: number) {
    const totalDuration = this.state.endTime.getTime() - this.state.startTime.getTime();
    const targetTime = new Date(this.state.startTime.getTime() + (totalDuration * percent / 100));
    this.seekToTime(targetTime);
  }

  seekToTime(targetTime: Date) {
    this.state.currentTime = targetTime;
    
    // Process all events up to this time
    this.state.processedEvents = this.state.events.filter(event => 
      new Date(event.timestamp) <= targetTime
    );

    // Update trip and vehicle states based on processed events
    this.updateStatesFromEvents();
    this.notifyUpdate();
  }

  reset() {
    this.pause();
    this.state.currentTime = new Date(this.state.startTime);
    this.state.processedEvents = [];
    this.updateStatesFromEvents();
    this.notifyUpdate();
  }

  private startSimulation() {
    // Update every 100ms real-time
    this.intervalId = window.setInterval(() => {
      if (!this.state.isPlaying) return;

      // Calculate time increment based on speed
      // At 1x: advance by 1 second of simulation time per 100ms real time = 10x real-time
      // At 5x: advance by 5 seconds of simulation time per 100ms real time = 50x real-time
      // At 10x: advance by 10 seconds of simulation time per 100ms real time = 100x real-time
      const timeIncrement = this.state.speed * 1000; // milliseconds

      const newTime = new Date(this.state.currentTime.getTime() + timeIncrement);

      // Check if we've reached the end
      if (newTime >= this.state.endTime) {
        this.state.currentTime = this.state.endTime;
        this.state.isPlaying = false;
        this.stopSimulation();
      } else {
        this.state.currentTime = newTime;
      }

      // Process new events that have occurred
      const newEvents = this.state.events.filter(event => {
        const eventTime = new Date(event.timestamp);
        return eventTime <= this.state.currentTime && 
               !this.state.processedEvents.includes(event);
      });

      this.state.processedEvents.push(...newEvents);

      // Update states based on new events
      this.updateStatesFromEvents();
      this.notifyUpdate();
    }, 100);
  }

  private stopSimulation() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private updateStatesFromEvents() {
    // Reset all trips and vehicles to initial state
    const processedByTrip = new Map<string, FleetEvent[]>();
    
    this.state.processedEvents.forEach(event => {
      if (!processedByTrip.has(event.trip_id)) {
        processedByTrip.set(event.trip_id, []);
      }
      processedByTrip.get(event.trip_id)!.push(event);
    });

    // Update each trip based on its events
    processedByTrip.forEach((events, tripId) => {
      const trip = this.state.trips.get(tripId);
      if (!trip) return;

      // Get latest location ping
      const locationPings = events.filter(e => e.event_type === "location_ping");
      const latestPing = locationPings[locationPings.length - 1];

      // Check trip status
      const completedEvent = events.find(e => e.event_type === "trip_completed");
      const cancelledEvent = events.find(e => e.event_type === "trip_cancelled");

      if (completedEvent) {
        trip.status = "completed";
      } else if (cancelledEvent) {
        trip.status = "cancelled";
      } else if (events.some(e => e.event_type === "trip_started")) {
        trip.status = "active";
      }

      // Update metrics
      if (latestPing) {
        trip.current_location = latestPing.location;
        trip.current_speed = latestPing.movement?.speed_kmh || 0;
        trip.total_distance_km = latestPing.distance_travelled_km || 0;
        trip.progress_percent = Math.min(
          (trip.total_distance_km / trip.planned_distance_km) * 100,
          100
        );
        trip.last_update = latestPing.timestamp;

        // Update battery level
        if (latestPing.device?.battery_level !== undefined) {
          trip.battery_level_percent = latestPing.device.battery_level;
        }
      }

      // Check for fuel level from telemetry
      const telemetryEvents = events.filter(e => e.event_type === "vehicle_telemetry");
      if (telemetryEvents.length > 0) {
        const latestTelemetry = telemetryEvents[telemetryEvents.length - 1];
        if ("telemetry" in latestTelemetry && latestTelemetry.telemetry) {
          trip.fuel_level_percent = latestTelemetry.telemetry.fuel_level_percent;
        }
      }

      // Count alerts
      trip.alert_count = events.filter(e => 
        e.event_type === "speed_violation" ||
        e.event_type === "fuel_level_low" ||
        e.event_type === "battery_low" ||
        e.event_type === "signal_lost" ||
        e.event_type === "device_error"
      ).length;

      // Update vehicle status
      const vehicle = this.state.vehicles.get(trip.vehicle_id);
      if (vehicle && latestPing) {
        vehicle.location = latestPing.location || vehicle.location;
        vehicle.speed = latestPing.movement?.speed_kmh || 0;
        vehicle.heading = latestPing.movement?.heading_degrees || 0;
        vehicle.battery_level = latestPing.device?.battery_level || vehicle.battery_level;
        vehicle.last_update = latestPing.timestamp;

        // Update status
        if (trip.status === "cancelled") {
          vehicle.status = "cancelled";
        } else if (events.some(e => e.event_type === "signal_lost" && !events.some(e2 => e2.event_type === "signal_recovered" && new Date(e2.timestamp) > new Date(e.timestamp)))) {
          vehicle.status = "signal_lost";
        } else if (latestPing.movement?.moving) {
          vehicle.status = "moving";
        } else {
          vehicle.status = "stopped";
        }

        // Update route trail
        vehicle.route_trail = locationPings.slice(-50).map(e => e.location!).filter(Boolean);
      }
    });
  }

  private notifyUpdate() {
    if (this.onUpdate) {
      this.onUpdate(this.state);
    }
  }

  getState(): SimulationState {
    return this.state;
  }

  getCurrentTrips(): Trip[] {
    return Array.from(this.state.trips.values());
  }

  getCurrentVehicles(): VehicleStatus[] {
    return Array.from(this.state.vehicles.values());
  }

  getProcessedEvents(): FleetEvent[] {
    return this.state.processedEvents;
  }

  getFleetMetrics(): FleetMetrics {
    const trips = this.getCurrentTrips();
    return {
      active_trips: trips.filter(t => t.status === "active").length,
      completed_trips: trips.filter(t => t.status === "completed").length,
      cancelled_trips: trips.filter(t => t.status === "cancelled").length,
      total_distance_km: trips.reduce((sum, t) => sum + t.total_distance_km, 0),
      average_speed_kmh: trips.length > 0
        ? trips.reduce((sum, t) => sum + (t.current_speed || 0), 0) / trips.length
        : 0,
      total_alerts: trips.reduce((sum, t) => sum + t.alert_count, 0),
      vehicles_with_alerts: trips.filter(t => t.alert_count > 0).length,
    };
  }

  getProgressPercent(): number {
    const totalDuration = this.state.endTime.getTime() - this.state.startTime.getTime();
    const elapsed = this.state.currentTime.getTime() - this.state.startTime.getTime();
    return Math.min((elapsed / totalDuration) * 100, 100);
  }

  destroy() {
    this.stopSimulation();
    this.onUpdate = null;
  }
}
