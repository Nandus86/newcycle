import DOMPurify from "isomorphic-dompurify";

const allowedTags = [
  "div",
  "p",
  "br",
  "strong",
  "b",
  "em",
  "u",
  "s",
  "sub",
  "sup",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "hr",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "code",
  "pre",
];

const allowedAttributes = [
  "class",
  "href",
  "title",
  "target",
  "src",
  "alt",
  "width",
  "height",
];

export function sanitizeRichText(html: string) {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: allowedTags,
    ALLOWED_ATTR: allowedAttributes,
  });
}
