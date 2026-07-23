"use client";

import { FiMic, FiMicOff } from "react-icons/fi";

interface Props {
  audioUrl: string | null;
}

const SessionAudioPlayer: React.FC<Props> = ({ audioUrl }) => {
  if (!audioUrl) {
    return (
      <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-900/60 border border-zinc-800 text-zinc-500 text-sm">
        <FiMicOff className="w-3.75 h-3.75 opacity-50" />
        Audio recording not available.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Label */}
      <div className="flex items-center gap-2">
       <FiMic className="w-2.75 h-2.75 text-zinc-400" />
        <p className="text-xs font-semibold tracking-widest uppercase text-zinc-400">
          Session Audio
        </p>
      </div>

      {/* Player wrapper */}
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 shadow-inner shadow-black/30">
        <audio
          controls
          src={audioUrl}
          className="w-full h-8 [&::-webkit-media-controls-panel]:bg-transparent [&::-webkit-media-controls-current-time-display]:text-zinc-300 [&::-webkit-media-controls-time-remaining-display]:text-zinc-500"
          style={{
            filter: "invert(1) hue-rotate(180deg)",
            opacity: 0.9,
          }}
        >
          <track kind="captions" />
        </audio>
      </div>
    </div>
  );
};

export default SessionAudioPlayer;
