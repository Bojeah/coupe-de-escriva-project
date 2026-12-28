const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "blockquote",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a",
  "span",
]);

function isSafeHref(href: string): boolean {
  const trimmed = href.trim().toLowerCase();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("/")
  );
}

export function sanitizePostHtml(rawHtml?: string): string {
  if (!rawHtml) return "";
  if (typeof DOMParser === "undefined") {
    return rawHtml.replace(/<[^>]*>/g, "");
  }

  const doc = new DOMParser().parseFromString(rawHtml, "text/html");

  const sanitizeNode = (node: Node): void => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        const tag = el.tagName.toLowerCase();

        if (!ALLOWED_TAGS.has(tag)) {
          el.remove();
          continue;
        }

        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase();
          if (tag === "a" && name === "href" && isSafeHref(attr.value)) {
            continue;
          }
          if (tag === "a" && name === "target" && attr.value === "_blank") {
            continue;
          }
          el.removeAttribute(attr.name);
        }

        if (tag === "a") {
          el.setAttribute("style", "color: #0F5EFE;");
          if (el.getAttribute("target") === "_blank") {
            el.setAttribute("rel", "noopener noreferrer");
          }
        }

        sanitizeNode(el);
      } else if (child.nodeType !== Node.TEXT_NODE) {
        child.parentNode?.removeChild(child);
      }
    }
  };

  sanitizeNode(doc.body);
  return doc.body.innerHTML;
}
