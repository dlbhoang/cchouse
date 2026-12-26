const VIETNAMESE_MOBILE_PATTERN =
  /^(?:03[2-9]|05[689]|07[06-9]|08[1-9]|09[0-9])[0-9]{7}$/;

export function normalizeVietnamesePhoneNumber(phone: string) {
  const trimmedPhone = phone.trim();
  if (!/^\+?[0-9][0-9\s().-]*$/.test(trimmedPhone)) {
    return "";
  }

  let digits = trimmedPhone.replace(/[\s().-]/g, "").replace(/^\+/, "");
  if (digits.startsWith("0084")) {
    digits = digits.slice(4);
  } else if (digits.startsWith("84")) {
    digits = digits.slice(2);
  }

  return digits.length === 9 ? `0${digits}` : digits;
}

export function isValidVietnameseMobileNumber(phone: string) {
  return VIETNAMESE_MOBILE_PATTERN.test(
    normalizeVietnamesePhoneNumber(phone),
  );
}

export function getValidVietnameseMobileNumbers(
  phones: readonly string[] | undefined,
) {
  return (phones ?? [])
    .map(normalizeVietnamesePhoneNumber)
    .filter((phone) => VIETNAMESE_MOBILE_PATTERN.test(phone));
}

export function findInvalidVietnameseMobileNumber(
  phones: readonly string[] | undefined,
) {
  return phones?.find((phone) => !isValidVietnameseMobileNumber(phone));
}
