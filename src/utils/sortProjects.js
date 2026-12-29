/**
 * Parse a project order value into a positive finite number, or null if unset/invalid.
 */
export function toOrderNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : null;
}

/**
 * Compare two projects by an explicit order field (ascending, numbered before unnumbered),
 * then updatedAt (newest first), then numeric id, then id string compare.
 * NaN-safe for CMS-generated ids like 'proj_1730000000000' and for
 * invalid timestamps, so sort order is never left unspecified.
 */
function compareProjects(a, b, orderField) {
  const orderA = toOrderNumber(a?.[orderField]);
  const orderB = toOrderNumber(b?.[orderField]);
  if (orderA !== null && orderB !== null && orderA !== orderB) {
    return orderA - orderB;
  }
  if (orderA !== null && orderB === null) return -1;
  if (orderA === null && orderB !== null) return 1;

  if (a?.updatedAt && b?.updatedAt) {
    const dateA = new Date(a.updatedAt).getTime();
    const dateB = new Date(b.updatedAt).getTime();
    if (!Number.isNaN(dateA) && !Number.isNaN(dateB) && dateA !== dateB) {
      return dateB - dateA;
    }
  }
  const idA = Number(a?.id);
  const idB = Number(b?.id);
  if (!Number.isNaN(idA) && !Number.isNaN(idB) && idA !== idB) {
    return idA - idB;
  }
  return String(a?.id ?? '').localeCompare(String(b?.id ?? ''));
}

/**
 * Shared project ordering used by every page that lists projects.
 */
export default function sortProjects(list) {
  return [...list].sort((a, b) => compareProjects(a, b, 'displayOrder'));
}

/**
 * Hero slideshow ordering: honors explicit heroOrder numbers first.
 */
export function sortHeroProjects(list) {
  return [...list].sort((a, b) => compareProjects(a, b, 'heroOrder'));
}
