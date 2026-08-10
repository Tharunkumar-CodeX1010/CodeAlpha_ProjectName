const SkeletonFeed = ({ count = 3 }) => (
  <div className="skeleton-feed">
    {Array.from({ length: count }).map((_, i) => (
      <div className="skeleton-card" key={i}>
        <div className="skeleton-row">
          <span className="skeleton skeleton--circle" />
          <div>
            <span className="skeleton skeleton--line" style={{ width: 140 }} />
            <span className="skeleton skeleton--line" style={{ width: 90 }} />
          </div>
        </div>
        <span className="skeleton skeleton--line" style={{ width: "90%" }} />
        <span className="skeleton skeleton--line" style={{ width: "70%" }} />
        <span className="skeleton skeleton--block" />
        <span className="skeleton skeleton--line" style={{ width: 180 }} />
      </div>
    ))}
  </div>
);

export default SkeletonFeed;
