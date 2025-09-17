import { createContext, useRef, useState, useEffect } from "react";
import axios from "axios";

export const PlayerContext = createContext();

const PlayerContextProvider = (props) => {
  const audioRef = useRef(null);
  const seekBg = useRef(null);
  const seekBar = useRef(null);

  const url = "http://localhost:4000";

  const [songsData, setSongsData] = useState([]);
  const [albumsData, setAlbumData] = useState([]);
  const [track, setTrack] = useState(null);
  const [playStatus, setPlayStatus] = useState(false);
  const [time, setTime] = useState({
    currentTime: { second: 0, minute: 0 },
    totalTime: { second: 0, minute: 0 },
  });

  // ▶️ Play
  const play = () => {
    if (audioRef.current) {
      audioRef.current.play();
      setPlayStatus(true);
    }
  };

  // ⏸ Pause
  const pause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setPlayStatus(false);
    }
  };

  // ▶️ Play theo ID
  const playWithId = (id) => {
    const song = songsData.find((item) => item._id === id);
    if (song) {
      setTrack(song);
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play();
          setPlayStatus(true);
        }
      }, 100);
    }
  };

  // ⏮ Previous
  const previous = () => {
    const index = songsData.findIndex((item) => item._id === track?._id);
    if (index > 0) {
      setTrack(songsData[index - 1]);
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play();
          setPlayStatus(true);
        }
      }, 100);
    }
  };

  // ⏭ Next
  const next = () => {
    const index = songsData.findIndex((item) => item._id === track?._id);
    if (index !== -1 && index < songsData.length - 1) {
      setTrack(songsData[index + 1]);
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play();
          setPlayStatus(true);
        }
      }, 100);
    }
  };

  // ⏩ Seek
  const seekSong = (e) => {
    if (!audioRef.current || !seekBg.current) return;
    const progress =
      (e.nativeEvent.offsetX / seekBg.current.offsetWidth) *
      audioRef.current.duration;
    audioRef.current.currentTime = progress;
  };

  // 📀 Lấy danh sách bài hát
  const getSongData = async () => {
    try {
      const response = await axios.get(`${url}/api/song/list`);
      const songs = response.data.songs.map((song) => ({
        ...song,
        lyrics: Array.isArray(song.lyrics)
          ? song.lyrics
          : JSON.parse(song.lyrics || "[]"), // parse nếu là string
      }));
      setSongsData(songs);
      if (songs.length > 0) setTrack(songs[0]);
    } catch (error) {
      console.error("Lỗi lấy songs:", error);
    }
  };

  // 📀 Lấy danh sách album
  const getAlbumsData = async () => {
    try {
      const response = await axios.get(`${url}/api/album/list`);
      setAlbumData(response.data.albums);
    } catch (error) {
      console.error("Lỗi lấy albums:", error);
    }
  };

  // 🎵 Cập nhật thời gian phát nhạc
  useEffect(() => {
    if (!audioRef.current) return;

    audioRef.current.ontimeupdate = () => {
      if (!audioRef.current || !seekBar.current) return;

      const progress =
        (audioRef.current.currentTime / audioRef.current.duration) * 100;
      seekBar.current.style.width = `${Math.floor(progress)}%`;

      setTime({
        currentTime: {
          second: Math.floor(audioRef.current.currentTime % 60),
          minute: Math.floor(audioRef.current.currentTime / 60),
        },
        totalTime: {
          second: Math.floor(audioRef.current.duration % 60),
          minute: Math.floor(audioRef.current.duration / 60),
        },
      });
    };
  }, []);

  // 🚀 Fetch data khi load lần đầu
  useEffect(() => {
    getSongData();
    getAlbumsData();
  }, []);

  const contextValue = {
    audioRef,
    seekBar,
    seekBg,
    track,
    setTrack,
    playStatus,
    setPlayStatus,
    time,
    setTime,
    play,
    pause,
    playWithId,
    previous,
    next,
    seekSong,
    songsData,
    albumsData,
  };

  return (
    <PlayerContext.Provider value={contextValue}>
      {props.children}
    </PlayerContext.Provider>
  );
};

export default PlayerContextProvider;
