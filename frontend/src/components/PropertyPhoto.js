import React, { useState } from 'react';

export default function PropertyPhoto({ src, alt, loading = 'lazy' }) {
  // A gallery slot can switch photos before the next image has loaded.
  const [portraitSrc, setPortraitSrc] = useState(null);
  const portrait = Boolean(src && portraitSrc === src);

  return (
    <span
      className="estate-photo-preview"
      data-portrait={portrait || undefined}
      style={portrait ? { '--photo-background': `url("${src}")` } : undefined}
    >
      <img
        key={src}
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={({ currentTarget: image }) => {
          setPortraitSrc(image.naturalHeight > image.naturalWidth ? src : null);
        }}
      />
    </span>
  );
}
