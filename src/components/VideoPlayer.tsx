
"use client";

type VideoPlayerProps = {
  videos: any[];
  doneIds: (number | string)[];
  watermark: string;
};

export default function VideoPlayer({
  videos,
  doneIds,
  watermark,
}: VideoPlayerProps) {
  if (!videos || videos.length === 0) {
    return (
      <div className="card p-8 text-center text-sm text-mute">
        No video available for playback.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-mute">
        {videos.length} videos available · {doneIds.length} completed
      </div>

      <div className="card p-4 text-sm text-mute">
        <p>Video player integration needs to be connected.</p>
        <p className="mt-2 text-xs">{watermark}</p>
      </div>
    </div>
  );
}
