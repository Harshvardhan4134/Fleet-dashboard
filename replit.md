# Fleet Tracking Dashboard - MapUp Assessment

## Project Overview

A professional real-time fleet tracking dashboard monitoring 5 simultaneous vehicle trips with comprehensive metrics, event processing (10,000+ events), playback controls, and interactive visualization. Built for the MapUp technical assessment.

## Current State

**Status**: MVP Complete - All features implemented and functional

**Last Updated**: November 10, 2025

## Features Implemented

### Core Functionality
- **Real-time Event Simulation**: Processes 10,000+ events chronologically with playback controls
- **Playback Controls**: Play/Pause, speed adjustment (1x, 5x, 10x), timeline scrubber, skip to start/end
- **Interactive Map Visualization**: Live vehicle positions with route trails and status indicators
- **5 Vehicle Trip Cards**: Real-time metrics including speed, distance, progress, fuel, battery levels
- **Fleet Metrics Dashboard**: Aggregate KPIs (active trips, completed trips, total distance, avg speed)
- **Event Stream**: Timeline-style list of live events from all vehicles
- **Alert System**: Visual indicators for critical events (speed violations, low fuel/battery, signal loss)
- **Responsive Design**: Optimized for desktop, tablet, and mobile viewports

### Data Processing
- Loads 5 trip JSON files with varying event counts (500-10,000+ events per trip)
- Parses and processes all 27 event types
- Real-time state management for trip progress and vehicle status
- Efficient event filtering and time-based querying

## Technical Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter
- **State Management**: TanStack Query + Custom simulation engine
- **UI Components**: Shadcn UI + Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **Data Visualization**: Custom map component with vehicle markers

### Backend
- **Server**: Express.js with TypeScript
- **Storage**: In-memory storage (MemStorage) for trip data
- **Data Loading**: Automatic parsing of trip JSON files on startup
- **API Endpoints**: RESTful API for trips, events, metrics, and vehicle statuses

### Key Technologies
- TypeScript for end-to-end type safety
- Zod for runtime schema validation
- date-fns for timestamp formatting
- Custom simulation engine for real-time playback

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FleetMetrics.tsx          # KPI metrics panel
│   │   │   ├── VehicleTripCard.tsx       # Individual vehicle cards
│   │   │   ├── FleetMap.tsx              # Interactive map visualization
│   │   │   ├── PlaybackControls.tsx      # Simulation controls
│   │   │   ├── EventStream.tsx           # Live event timeline
│   │   │   └── ui/                       # Shadcn components
│   │   ├── pages/
│   │   │   └── Dashboard.tsx             # Main dashboard page
│   │   ├── lib/
│   │   │   └── simulation.ts             # Simulation engine
│   │   └── index.css                     # Design tokens
│   └── index.html
├── server/
│   ├── routes.ts                         # API endpoints
│   └── storage.ts                        # Data storage interface
├── shared/
│   └── schema.ts                         # TypeScript schemas
└── attached_assets/
    └── trip_*.json                       # 5 trip data files
```

## API Endpoints

- `GET /api/trips` - Get all trips
- `GET /api/trips/:tripId` - Get specific trip
- `GET /api/events` - Get all events (supports filters: tripId, vehicleId, startTime, endTime, limit)
- `GET /api/fleet/metrics` - Get fleet-wide metrics
- `GET /api/vehicles` - Get all vehicle statuses
- `GET /api/vehicles/:vehicleId` - Get specific vehicle status
- `GET /api/simulation/time-bounds` - Get simulation start/end times

## Data Model

### Trip Events (27 types)
- Trip lifecycle: trip_started, trip_completed, trip_cancelled
- Location: location_ping, signal_lost, signal_recovered
- Vehicle state: vehicle_stopped, vehicle_moving, speed_violation
- Telemetry: vehicle_telemetry, device_error, battery_low
- Fuel: fuel_level_low, refueling_started, refueling_completed

### Trip Data
- 5 simultaneous trips with unique characteristics
- Cross-Country (10,000+ events), Urban Dense (500+ events), Mountain Cancelled (100+ events)
- Southern Technical (1,000+ events), Regional Logistics (2,000+ events)

## Design Guidelines

Follows professional dashboard pattern with:
- **Data-first approach**: Metrics immediately visible
- **Scannable hierarchy**: Visual weight for urgent data
- **Color-coded status**: Moving (green), Stopped (amber), Signal Lost (red), Cancelled (gray)
- **Responsive grid**: Adapts to all screen sizes
- **Smooth animations**: Pulse effects, transitions, loading states

## Development Workflow

1. **Start Development Server**: `npm run dev` (port 5000)
2. **File Watching**: Automatic reload on code changes
3. **Type Safety**: Full TypeScript coverage across frontend/backend

## Recent Changes

### Phase 1: Schema & Frontend (Completed)
- Defined comprehensive schemas for all 27 event types
- Configured design tokens (colors, typography, spacing)
- Built all React components with pixel-perfect design
- Implemented responsive layouts and interactions

### Phase 2: Backend (Completed)
- Implemented data loading from 5 trip JSON files
- Created RESTful API endpoints
- Built efficient event filtering and querying
- Added fleet metrics aggregation

### Phase 3: Integration (Completed)
- Connected frontend to backend APIs
- Implemented real-time simulation engine
- Added playback controls (play/pause/speed/seek)
- Integrated map with live vehicle updates
- Connected event stream to simulation

## Performance Optimizations

- Efficient event filtering by time range
- Virtualized event stream (shows last 100 events)
- Optimized re-renders with React.memo and useCallback
- Smooth 100ms simulation tick rate
- Route trail limited to last 50 locations per vehicle

## Testing Strategy

- Manual testing of all playback speeds
- Event filtering and time-range queries
- Vehicle state updates during simulation
- Alert counting and display
- Responsive design across breakpoints

## Known Limitations

- Map uses stylized visualization (not Leaflet/Mapbox integration)
- In-memory storage (data resets on server restart)
- Events processed client-side (scalable to ~50K events)

## Future Enhancements (Post-MVP)

- Real map integration (Leaflet/Mapbox)
- WebSocket for true real-time streaming
- Historical playback with date selection
- Export trip reports (PDF/CSV)
- Multi-user support with authentication
- Database persistence (PostgreSQL)
- Advanced filtering (event type, severity)
- Vehicle grouping and search

## Deployment

Ready for deployment to Replit publishing platform. All features functional and tested.
