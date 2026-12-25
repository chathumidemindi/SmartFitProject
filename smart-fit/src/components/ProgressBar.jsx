const ProgressBar = ({ value = 0 }) => {
  const safeValue = Math.round(Math.min(100, Math.max(0, value)));
  return (
    <div className="progress" role="img" aria-label={`Compatibility ${safeValue}%`}>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${safeValue}%` }} />
      </div>
      <span className="progress-label">Compatibility {safeValue}%</span>
    </div>
  );
};

export default ProgressBar;
