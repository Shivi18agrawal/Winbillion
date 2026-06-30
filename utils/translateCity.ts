import i18n from "./i18n";
import { cityTranslations } from "./cityTranslations";

export const translateCity = (city: string) => {
  const lang = i18n.language as "en" | "hi";

  if (!city) return city;

  return (
    cityTranslations[city.toLowerCase()]?.[lang] ||
    city
  );
};