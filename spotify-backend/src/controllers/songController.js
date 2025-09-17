import { v2 as cloudinary } from "cloudinary";
import songModel from "../models/songModel.js";

const addSong = async (req, res) => {
  try {
    const name = req.body.name;
    const desc = req.body.desc;
    const album = req.body.album;
    const lyrics = req.body.lyrics ? JSON.parse(req.body.lyrics) : [];
    const audioFile = req.files.audio[0];
    const imageFile = req.files.image[0];
    const audioUpload = await cloudinary.uploader.upload(audioFile.path, {
      resource_type: "video",
    });
    const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
      resource_type: "image",
    });
    const duration = `${Math.floor(audioUpload.duration / 60)}:${Math.floor(
      audioUpload.duration % 60
    )}`;

    const songData = {
      name,
      desc,
      album,
      image: imageUpload.secure_url,
      file: audioUpload.secure_url,
      duration,
      lyrics,
    };
    const song = songModel(songData);
    await song.save();
    res.json({ success: true, message: "Song Added" });
  } catch (error) {
    res.json({ success: false });
  }
};

const listSong = async (req, res) => {
  try {
    const allSongs = await songModel.find({});
    res.json({ success: true, songs: allSongs });
  } catch (error) {
    res.json({ success: false });
  }
};

const getSongById = async (req, res) => {
  try {
    const song = await songModel.findById(req.params.id);
    if (!song) {
      return res.json({ success: false, message: "Song not found" });
    }
    res.json({ success: true, song });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: "An error occurred" });
  }
};

const updateSong = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, desc, album } = req.body;

    const song = await songModel.findById(id);
    if (!song) {
      return res.json({ success: false, message: "Song not found" });
    }

    if (name) song.name = name;
    if (desc) song.desc = desc;
    if (album) song.album = album;

    if (req.files?.image?.[0]) {
      const imageUpload = await cloudinary.uploader.upload(
        req.files.image[0].path,
        { resource_type: "image" }
      );
      song.image = imageUpload.secure_url;
    }

    if (req.files?.audio?.[0]) {
      const audioUpload = await cloudinary.uploader.upload(
        req.files.audio[0].path,
        { resource_type: "video" }
      );
      const duration = `${Math.floor(audioUpload.duration / 60)}:${Math.floor(
        audioUpload.duration % 60
      )}`;
      song.file = audioUpload.secure_url;
      song.duration = duration;
    }

    await song.save();
    res.json({ success: true, message: "Song updated" });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: "An error occurred" });
  }
};

const removeSong = async (req, res) => {
  try {
    await songModel.findByIdAndDelete(req.body.id);
    res.json({ success: true, message: "Song removed" });
  } catch (error) {
    res.json({ success: false });
  }
};

const getLyrics = async (req, res) => {
  try {
    const { id } = req.params;
    const song = await songModel.findById(id).select("lyrics");
    if (!song)
      return res
        .status(404)
        .json({ success: false, message: "Song not found" });

    res.json({ success: true, lyrics: song.lyrics });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const updateLyrics = async (req, res) => {
  try {
    const { id, lyrics } = req.body;
    const song = await songModel.findById(id);
    if (!song) return res.json({ success: false, message: "Song not found" });

    song.lyrics = lyrics; // lyrics là array [{time, text}]
    await song.save();

    res.json({ success: true, message: "Lyrics updated" });
  } catch (error) {
    res.json({ success: false, message: "An error occurred" });
  }
};

export {
  addSong,
  listSong,
  getSongById,
  updateSong,
  removeSong,
  getLyrics,
  updateLyrics,
};
