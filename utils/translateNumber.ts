import i18n from "./i18n";
import { convertToHindiNumber } from "./convertToHindiNumber";

export const formatNumberByLang = (value: string | number) => {
  if (i18n.language === "hi") {
    return convertToHindiNumber(value);
  }
  return value;
};