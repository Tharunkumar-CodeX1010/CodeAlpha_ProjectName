import { Disc3 } from "lucide-react";

const EmptyState = ({
  title,
  subtitle,
  icon: Icon = Disc3,
  children,
}) => (
  <div className="empty-state">
    <div className="empty-state__icon">
      <Icon size={28} strokeWidth={1.6} />
    </div>
    <h3 className="empty-state__title">{title}</h3>
    {subtitle && <p className="empty-state__subtitle">{subtitle}</p>}
    {children && <div className="empty-state__action">{children}</div>}
  </div>
);

export default EmptyState;
