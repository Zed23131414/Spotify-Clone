import React, { useState, useEffect } from "react";
import { assets } from "../assets/admin-assets/assets";
import axios from "axios";
import { url } from "../App";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router-dom";

const UpdateSong = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [image, setImage] = useState(false);
  const [song, setSong] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [album, setAlbum] = useState("none");
  const [loading, setLoading] = useState(false);
  const [albumData, setAlbumData] = useState([]);

  const loadAlbumData = async () => {
    try {
      const response = await axios.get(`${url}/api/album/list`);
      if (response.data.success) {
        setAlbumData(response.data.albums);
      } else {
        toast.error("Unable to load albums data");
      }
    } catch (error) {
      toast.error("Error occured");
    }
  };

  const loadSongData = async () => {
    try {
      const response = await axios.get(`${url}/api/song/${id}`);
      if (response.data.success) {
        const songData = response.data.song;
        setName(songData.name);
        setDesc(songData.desc);
        setAlbum(songData.album|| "none");
        setImage(songData.image || false);
        setSong(songData.audio || false);
      } else {
        toast.error("Unable to load song data");
      }
    } catch (error) {
      toast.error("Error occured");
    }
  };

  useEffect(() => {
    loadAlbumData();
    loadSongData();
  }, [id]);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("desc", desc);
      formData.append("album", album);

      if (image && typeof image !== "string") formData.append("image", image);
      if (song && typeof song !== "string") formData.append("audio", song);

      const response = await axios.put(
        `${url}/api/song/update/${id}`,
        formData
      );

      if (response.data.success) {
        toast.success("Song Updated");
        navigate("/list-song");
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      toast.error("Error occured");
    } finally {
      setLoading(false);
    }
  };

  return loading ? (
    <div className="grid place-items-center min-h-[80vh]">
      <div className="w-16 h-16 border-4 border-gray-400 border-t-green-800 rounded-full animate-spin"></div>
    </div>
  ) : (
    <form
      onSubmit={onSubmitHandler}
      className="flex flex-col items-start gap-8 text-gray-600"
    >
      <div className="flex gap-8">
        <div className="flex flex-col gap-4">
          <p>Upload New Song (optional)</p>
          <input
            onChange={(e) => setSong(e.target.files[0])}
            type="file"
            id="song"
            accept="audio/*"
            hidden
          />
          <label htmlFor="song">
            <img
              src={
                song && typeof song === "string"
                  ? assets.upload_added
                  : song
                  ? assets.upload_added
                  : assets.upload_song
              }
              className="w-24 cursor-pointer"
              alt=""
            />
          </label>
          {song && typeof song === "string" && (
            <audio controls className="mt-2 w-48">
              <source src={song} type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <p>Upload New Image (optional)</p>
          <input
            onChange={(e) => setImage(e.target.files[0])}
            type="file"
            id="image"
            accept="image/*"
            hidden
          />
          <label htmlFor="image">
            <img
              src={
                image && typeof image === "string"
                  ? image
                  : image
                  ? URL.createObjectURL(image)
                  : assets.upload_area
              }
              className="w-24 cursor-pointer"
              alt=""
            />
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <p>Song Name</p>
        <input
          onChange={(e) => setName(e.target.value)}
          value={name}
          className="bg-transparent outline-green-600 border-2 border-gray-400 p-2.5 w-[max(40vw, 250px)]"
          type="text"
          required
        />
      </div>

      <div className="flex flex-col gap-2.5">
        <p>Song Description</p>
        <input
          onChange={(e) => setDesc(e.target.value)}
          value={desc}
          className="bg-transparent outline-green-600 border-2 border-gray-400 p-2.5 w-[max(40vw, 250px)]"
          type="text"
          required
        />
      </div>

      <div className="flex flex-col gap-2.5">
        <p>Album</p>
        <select
          onChange={(e) => setAlbum(e.target.value)}
          value={album}
          className="bg-transparent outline-green-600 border-2 border-gray-400 p-2.5 w-[150px]"
        >
          <option value="none">None</option>
          {albumData.map((item) => (
            <option key={item._id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="text-base bg-black text-white py-2.5 px-14 cursor-pointer"
      >
        Update
      </button>
    </form>
  );
};

export default UpdateSong;
