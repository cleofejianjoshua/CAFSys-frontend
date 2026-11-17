import cafsysLogoImg from '../../assets/cafsys-logo.png'
import './BrandLogo.css'

export const BrandLogo = ({ size = 56, className = '' }) => {
  return (
    <div className={`cafsys-brand ${className}`}>
      <div className="cafsys-brand-icon-wrapper">
        <img
          src={cafsysLogoImg}
          alt="CAFSys Logo"
          width={size}
          height={size}
          className="cafsys-brand-img"
          style={{ width: `${size}px`, height: `${size}px`, objectFit: 'contain' }}
        />
      </div>

      <div className="cafsys-brand-text">
        <span className="cafsys-brand-title">CAFSys</span>
        <span className="cafsys-brand-subtitle">CCS ANONYMOUS FEEDBACK</span>
      </div>
    </div>
  )
}

export default BrandLogo
