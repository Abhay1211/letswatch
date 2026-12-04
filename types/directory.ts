export type Site = {
  name: string;
  url: string;
  logo?: string;
  enabled?: boolean;
  featured?: boolean;
  addedAt?: string;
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
