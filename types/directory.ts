export type SiteStatus = "trusted" | "new" | "down";

export type Site = {
  name: string;
  url: string;
  logo?: string;
  enabled?: boolean;
  featured?: boolean;
  addedAt?: string;
  status?: SiteStatus;
  tags?: string[];
};

export type Category = {
  name: string;
  sites: Site[];
};

export type Region = {
  id: string;
  name: string;
  flag: string;
};

export type FavoriteEntry = {
  name: string;
  url: string;
  logo?: string;
  categoryId: string;
  starredAt: number;
};

export function toCategoryId(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
