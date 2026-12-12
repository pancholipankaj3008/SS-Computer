export const slugify = (s = '') =>
  s.toString().toLowerCase().trim().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Returns a slug that is unique within Model (ignoring excludeId when editing)
export async function uniqueSlug(Model, name, excludeId) {
  const base = slugify(name) || 'item';
  let slug = base;
  let n = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Model.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  return slug;
}
