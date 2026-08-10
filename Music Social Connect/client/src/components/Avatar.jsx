import { getInitials } from "../utils/helpers.js";

const Avatar = ({ src, name, size = 40, username }) => {
  return src ? (
    <img
      className="avatar"
      src={src}
      alt={name ? `${name}'s avatar` : "Avatar"}
      style={{ width: size, height: size }}
      loading="lazy"
    />
  ) : (
    <span
      className="avatar avatar--fallback"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {getInitials(name || username)}
    </span>
  );
};

export default Avatar;
