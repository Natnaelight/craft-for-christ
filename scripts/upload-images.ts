import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { prisma } from "../lib/prisma";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ROOT = path.join(process.cwd(), "product-images");
const IMAGE_FILE = /\.(jpe?g|png|webp)$/i;

// "Forest Green" -> "forest-green"
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

async function main() {
  if (!fs.existsSync(ROOT)) {
    throw new Error(
      `Folder not found: ${ROOT}. Create it and add one folder per product.`,
    );
  }

  const folders = fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  for (const slug of folders) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: { variants: { select: { color: true } } },
    });
    if (!product) {
      console.warn(`Skipping "${slug}": no product has that slug.`);
      continue;
    }

    // Map "forest-green" -> "Forest Green" for this product's real colors
    const colorBySlug = new Map<string, string>();
    for (const v of product.variants)
      colorBySlug.set(slugify(v.color), v.color);

    const files = fs
      .readdirSync(path.join(ROOT, slug))
      .filter((file) => IMAGE_FILE.test(file))
      .sort();

    const rows: {
      url: string;
      publicId: string;
      alt: string;
      color: string | null;
      position: number;
      productId: string;
    }[] = [];

    for (const [position, file] of files.entries()) {
      const base = file.replace(IMAGE_FILE, ""); // "sand-1" or "1"
      const prefix = /^(.+)-\d+$/.exec(base)?.[1]; // "sand" or undefined
      const color = prefix ? (colorBySlug.get(prefix) ?? null) : null;
      if (prefix && !color) {
        console.warn(
          `  "${file}": this product has no color "${prefix}", so the photo is shared.`,
        );
      }

      const result = await cloudinary.uploader.upload(
        path.join(ROOT, slug, file),
        {
          public_id: `craft-for-christ/products/${slug}/${base}`,
          overwrite: true,
          resource_type: "image",
        },
      );

      rows.push({
        url: result.secure_url,
        publicId: result.public_id,
        alt: color ? `${product.name} in ${color}` : product.name,
        color,
        position,
        productId: product.id,
      });
      console.log(
        `  uploaded ${file}${color ? ` (${color})` : " (all colors)"}`,
      );
    }

    // Replace this product's photo records in one all-or-nothing step
    await prisma.$transaction([
      prisma.productImage.deleteMany({ where: { productId: product.id } }),
      prisma.productImage.createMany({ data: rows }),
    ]);
    console.log(`${product.name}: ${rows.length} photo(s) saved.`);
  }
}

main()
  .catch((e) => {
    console.error("Upload failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
