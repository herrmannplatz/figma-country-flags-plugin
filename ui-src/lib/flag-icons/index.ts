import countryJSON from "flag-icons/country.json";

const flags = import.meta.glob<string>(
  "../../../node_modules/flag-icons/flags/*/*.svg",
  { query: "?flag", import: "default", eager: true },
);

const getFlag = (path: string) =>
  flags[`../../../node_modules/flag-icons/${path}`];

export type Ratio = "1x1" | "4x3";
export type Country = (typeof countries)[number];

export const countries = countryJSON.map((country) => ({
  ...country,
  flag_1x1: getFlag(country.flag_1x1),
  flag_4x3: getFlag(country.flag_4x3),
}));
