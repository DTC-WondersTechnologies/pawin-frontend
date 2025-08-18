import React from 'react';
import { pawinLogoUrl } from './logo-image';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className }) => {
  return (
    <img
      src={pawinLogoUrl}
      alt="PAWIN Logo"
      className={className}
      // Provide an approximate intrinsic size based on the logo's content
      // to help the browser with layout, even though CSS will override it.
      width="400" 
      height="105"
    />
  );
};

export default Logo;
