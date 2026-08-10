import { useState, useRef } from "react";
import { Upload, Music2, X } from "lucide-react";
import Modal from "./Modal.jsx";
import Avatar from "./Avatar.jsx";
import userService from "../services/userService.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const GENRES = [
  "Lo-Fi", "Rock", "Hip-Hop", "Indian", "Indie",
  "Classical", "Pop", "Jazz", "Synthwave",
];

const ProfileEditModal = ({ profile, onClose, onSaved }) => {
  const { refreshUser } = useAuth();
  const { toast } = useToast();
  const fileRef = useRef(null);
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio || "");
  const [interests, setInterests] = useState(profile.musicInterests || []);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(profile.profileImage);
  const [busy, setBusy] = useState(false);

  const toggleGenre = (g) =>
    setInterests((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );

  const pickImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast("Image must be under 5MB", "error");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await userService.updateProfile({ name, bio, musicInterests: interests });
      if (imageFile) {
        await userService.uploadProfileImage(imageFile);
      }
      const updated = await userService.getProfile(profile.username);
      await refreshUser();
      onSaved(updated.user);
    } catch (err) {
      toast(err?.response?.data?.message || "Unable to update profile", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Edit profile" onClose={onClose} size="md">
      <form onSubmit={submit} className="form">
        <div className="field profile-edit__avatar">
          <button
            type="button"
            className="profile-edit__avatar-btn"
            onClick={() => fileRef.current?.click()}
          >
            <Avatar src={imagePreview} name={name} size={88} />
            <span className="profile-edit__avatar-badge">
              <Upload size={14} />
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={pickImage}
          />
          <span className="profile-edit__hint">Tap the image to change it</span>
        </div>

        <label className="field">
          <span>Name</span>
          <input
            type="text"
            className="input"
            value={name}
            required
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label className="field">
          <span>Bio</span>
          <textarea
            className="input input--area"
            rows={3}
            value={bio}
            maxLength={200}
            placeholder="A line about your sound…"
            onChange={(e) => setBio(e.target.value)}
          />
        </label>

        <div className="field">
          <span>
            <Music2 size={13} /> Music interests
          </span>
          <div className="genre-picker">
            {GENRES.map((g) => (
              <button
                key={g}
                type="button"
                className={`chip ${interests.includes(g) ? "chip--active" : ""}`}
                onClick={() => toggleGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row">
          <button
            className="btn btn--ghost"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="btn btn--primary" type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProfileEditModal;
