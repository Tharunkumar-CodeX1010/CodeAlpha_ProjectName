import { useState } from "react";
import Modal from "./Modal.jsx";

const CreateProjectModal = ({ onClose, onSubmit, loading }) => {
  const [form, setForm] = useState({ name: "", description: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErrors({ name: "Project name is required" });
      return;
    }
    onSubmit({ name: form.name.trim(), description: form.description.trim() });
  };

  return (
    <Modal title="Create Project" onClose={onClose}>
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label htmlFor="project-name">Project Name</label>
          <input
            id="project-name"
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Marketing Website"
            autoFocus
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="project-desc">Description</label>
          <textarea
            id="project-desc"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="What is this project about? (optional)"
            rows={3}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Create Project"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateProjectModal;
