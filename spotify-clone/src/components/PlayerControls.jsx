import React, { useContext } from "react";
import { PlayerContext } from "../context/PlayerContext";
import { FaPlay, FaPause, FaStepBackward, FaStepForward } from "react-icons/fa";

const PlayerControls = () => {
  const {
    audioRef,
    play,
    pause,
    previous,
    next,
    seekSong,
    time,
    seekBg,
    seekBar,
    track,
    playStatus,
  } = useContext(PlayerContext);

  const formatTime = (t) => {
    const m = String(t.minute).padStart(2, "0");
    const s = String(t.second).padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-6 flex items-center gap-6">
      {/* Đĩa (CD) */}
      <div className="cd-wrapper">
        <div className={`cd-inner w-28 h-28 rounded-full overflow-hidden ${playStatus ? "animate-spin-slow" : ""}`}>
          <img
            src={track?.image || "https://via.placeholder.com/400"}
            alt="Album Art"
            className="w-full h-full object-cover"
          />
          <div className="cd-reflection" />
        </div>
      </div>

      {/* Controls */}
      <div className="flex-1">
        <div className="flex items-center gap-4 mb-3">
          <button onClick={previous} className="p-3 rounded-full hover:bg-white/5">
            <FaStepBackward />
          </button>
          {playStatus ? (
            <button onClick={pause} className="p-4 rounded-full bg-white text-black">
              <FaPause />
            </button>
          ) : (
            <button onClick={play} className="p-4 rounded-full bg-white text-black">
              <FaPlay />
            </button>
          )}
          <button onClick={next} className="p-3 rounded-full hover:bg-white/5">
            <FaStepForward />
          </button>

          <div className="ml-4 text-sm text-gray-300">
            <div className="font-semibold">{track?.name || "Không có bài hát"}</div>
            <div className="text-xs text-gray-400">{track?.artist || ""}</div>
          </div>
        </div>

        {/* Progress */}
        <div
          ref={seekBg}
          onClick={seekSong}
          className="player-progress w-full"
        >
          <div ref={seekBar} className="player-progress-filled" />
        </div>
        <div className="flex justify-between text-xs mt-2 text-gray-400">
          <span>{formatTime(time.currentTime)}</span>
          <span>{formatTime(time.totalTime)}</span>
        </div>
      </div>
    </div>
  );
};

export default PlayerControls;
