import {useState, type ReactNode} from 'react';

interface IllustrationImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallback: ReactNode;
  fallbackBg?: string;
}

export function IllustrationImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallback,
  fallbackBg = '#F6F1E9',
}: IllustrationImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center ${className}`}
        style={{backgroundColor: fallbackBg}}
      >
        {fallback}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`} style={{backgroundColor: fallbackBg}}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
