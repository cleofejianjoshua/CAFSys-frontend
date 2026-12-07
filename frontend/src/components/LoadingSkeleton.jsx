import './LoadingSkeleton.css'

const LoadingSkeleton = ({ className = '' }) => (
  <span className={`loading-skeleton ${className}`.trim()} aria-hidden="true" />
)

export default LoadingSkeleton
