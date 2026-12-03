import Image from "next/image";

type MediaSlotProps = {
  present: boolean;
  src: string;
  alt: string;
  sizes: string;
  hint: string;
  priority?: boolean;
  className?: string;
};

/** Editorial image frame with graceful placeholder when the asset is missing. */
export function MediaSlot({
  present,
  src,
  alt,
  sizes,
  hint,
  priority = false,
  className = "",
}: MediaSlotProps) {
  return (
    <div
      className={`media-slot ${className}${present ? "" : " is-empty"}`.trim()}
      data-missing={present ? undefined : "true"}
    >
      {present ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="media-slot-img"
          priority={priority}
        />
      ) : (
        <span className="media-slot-fallback">{hint}</span>
      )}
    </div>
  );
}
