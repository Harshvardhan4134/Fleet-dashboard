# Fleet Tracking Dashboard - Design Guidelines

## Design Approach

**Selected Approach**: Design System - Professional Dashboard Pattern

**Justification**: Fleet management dashboards prioritize data density, real-time monitoring efficiency, and operational clarity. Drawing inspiration from professional analytics platforms (Linear, Vercel Dashboard, DataDog), focusing on information hierarchy, rapid data scanning, and actionable insights.

**Key Design Principles**:
- Data First: Metrics and critical information immediately visible
- Scannable Hierarchy: Clear visual weight for urgent vs. informational data
- Operational Clarity: Status indicators and alerts instantly recognizable
- Efficient Layout: Maximum information density without cognitive overload

---

## Typography System

**Font Stack**: Inter or system-ui for excellent readability at small sizes

**Hierarchy**:
- **Page Title**: text-2xl, font-semibold (Dashboard overview)
- **Section Headers**: text-lg, font-semibold (Fleet Metrics, Active Trips)
- **Card Titles**: text-base, font-medium (Vehicle IDs, trip names)
- **Primary Metrics**: text-3xl, font-bold (Speed, Distance, Progress %)
- **Metric Labels**: text-xs, font-medium, uppercase, tracking-wide (STATUS, FUEL, BATTERY)
- **Body Text**: text-sm, font-normal (Event descriptions, timestamps)
- **Small Data**: text-xs, font-normal (Coordinates, event IDs)
- **Mono Numbers**: Use tabular-nums for aligned metric displays

---

## Layout System

**Spacing Primitives**: Tailwind units of **2, 3, 4, 6, 8, 12**
- Component padding: p-4, p-6
- Section spacing: space-y-6, space-y-8
- Card gaps: gap-4, gap-6
- Tight spacing: space-y-2, space-y-3

**Grid Structure**:
- **Main Dashboard**: 12-column grid with responsive breakpoints
- **Desktop (lg:)**: 3-column layout (sidebar navigation + main content + event stream)
- **Tablet (md:)**: 2-column layout (main content + collapsible panels)
- **Mobile**: Single column stack with tabs for navigation

**Key Sections**:
1. **Top Bar**: Fixed header with fleet-wide KPIs (h-16, flex, items-center, justify-between)
2. **Map View**: Main viewport taking 60% width on desktop (aspect-[16/9] on smaller screens)
3. **Trip Cards Grid**: Grid of 5 vehicle cards (grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5)
4. **Event Stream**: Right sidebar (w-80, fixed position on desktop, drawer on mobile)
5. **Playback Controls**: Bottom bar or floating control panel (h-20, fixed bottom-0)

---

## Component Library

### Dashboard Cards
- **Structure**: Rounded corners (rounded-lg), subtle elevation (shadow-sm)
- **Padding**: p-6 for cards, p-4 for compact variants
- **States**: Hover lift effect (hover:shadow-md transition-shadow)
- **Borders**: border with subtle stroke for definition

### Vehicle Trip Cards
**Layout**: Vertical stack with header, metrics grid, footer
- **Header**: Vehicle ID, trip status badge, timestamp (flex justify-between items-start)
- **Metrics Section**: 2x2 or 3x2 grid of key metrics (grid grid-cols-2 gap-3)
  - Speed (with unit), Distance (km), Progress (%), Fuel (%), Battery (%), Alert count
- **Status Indicator**: Dot indicator or pill badge (h-2 w-2 rounded-full for dot, px-2 py-1 rounded-full text-xs for pill)
- **Footer**: Last update time, view details link

### Fleet Metrics Panel
**Top KPIs Bar** (4 stat cards):
- Active Trips count
- Completed Trips count
- Total Distance (km)
- Average Speed
Structure: flex gap-4, each stat in bordered box with large number + small label

### Map Component
- **Container**: Full width/height of allocated space
- **Controls**: Zoom, layer toggle in top-right corner (absolute top-4 right-4)
- **Vehicle Markers**: Custom icons with vehicle ID labels
- **Route Trails**: Semi-transparent polylines showing path history

