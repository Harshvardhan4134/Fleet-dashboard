import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import type { PlaybackState } from "@shared/schema";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { format } from "date-fns";

interface PlaybackControlsProps {
  state: PlaybackState;
  onPlayPause: () => void;
  onSpeedChange: (speed: "1x" | "5x" | "10x") => void;
  onProgressChange: (percent: number) => void;
  onSkipToStart: () => void;
  onSkipToEnd: () => void;
}

export function PlaybackControls({
  state,
  onPlayPause,
  onSpeedChange,
  onProgressChange,
  onSkipToStart,
  onSkipToEnd,
}: PlaybackControlsProps) {
  const speeds: Array<"1x" | "5x" | "10x"> = ["1x", "5x", "10x"];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex flex-col gap-4">
          {/* Progress Slider */}
          <div className="space-y-2">
            <Slider
              value={[state.progress_percent]}
              onValueChange={([value]) => onProgressChange(value)}
              max={100}
              step={0.1}
              className="cursor-pointer"
              data-testid="playback-slider"
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
              <span data-testid="playback-current-time">
                {format(new Date(state.current_time), "MMM d, HH:mm:ss")}
              </span>
              <span className="text-foreground font-semibold tabular-nums" data-testid="playback-progress">
                {state.progress_percent.toFixed(1)}%
              </span>
              <span data-testid="playback-end-time">
                {format(new Date(state.end_time), "MMM d, HH:mm:ss")}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between gap-6">
            {/* Play/Pause and Skip Controls */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={onSkipToStart}
                data-testid="button-skip-start"
                className="h-9 w-9"
              >
                <SkipBack className="h-4 w-4" />
              </Button>
              
              <Button
                size="icon"
                onClick={onPlayPause}
                data-testid={state.is_playing ? "button-pause" : "button-play"}
                className="h-10 w-10"
              >
                {state.is_playing ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5" />
                )}
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={onSkipToEnd}
                data-testid="button-skip-end"
                className="h-9 w-9"
              >
                <SkipForward className="h-4 w-4" />
              </Button>
            </div>

            {/* Speed Selector */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground mr-2">
                Playback Speed
              </span>
              {speeds.map((speed) => (
                <Badge
                  key={speed}
                  variant={state.speed === speed ? "default" : "outline"}
                  className="cursor-pointer px-3 py-1.5 text-sm font-semibold hover-elevate transition-all"
                  onClick={() => onSpeedChange(speed)}
                  data-testid={`button-speed-${speed}`}
                >
                  {speed}
                </Badge>
              ))}
            </div>

            {/* Status Indicator */}
            <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-md">
              <div className={`h-2 w-2 rounded-full ${
                state.is_playing ? 'bg-status-moving animate-pulse-dot' : 'bg-status-stopped'
              }`} />
              <span className="text-sm font-medium" data-testid="playback-status">
                {state.is_playing ? 'Playing' : 'Paused'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
