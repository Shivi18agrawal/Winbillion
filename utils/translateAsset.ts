// translateAsset.ts

import i18n from "./i18n";
import { assetTranslations } from "./assetTranslations";

export const translateAsset = (symbol: string, fallback?: string) => {
  const lang = i18n.language;

  return (
    assetTranslations[symbol]?.[lang as "en" | "hi"] ||
    fallback ||
    symbol
  );
};