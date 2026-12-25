import React, { useEffect, useRef, useState } from 'react';

export default function PropertyPhoto({ src, alt, loading = 'lazy', portrait }) {
  const [measured, setMeasured] = useState(null);
  const vertical = portrait ?? (measured?.src === src ? measured.portrait : undefined);

  return (
    <span className="estate-photo-preview" data-portrait={vertical}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={loading === 'lazy' ? 'async' : 'sync'}
        onLoad={({ currentTarget: image }) => {
          if (portrait === undefined) {
            setMeasured({ src, portrait: image.naturalHeight > image.naturalWidth });
          }
        }}
      />
    </span>
  );
}

export function GalleryThumbnail({ src, index, selected, onSelect, onReady, onFailure }) {
  const image = useRef(null);
  const [portrait, setPortrait] = useState(null);

  useEffect(() => {
    if (!selected || portrait === null) return;
    // Keep the previous frame on screen while this exact thumbnail decodes.
    const photo = image.current;
    let cancelled = false;
    const show = () => {
      if (!cancelled) onReady({ index, src, portrait });
    };
    if (photo.decode) photo.decode().then(show, show);
    else show();
    return () => { cancelled = true; };
  }, [selected, portrait, index, src, onReady]);

  return (
    <button
      type="button"
      className="estate-thumbnail"
      data-portrait={portrait}
      aria-label={`Фото ${index + 1}`}
      aria-pressed={selected}
      onClick={() => onSelect(index)}
    >
      <img
        ref={image}
        src={src}
        alt=""
        loading={selected ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={({ currentTarget: photo }) => setPortrait(photo.naturalHeight > photo.naturalWidth)}
        onError={() => onFailure(src)}
      />
    </button>
  );
}
