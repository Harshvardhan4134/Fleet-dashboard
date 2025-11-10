import { z } from "zod";

// Location schema
export const locationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  accuracy_meters: z.number().optional(),
  altitude_meters: z.number().optional(),
});

export type Location = z.infer<typeof locationSchema>;

// Movement schema
export const movementSchema = z.object({
  speed_kmh: z.number(),
  heading_degrees: z.number(),
  moving: z.boolean(),
});

export type Movement = z.infer<typeof movementSchema>;

// Device schema
export const deviceSchema = z.object({
  battery_level: z.number(),
  charging: z.boolean(),
});

export type Device = z.infer<typeof deviceSchema>;

// Telemetry schema
export const telemetrySchema = z.object({
  odometer_km: z.number(),
  fuel_level_percent: z.number(),
  engine_hours: z.number(),
  coolant_temp_celsius: z.number(),
  oil_pressure_kpa: z.number(),
  battery_voltage: z.number(),
});

export type Telemetry = z.infer<typeof telemetrySchema>;

// Base event schema with common fields
export const baseEventSchema = z.object({
  event_id: z.string(),
  event_type: z.string(),
  timestamp: z.string(),
  vehicle_id: z.string(),
  trip_id: z.string(),
  device_id: z.string().optional(),
  location: locationSchema.optional(),
  movement: movementSchema.optional(),
  distance_travelled_km: z.number().optional(),
  signal_quality: z.enum(["excellent", "good", "fair", "poor"]).optional(),
  device: deviceSchema.optional(),
  overspeed: z.boolean().optional(),
});

// Trip Started Event
export const tripStartedEventSchema = baseEventSchema.extend({
  event_type: z.literal("trip_started"),
  planned_distance_km: z.number(),
  estimated_duration_hours: z.number(),
});

// Trip Completed Event
export const tripCompletedEventSchema = baseEventSchema.extend({
  event_type: z.literal("trip_completed"),
  total_distance_km: z.number(),
  duration_minutes: z.number(),
  fuel_consumed_percent: z.number(),
});

// Trip Cancelled Event
export const tripCancelledEventSchema = baseEventSchema.extend({
  event_type: z.literal("trip_cancelled"),
  cancellation_reason: z.string(),
  distance_completed_km: z.number(),
  elapsed_time_minutes: z.number(),
});

// Location Ping Event
export const locationPingEventSchema = baseEventSchema.extend({
  event_type: z.literal("location_ping"),
});

// Signal Lost/Recovered Events
export const signalLostEventSchema = baseEventSchema.extend({
  event_type: z.literal("signal_lost"),
});

export const signalRecoveredEventSchema = baseEventSchema.extend({
  event_type: z.literal("signal_recovered"),
  signal_lost_duration_seconds: z.number(),
  signal_quality_after_recovery: z.string(),
});

// Vehicle State Events
export const vehicleStoppedEventSchema = baseEventSchema.extend({
  event_type: z.literal("vehicle_stopped"),
});

export const vehicleMovingEventSchema = baseEventSchema.extend({
  event_type: z.literal("vehicle_moving"),
  stop_duration_minutes: z.number(),
});

// Speed Violation Event
export const speedViolationEventSchema = baseEventSchema.extend({
  event_type: z.literal("speed_violation"),
  speed_limit_kmh: z.number(),
  violation_amount_kmh: z.number(),
  severity: z.enum(["moderate", "severe"]),
});

// Telemetry Event
export const vehicleTelemetryEventSchema = baseEventSchema.extend({
  event_type: z.literal("vehicle_telemetry"),
  telemetry: telemetrySchema,
});

// Device Error Event
export const deviceErrorEventSchema = baseEventSchema.extend({
  event_type: z.literal("device_error"),
  error_type: z.string(),
  error_code: z.string(),
  error_message: z.string(),
  severity: z.enum(["warning", "error", "critical"]),
});

// Fuel Events
export const fuelLevelLowEventSchema = baseEventSchema.extend({
  event_type: z.literal("fuel_level_low"),
  fuel_level_percent: z.number(),
  threshold_percent: z.number(),
  estimated_range_km: z.number(),
});

export const refuelingStartedEventSchema = baseEventSchema.extend({
  event_type: z.literal("refueling_started"),
});

export const refuelingCompletedEventSchema = baseEventSchema.extend({
  event_type: z.literal("refueling_completed"),
  refuel_duration_minutes: z.number(),
  fuel_level_after_refuel: z.number(),
  fuel_added_percent: z.number(),
});

// Battery Low Event
export const batteryLowEventSchema = baseEventSchema.extend({
  event_type: z.literal("battery_low"),
  battery_level_percent: z.number(),
  threshold_percent: z.number(),
  estimated_remaining_hours: z.number(),
});

// Union type for all events
export const fleetEventSchema = z.discriminatedUnion("event_type", [
  tripStartedEventSchema,
  tripCompletedEventSchema,
  tripCancelledEventSchema,
  locationPingEventSchema,
  signalLostEventSchema,
  signalRecoveredEventSchema,
  vehicleStoppedEventSchema,
  vehicleMovingEventSchema,
  speedViolationEventSchema,
  vehicleTelemetryEventSchema,
  deviceErrorEventSchema,
  fuelLevelLowEventSchema,
  refuelingStartedEventSchema,
  refuelingCompletedEventSchema,
  batteryLowEventSchema,
]);

export type FleetEvent = z.infer<typeof fleetEventSchema>;

// Trip metadata and state
export const tripSchema = z.object({
  trip_id: z.string(),
  vehicle_id: z.string(),
  name: z.string(),
  description: z.string(),
  status: z.enum(["active", "completed", "cancelled", "pending"]),
  start_time: z.string(),
  end_time: z.string().optional(),
  planned_distance_km: z.number(),
  total_distance_km: z.number(),
  duration_minutes: z.number().optional(),
  current_location: locationSchema.optional(),
  current_speed: z.number().optional(),
  progress_percent: z.number(),
  fuel_level_percent: z.number().optional(),
  battery_level_percent: z.number().optional(),
  alert_count: z.number(),
  last_update: z.string(),
});

export type Trip = z.infer<typeof tripSchema>;

// Fleet metrics
export const fleetMetricsSchema = z.object({
  active_trips: z.number(),
  completed_trips: z.number(),
  cancelled_trips: z.number(),
  total_distance_km: z.number(),
  average_speed_kmh: z.number(),
  total_alerts: z.number(),
  vehicles_with_alerts: z.number(),
});

export type FleetMetrics = z.infer<typeof fleetMetricsSchema>;

// Playback state
export const playbackStateSchema = z.object({
  is_playing: z.boolean(),
  speed: z.enum(["1x", "5x", "10x"]),
  current_time: z.string(),
  start_time: z.string(),
  end_time: z.string(),
  progress_percent: z.number(),
});

export type PlaybackState = z.infer<typeof playbackStateSchema>;

// Vehicle status for map markers
export const vehicleStatusSchema = z.object({
  vehicle_id: z.string(),
  trip_id: z.string(),
  name: z.string(),
  status: z.enum(["moving", "stopped", "signal_lost", "cancelled"]),
  location: locationSchema,
  speed: z.number(),
  heading: z.number(),
  battery_level: z.number(),
  fuel_level: z.number().optional(),
  last_update: z.string(),
  route_trail: z.array(locationSchema),
});

export type VehicleStatus = z.infer<typeof vehicleStatusSchema>;
