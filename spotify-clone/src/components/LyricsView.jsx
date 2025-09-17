import React, { useContext, useEffect, useState, useMemo, useRef } from "react";
import { PlayerContext } from "../context/PlayerContext";

const LyricsView = ({ onClose }) => {
  const { track, time, playStatus } = useContext(PlayerContext);
  const [currentLine, setCurrentLine] = useState(0);
  const containerRef = useRef();
  const lineRefs = useRef([]);

  // ✅ Chuẩn hóa lyrics
  const lyrics = useMemo(() => {
    if (!track?.lyrics) return [];
    try {
      return typeof track.lyrics === "string"
        ? JSON.parse(track.lyrics)
        : track.lyrics;
    } catch (e) {
      console.error("Lỗi parse lyrics:", e);
      return [];
    }
  }, [track]);

  // Reset khi đổi bài hát
  useEffect(() => {
    setCurrentLine(0);
    lineRefs.current = [];
  }, [track]);

  // Đồng bộ lyric với thời gian phát
  useEffect(() => {
    if (!lyrics.length) return;
    const currentTime = time.currentTime.minute * 60 + time.currentTime.second;
    const index = lyrics.findIndex(
      (line, i) =>
        currentTime >= line.time &&
        (i === lyrics.length - 1 || currentTime < lyrics[i + 1].time)
    );
    if (index !== -1) setCurrentLine(index);
    else if (currentTime === 0) setCurrentLine(0);
  }, [time.currentTime, lyrics]);

  // Auto scroll lyric
  useEffect(() => {
    if (!lineRefs.current[currentLine]) return;
    lineRefs.current[currentLine].scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [currentLine]);

  return (
    <div className="fixed inset-0 bg-black text-white flex">
      {/* Nút đóng */}
      <button
        onClick={onClose}
        className="absolute top-6 right-6 bg-gray-800 hover:bg-gray-600 px-5 py-2 rounded-lg text-sm z-50"
      >
        Đóng
      </button>

      {/* Bên trái: Máy đĩa than */}
      <div className="w-[45%] flex justify-center items-center">
        <div className="relative w-[600px] h-[600px] flex items-center justify-center">
          {/* Thân máy gỗ */}
          <div className="absolute top-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-gradient-to-b from-[#7b4b2a] to-[#3a1e0f] rounded-2xl shadow-inner border-4 border-[#2b1a0d] -z-10" />


          {/* Đĩa than */}
          <div
            className={`relative w-[400px] h-[400px] rounded-full bg-black shadow-2xl z-10 overflow-hidden
              ${playStatus ? "animate-spin-slow" : ""}`}
          >
            {/* Rãnh đĩa */}
            <div className="absolute inset-0 rounded-full vinyl-grooves"></div>

            {/* Ảnh album ở giữa */}
            {track?.image && (
              <div className="absolute top-1/2 left-1/2 w-[320px] h-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden border-4 border-gray-900 z-20">
                <img
                  src={track.image}
                  alt="Album Cover"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Lỗ giữa */}
            <div className="absolute top-1/2 left-1/2 w-6 h-6 -translate-x-1/2 -translate-y-1/2 bg-gray-700 rounded-full border border-gray-500 shadow-inner z-30" />
          </div>

          {/* Kim phát (tonearm) */}
          <div
            className={`absolute top-[100px] right-[40px] w-[260px] h-[10px] bg-gray-300 rounded-full shadow-md z-20
              origin-left transition-transform duration-700
              ${playStatus ? "rotate-[25deg]" : "rotate-0"}`}
          >
            {/* Đầu kim */}
            <div className="absolute -right-6 -top-4 w-12 h-12 bg-gray-200 rounded-full border border-gray-500 shadow-inner" />
          </div>
        </div>
      </div>

      {/* Bên phải: Lyrics */}
      <div className="w-[55%] flex flex-col items-center justify-center">
        <h2 className="text-4xl font-bold mb-10">{track?.name}</h2>
        <div
          ref={containerRef}
          className="w-full max-w-3xl px-6 text-center space-y-6 overflow-y-auto h-[75vh]"
        >
          {lyrics.map((line, i) => (
            <p
              key={i}
              ref={(el) => (lineRefs.current[i] = el)}
              className={`transition-all duration-300 ${
                i === currentLine
                  ? "text-white text-3xl font-extrabold"
                  : "text-gray-500 text-xl"
              }`}
            >
              {line.text}
            </p>
          ))}
        </div>
      </div>

      {/* CSS cho rãnh đĩa */}
      <style jsx>{`
        .vinyl-grooves {
          background: repeating-radial-gradient(
            circle at center,
            transparent 0,
            transparent 2px,
            rgba(255, 255, 255, 0.06) 2px,
            rgba(255, 255, 255, 0.06) 3px
          );
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export default LyricsView;
