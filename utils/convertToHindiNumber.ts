// utils/convertToHindiNumber.ts

export const convertToHindiNumber = (value: string | number) => {
  const hindiDigits = ["०","१","२","३","४","५","६","७","८","९"];

  return value
    .toString()
    .replace(/\d/g, (digit) => hindiDigits[Number(digit)]);
};