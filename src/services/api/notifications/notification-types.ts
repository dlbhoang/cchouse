import type { INotiResponse } from "./INoti";

export const BIRTHDAY_NOTIFICATION_PREFIX = "birthday:";

export function isBirthdayNotification(notification: INotiResponse) {
  return (
    notification.ReferenceId?.startsWith(BIRTHDAY_NOTIFICATION_PREFIX) === true ||
    notification.ReferenceId?.startsWith("birthday-") === true ||
    // Preserve the test notice created before birthday notifications had a type.
    notification.Title.startsWith("🎉 TEST SINH NHẬT")
  );
}

export type NotificationCategory = "review" | "leave" | "activity" | "warning" | "interaction";

export function getNotificationCategory(
  notification: Pick<INotiResponse, "Title" | "Description" | "ReferenceTypeName">,
): NotificationCategory {
  const referenceType = notification.ReferenceTypeName ?? "";

  if (referenceType === "LeaveRequest") return "leave";
  if (referenceType === "ReportSpam") return "warning";
  // API gửi loại này khi khách lưu tin; ReferenceId = "mã tin,mã khách".
  if (referenceType === "UserWebsiteAcc") return "interaction";
  if (["Feed", "Property", "Consignment", "ApartmentUnit"].includes(referenceType)) {
    return "review";
  }

  const normalizedText = `${notification.Title} ${notification.Description}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d");

  if (/(canh bao|bi bao cao|bao xau|bao cao vi pham|vi pham|spam|nghi ngo|khan cap|qua han|het han|su co he thong|loi he thong|ngung phan hoi|khong phan hoi|bat thuong|tang dot bien|that bai)/.test(normalizedText)) {
    return "warning";
  }

  return "activity";
}

export function notificationPlainText(value: string | null | undefined) {
  const html = value ?? "";
  if (typeof DOMParser !== "undefined") {
    const body = new DOMParser().parseFromString(html, "text/html").body;
    const collectText = (node: Node): string => {
      if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
      if (node.nodeType !== Node.ELEMENT_NODE) return "";

      const element = node as HTMLElement;
      if (element.tagName === "BR") return "\n";
      if (element.tagName === "IMG") return element.getAttribute("alt") ?? "";

      const content = Array.from(element.childNodes, collectText).join("");
      return /^(ADDRESS|ARTICLE|BLOCKQUOTE|DIV|H[1-6]|LI|OL|P|SECTION|UL)$/.test(
        element.tagName,
      )
        ? `\n${content}\n`
        : content;
    };

    return normalizeNotificationWhitespace(collectText(body));
  }

  const withAltText = html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<img\b[^>]*\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>/gi, " $1$2$3 ")
    .replace(/<img\b[^>]*>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(?:address|article|blockquote|div|h[1-6]|li|ol|p|section|ul)\b[^>]*>/gi, "\n")
    .replace(/<[^>]*>/g, "");

  return normalizeNotificationWhitespace(decodeNotificationEntities(withAltText));
}

const namedEntities: Record<string, string> = {
  Agrave: "À", Aacute: "Á", Acirc: "Â", Atilde: "Ã", Auml: "Ä",
  Egrave: "È", Eacute: "É", Ecirc: "Ê", Euml: "Ë",
  Igrave: "Ì", Iacute: "Í", Icirc: "Î", Iuml: "Ï",
  Ograve: "Ò", Oacute: "Ó", Ocirc: "Ô", Otilde: "Õ", Ouml: "Ö",
  Ugrave: "Ù", Uacute: "Ú", Ucirc: "Û", Uuml: "Ü",
  agrave: "à", aacute: "á", acirc: "â", atilde: "ã", auml: "ä",
  egrave: "è", eacute: "é", ecirc: "ê", euml: "ë",
  igrave: "ì", iacute: "í", icirc: "î", iuml: "ï",
  ograve: "ò", oacute: "ó", ocirc: "ô", otilde: "õ", ouml: "ö",
  ugrave: "ù", uacute: "ú", ucirc: "û", uuml: "ü",
  nbsp: " ", amp: "&", quot: "\"", apos: "'", lt: "<", gt: ">",
  copy: "©", reg: "®", ndash: "–", mdash: "—", hellip: "…",
};

function decodeNotificationEntities(value: string) {
  return value.replace(/&(#(?:x[0-9a-f]+|[0-9]+)|[a-z][a-z0-9]+);/gi, (entity, code: string) => {
    if (code[0] === "#") {
      const hexadecimal = code[1]?.toLowerCase() === "x";
      const number = Number.parseInt(code.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10);
      return Number.isFinite(number) && number >= 0 && number <= 0x10ffff
        ? String.fromCodePoint(number)
        : entity;
    }

    return namedEntities[code] ?? entity;
  });
}

function normalizeNotificationWhitespace(value: string) {
  return value
    .replace(/\u00a0/g, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}