### Event Stream
- **Container**: Scrollable list (overflow-y-auto, max-h-screen)
- **Event Items**: Timeline-style list with timestamp + icon + description (flex gap-3)
- **Event Types**: Icon-coded (location pin, alert triangle, speed gauge, fuel pump, battery)
- **Grouping**: Group by vehicle with collapsible sections

### Alert Badges
- **Critical**: Speed violations, signal loss (border-l-4 with icon)
- **Warning**: Low fuel, low battery (border-l-3 with icon)
- **Info**: Regular location pings, status updates (border-l-2)
- **Size**: px-3 py-2 rounded-md text-sm

### Playback Controls
**Horizontal control bar**:
- Play/Pause button (large, primary action)
- Speed selector (1x, 5x, 10x as toggle group)
- Progress timeline scrubber (range slider)
- Current simulation time display (text-sm font-mono)
Layout: flex items-center gap-6, px-8 py-4

### Data Tables (for detailed event view)
- **Header**: text-xs font-medium uppercase
- **Rows**: text-sm, alternating row treatment (even:bg-gray-50/50)
- **Cells**: py-3 px-4
- **Sticky header**: sticky top-0 for scrollable tables

### Status Indicators
**Vehicle Status**:
- Moving: Animated pulse dot
- Stopped: Static dot
- Signal Lost: Flashing/warning icon
- Cancelled: Strike-through or disabled state

**Progress Bars**:
- Trip progress: h-2 rounded-full with percentage fill
- Fuel/Battery: h-1.5 rounded with warning states at thresholds

---

## Navigation & Interaction

**Primary Navigation**: Top bar tabs or side navigation
- Dashboard Overview
- Active Trips (with count badge)
- Trip History
- Analytics
- Settings

**Filters & Search**:
- Vehicle filter chips (multi-select, px-3 py-1.5 rounded-full)
- Search bar (h-10, rounded-md with icon)
- Date range picker for historical playback

**Interactive States**:
- Cards: Clickable for detailed view (cursor-pointer, hover:shadow-lg)
- Map markers: Hover shows tooltip, click centers and highlights vehicle
- Timeline: Hover shows event details in tooltip

---

## Responsive Behavior

**Desktop (lg: 1024px+)**:
- Three-column layout: Nav (w-64) + Main (flex-1) + Event Stream (w-80)
- Map takes prominent position
- 5-column vehicle card grid

**Tablet (md: 768px)**:
- Two-column: Main + collapsible side panels
- 2-3 column vehicle cards
- Map view toggleable with list view

**Mobile (< 768px)**:
- Single column stack
- Bottom tab navigation
- Map full-width, collapsible vehicle list
- Event stream as modal/drawer
- Playback controls in sticky footer

---

## Data Visualization

**Real-time Metrics**:
- Large numbers with animated count-up effects on updates
- Sparklines for trends (speed over time, distance accumulation)
- Mini gauges for fuel/battery levels (circular or linear)

**Map Visualization**:
- Differentiated vehicle markers per status
- Route trails with gradient (older = more transparent)
- Geofence/zone overlays if applicable
- Cluster markers for stopped vehicles in same area

---

## Accessibility

- High contrast text on data displays
- Status indicators never rely solely on color (use icons + text)
- Keyboard navigation for playback controls
- ARIA labels for metrics and status changes
- Focus indicators on interactive elements (ring-2 ring-offset-2)

---

## Performance Considerations

**Layout Optimization**:
- Virtual scrolling for long event lists
- Lazy loading for historical trip data
- Efficient map rendering with clustered markers
- Debounced real-time updates (not every ping renders immediately)

**Visual Feedback**:
- Loading skeletons for data fetching (animate-pulse)
- Transition animations kept minimal (transition-all duration-200)
- Optimistic UI updates for playback controls

---

## Images

**No hero images needed** - This is a functional dashboard, not a marketing page. Use icons, data visualizations, and maps as primary visual elements.

**Icon Usage**:
- Vehicle type icons for different fleet vehicles
- Status icons (checkmark, alert, warning, info)
- Action icons (play, pause, fast-forward, zoom, filter)
- Event type icons (location, speed, fuel, battery, signal)

Use **Heroicons** (outline and solid variants) for consistent iconography throughout the dashboard.