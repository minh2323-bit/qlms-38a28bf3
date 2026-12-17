import type { SharedMaterial } from "./department";

export type MaterialFilters = {
  q?: string; author?: string; grade?: string; subject?: string; types?: string;
  from?: string; to?: string; sort?: string; direction?: string;
};

export function sharedDateIso(date: string) {
  const [day, month, year] = date.split("/");
  return day && month && year ? `${year}-${month}-${day}` : "";
}

export function filterDepartmentMaterials(materials: SharedMaterial[], filters: MaterialFilters) {
  const types = filters.types?.split("|").filter(Boolean) ?? [];
  const result = materials.filter((m) => {
    const date = sharedDateIso(m.sharedAt);
    return (!filters.q || m.name.toLocaleLowerCase("vi").includes(filters.q.trim().toLocaleLowerCase("vi"))) &&
      (!filters.author || `${m.sharedBy} ${m.school}`.toLocaleLowerCase("vi").includes(filters.author.trim().toLocaleLowerCase("vi"))) &&
      (!filters.grade || m.grade === filters.grade) && (!filters.subject || m.subject === filters.subject) &&
      (types.length === 0 || types.includes(m.type)) &&
      (!filters.from || date >= filters.from) && (!filters.to || date <= filters.to);
  });
  if (!filters.sort) return result;
  const field = filters.sort;
  return result.sort((a, b) => {
    const value = (m: SharedMaterial) => field === "sharedAt" ? sharedDateIso(m.sharedAt)
      : field === "grade" ? m.grade : field === "subject" ? m.subject : m.name;
    return value(a).localeCompare(value(b), "vi", { numeric: true }) * (filters.direction === "desc" ? -1 : 1);
  });
}