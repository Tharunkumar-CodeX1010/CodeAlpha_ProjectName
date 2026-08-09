import { Loader2 } from "lucide-react";

const Spinner = ({ label }) => {
  return (
    <div className="spinner">
      <Loader2 className="spin" size={22} />
      {label && <span>{label}</span>}
    </div>
  );
};

export default Spinner;
