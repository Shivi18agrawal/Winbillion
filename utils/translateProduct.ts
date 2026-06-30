// translateProduct.ts

import i18n from "./i18n";
import { productTranslations } from "./productTranslations";

export const translateProductName = (name: string) => {
  const lang = i18n.language as "en" | "hi";

  if (!name) return name;

  return name
    .toLowerCase()
    .split(" ")
    .map(word => productTranslations[word]?.[lang] || word)
    .join(" ");
};