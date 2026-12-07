// The three kinds of organisation the site features, each with a short list of subkinds.
export const SUBKINDS = {
  command_base: ["command", "installation", "unit"],
  institution: ["university", "college", "lab", "nonprofit"],
  company: ["prime", "supplier", "startup", "services"],
} as const;

export type Kind = keyof typeof SUBKINDS;
export const KINDS = Object.keys(SUBKINDS) as [Kind, ...Kind[]];

export const CITIES = [
  "colorado-springs",
  "fountain",
  "security-widefield",
  "manitou-springs",
  "monument",
  "woodland-park",
  "cascade",
  "pueblo",
  "el-paso-county",
] as const;
export type City = (typeof CITIES)[number];

/** Each city as /guide/, /map/ and the Add-your-organisation form name it. El Paso County is for a place in none of the others (#239). */
export const CITY_LABEL: Record<City, string> = {
  "colorado-springs": "Colorado Springs",
  fountain: "Fountain",
  "security-widefield": "Security-Widefield",
  "manitou-springs": "Manitou Springs",
  monument: "Monument",
  "woodland-park": "Woodland Park",
  cascade: "Cascade",
  pueblo: "Pueblo",
  "el-paso-county": "El Paso County",
};

export const AREAS = ["loop", "nearby"] as const;
export const PRECISIONS = ["point", "campus", "city"] as const;
export const STATUSES = ["active", "moved", "closed"] as const;
