import React from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: string;
}

export function Avatar({ className, alt, fallback, onError, ...props }: AvatarProps) {
  const [imageFailed, setImageFailed] = React.useState(false);

  return imageFailed ? (
    <span
      role="img"
      aria-label={alt}
      className={cn(
        "relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-700 text-sm font-semibold text-slate-200",
        className
      )}
    >
      {fallback || alt?.charAt(0)}
    </span>
  ) : (
    <img
      {...props}
      alt={alt}
      onError={(event) => {
        setImageFailed(true);
        onError?.(event);
      }}
      className={cn("aspect-square h-full w-full rounded-full object-cover", className)}
    />
  );
}
