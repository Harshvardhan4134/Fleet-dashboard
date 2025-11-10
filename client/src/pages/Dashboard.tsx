import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { FleetMetricsPanel } from "@/components/FleetMetrics";
import { VehicleTripCard } from "@/components/VehicleTripCard";
import { FleetMap } from "@/components/FleetMap";
import { PlaybackControls } from "@/components/PlaybackControls";
import { EventStream } from "@/components/EventStream";
import { FleetSimulationEngine } from "@/lib/simulation";
import type { 
  FleetMetrics, 
  Trip, 
  VehicleStatus, 
  PlaybackState,
  FleetEvent 
} from "@shared/schema";

export default function Dashboard() {
  const simulationRef = useRef<FleetSimulationEngine | null>(null);
  
  const [fleetMetrics, setFleetMetrics] = useState<FleetMetrics>({
    active_trips: 0,
    completed_trips: 0,
    cancelled_trips: 0,
    total_distance_km: 0,
    average_speed_kmh: 0,
    total_alerts: 0,
    vehicles_with_alerts: 0,
  });

  const [trips, setTrips] = useState<Trip[]>([]);
  const [vehicles, setVehicles] = useState<VehicleStatus[]>([]);
  const [events, setEvents] = useState<FleetEvent[]>([]);
  
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    is_playing: false,
    speed: "1x",
    current_time: new Date().toISOString(),
    start_time: new Date().toISOString(),
    end_time: new Date().toISOString(),
    progress_percent: 0,
  });

  // Fetch initial data
  const { data: tripsData, isLoading: tripsLoading } = useQuery({
    queryKey: ["/api/trips"],
  });

  const { data: eventsData, isLoading: eventsLoading } = useQuery({
    queryKey: ["/api/events"],
  });

  const { data: vehiclesData, isLoading: vehiclesLoading } = useQuery({
    queryKey: ["/api/vehicles"],
  });

  const { data: timeBounds } = useQuery({
    queryKey: ["/api/simulation/time-bounds"],
  });

  // Initialize simulation engine when data is loaded
  useEffect(() => {
    if (!tripsData || !eventsData || !vehiclesData || !timeBounds) return;

    const simulation = new FleetSimulationEngine(
      eventsData as FleetEvent[],
      tripsData as Trip[],
      vehiclesData as VehicleStatus[],
      timeBounds.start_time,
      timeBounds.end_time
    );

    simulation.setOnUpdate((state) => {
      setTrips(simulation.getCurrentTrips());
      setVehicles(simulation.getCurrentVehicles());
      setEvents(simulation.getProcessedEvents().slice(-100)); // Show last 100 events
      setFleetMetrics(simulation.getFleetMetrics());
      setPlaybackState(prev => ({
        ...prev,
        current_time: state.currentTime.toISOString(),
        progress_percent: simulation.getProgressPercent(),
      }));
    });

    simulationRef.current = simulation;

    // Set initial state
    setPlaybackState({
      is_playing: false,
      speed: "1x",
      current_time: timeBounds.start_time,
      start_time: timeBounds.start_time,
      end_time: timeBounds.end_time,
      progress_percent: 0,
    });

    // Initialize with first frame
    simulation.seekToProgress(0);

    return () => {
      simulation.destroy();
    };
  }, [tripsData, eventsData, vehiclesData, timeBounds]);

  const handlePlayPause = useCallback(() => {
    if (!simulationRef.current) return;

    if (playbackState.is_playing) {
      simulationRef.current.pause();
      setPlaybackState(prev => ({ ...prev, is_playing: false }));
    } else {
      simulationRef.current.play();
      setPlaybackState(prev => ({ ...prev, is_playing: true }));
    }
  }, [playbackState.is_playing]);

  const handleSpeedChange = useCallback((speed: "1x" | "5x" | "10x") => {
    if (!simulationRef.current) return;

    const speedMap = { "1x": 1, "5x": 5, "10x": 10 } as const;
    simulationRef.current.setSpeed(speedMap[speed]);
    setPlaybackState(prev => ({ ...prev, speed }));
  }, []);

  const handleProgressChange = useCallback((percent: number) => {
    if (!simulationRef.current) return;

    simulationRef.current.seekToProgress(percent);
  }, []);

  const handleSkipToStart = useCallback(() => {
    if (!simulationRef.current) return;

    simulationRef.current.reset();
    setPlaybackState(prev => ({
      ...prev,
      is_playing: false,
    }));
  }, []);

  const handleSkipToEnd = useCallback(() => {
    if (!simulationRef.current) return;

    simulationRef.current.seekToProgress(100);
    setPlaybackState(prev => ({
      ...prev,
      is_playing: false,
    }));
  }, []);

  const isLoading = tripsLoading || eventsLoading || vehiclesLoading;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-primary-foreground"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-semibold">Fleet Tracking</h1>
                <p className="text-xs text-muted-foreground">Real-time monitoring dashboard</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {isLoading ? (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md">
                <div className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse" />
                <span className="text-sm font-medium">Loading...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md">
                <div className={`h-2 w-2 rounded-full ${
                  playbackState.is_playing 
                    ? 'bg-status-moving animate-pulse-dot' 
                    : 'bg-status-stopped'
                }`} />
                <span className="text-sm font-medium">
                  {playbackState.is_playing ? 'Simulating' : 'Paused'}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6 pb-32 max-w-[1800px] mx-auto">
        {isLoading ? (
          <div className="flex items-center justify-center min-h-[500px]">
            <div className="text-center">
              <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Loading fleet data...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Fleet Metrics */}
            <FleetMetricsPanel metrics={fleetMetrics} />

            {/* Main Grid - Map and Event Stream */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 h-[500px]">
                <FleetMap vehicles={vehicles} />
              </div>
              <div className="h-[500px]">
                <EventStream events={events} maxEvents={50} />
              </div>
            </div>

            {/* Vehicle Cards */}
            <div>
              <h2 className="text-lg font-semibold mb-4">Active Vehicles</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {trips.map((trip) => (
                  <VehicleTripCard key={trip.trip_id} trip={trip} />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Playback Controls */}
      {!isLoading && (
        <PlaybackControls
          state={playbackState}
          onPlayPause={handlePlayPause}
          onSpeedChange={handleSpeedChange}
          onProgressChange={handleProgressChange}
          onSkipToStart={handleSkipToStart}
          onSkipToEnd={handleSkipToEnd}
        />
      )}
    </div>
  );
}
