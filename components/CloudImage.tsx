"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

// Next.js calls this once for every width it wants (320, 640, 960...)
// and we return the Cloudinary address for that width.
function cloudinaryLoader({ src, width }: ImageLoaderProps) {
  if (!CLOUD_NAME) {
    throw new Error(
      "Missing NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME in the environment variables",
    );
  }
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/f_auto,q_auto,c_limit,w_${width}/${src}`;
}

type Props = Omit<ImageProps, "loader" | "src"> & { publicId: string };

export default function CloudImage({ publicId, ...rest }: Props) {
  return <Image loader={cloudinaryLoader} src={publicId} {...rest} />;
}
