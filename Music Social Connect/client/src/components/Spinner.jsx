const Spinner = ({ full = false, size = 26, label = "Loading" }) => (
  <div className={`spinner-wrap ${full ? "spinner-wrap--full" : ""}`}>
    <span className="spinner" style={{ width: size, height: size }} aria-hidden />
    {label && <span className="spinner-label">{label}…</span>}
  </div>
);

export default Spinner;
