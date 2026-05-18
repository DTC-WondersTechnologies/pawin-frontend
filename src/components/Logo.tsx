import React from 'react';
import { OptimizedImage } from '../utils/imageUtils';

interface LogoProps {
  className?: string;
}

//pawin logo
const Logo: React.FC<LogoProps> = ({ className }) => {
  return (
    <OptimizedImage
      src="https://res.cloudinary.com/dtrxfs1zd/image/upload/v1779142033/pawin_assets/pawin_logo_png.png"
      alt="PAWIN Logo"
      className={className}
      // Provide an approximate intrinsic size based on the logo's content
      // to help the browser with layout, even though CSS will override it.
      width={500}
      height={150}
    />
  );
};

export default Logo;
