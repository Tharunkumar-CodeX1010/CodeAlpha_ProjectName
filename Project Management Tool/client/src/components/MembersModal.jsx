import { useState } from "react";
import { UserPlus, Trash2, Crown } from "lucide-react";
import Modal from "./Modal.jsx";
import { getInitials, getErrorMessage } from "../utils/helpers.js";

const MembersModal = ({
  project,
  allUsers,
  currentUserId,
  onClose,
  onAdd,
  onRemove,
}) => {
  const [selected, setSelected] = useState("");
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");

  const isOwner = project.owner._id === currentUserId;
  const memberIds = new Set(
    project.members.map((m) => m._id).concat(project.owner._id)
  );
  const otherMembers = project.members.filter(
    (m) => m._id !== project.owner._id
  );
  const availableUsers = allUsers.filter((u) => !memberIds.has(u._id));

  const handleAdd = async () => {
    if (!selected) return;
    setAdding(true);
    setError("");
    try {
      await onAdd(selected);
      setSelected("");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to add member"));
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (userId) => {
    setRemovingId(userId);
    setError("");
    try {
      await onRemove(userId);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to remove member"));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <Modal title="Project Members" onClose={onClose}>
      <div className="members-list">
        <div className="member-row">
          <div className="avatar">{getInitials(project.owner.name)}</div>
          <div className="member-info">
            <span className="member-name">
              {project.owner.name}{" "}
              <span className="owner-badge">
                <Crown size={12} /> Owner
              </span>
            </span>
            <span className="member-email">{project.owner.email}</span>
          </div>
        </div>

        {otherMembers.map((m) => (
          <div className="member-row" key={m._id}>
            <div className="avatar avatar-member">{getInitials(m.name)}</div>
            <div className="member-info">
              <span className="member-name">{m.name}</span>
              <span className="member-email">{m.email}</span>
            </div>
            {isOwner && m._id !== currentUserId && (
              <button
                className="icon-btn member-remove"
                onClick={() => handleRemove(m._id)}
                disabled={removingId === m._id}
                aria-label={`Remove ${m.name}`}
                title="Remove member"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        ))}
      </div>

      {isOwner && (
        <div className="member-add">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            aria-label="Select user to add"
          >
            <option value="">Select a user to add...</option>
            {availableUsers.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleAdd}
            disabled={!selected || adding}
          >
            <UserPlus size={15} /> {adding ? "Adding..." : "Add"}
          </button>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}
    </Modal>
  );
};

export default MembersModal;
