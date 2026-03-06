import slugify from "slugify";

export async function makeUniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const baseSlug = slugify.default(base, {
    lower: true,
    strict: true,
    trim: true,
  });

  let slug = baseSlug;
  let counter = 1;

  while (await exists(slug)) {
    counter++;
    slug = `${baseSlug}-${counter}`;
  }

  return slug;
}
