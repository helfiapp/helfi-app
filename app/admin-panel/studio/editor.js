import { inboxHtml, inboxModes, inboxAdvice } from "./inbox";
// Portable email editor, adapted for the Helfi admin host. Source package v0.1.0 (2026-12-15).
// Host bridge and upload policy are implemented in Designer.tsx. This module never sends messages.
/*!
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

*/
// packages/email-editor/src/lib/email-benefit-icons.ts
var BENEFIT_ICON_OPTIONS = [
  {
    "key": "tick",
    "label": "Green tick",
    "path": "/email-editor/benefit-tick-9c2e404fff14cb98.png"
  },
  {
    "key": "dollar",
    "label": "Dollar sign",
    "path": "/email-editor/benefit-icon-dollar-984bcfacd5d51ab2.png"
  },
  {
    "key": "pound",
    "label": "Pound sign",
    "path": "/email-editor/benefit-icon-pound-1e83da48733c2e9e.png"
  },
  {
    "key": "euro",
    "label": "Euro sign",
    "path": "/email-editor/benefit-icon-euro-adfcefb4622fc95f.png"
  },
  {
    "key": "star",
    "label": "Star",
    "path": "/email-editor/benefit-icon-star-966773f11db4a1b4.png"
  },
  {
    "key": "heart",
    "label": "Heart",
    "path": "/email-editor/benefit-icon-heart-8a237fe4829a32c4.png"
  },
  {
    "key": "plus",
    "label": "Plus",
    "path": "/email-editor/benefit-icon-plus-efe7e3d82881d434.png"
  },
  {
    "key": "arrow",
    "label": "Arrow",
    "path": "/email-editor/benefit-icon-arrow-276117032d1c8af0.png"
  },
  {
    "key": "calendar",
    "label": "Calendar",
    "path": "/email-editor/benefit-icon-calendar-7c5cd2f3ca0e8014.png"
  },
  {
    "key": "clock",
    "label": "Clock",
    "path": "/email-editor/benefit-icon-clock-21a14551b11dcfb9.png"
  },
  {
    "key": "phone",
    "label": "Phone",
    "path": "/email-editor/benefit-icon-phone-d281edaad7a3681b.png"
  },
  {
    "key": "envelope",
    "label": "Envelope",
    "path": "/email-editor/benefit-icon-envelope-646db00f6dcc81a1.png"
  },
  {
    "key": "globe",
    "label": "Globe",
    "path": "/email-editor/benefit-icon-globe-a21b38bed92aee57.png"
  },
  {
    "key": "music",
    "label": "Music note",
    "path": "/email-editor/benefit-icon-music-16067c2ea46879ac.png"
  },
  {
    "key": "piano",
    "label": "Piano keys",
    "path": "/email-editor/benefit-icon-piano-9bd0c74459df1928.png"
  },
  {
    "key": "shield",
    "label": "Shield",
    "path": "/email-editor/benefit-icon-shield-9833320d961843e0.png"
  },
  {
    "key": "gift",
    "label": "Gift",
    "path": "/email-editor/benefit-icon-gift-e138b400083e84d1.png"
  },
  { key: "review", label: "Review details", path: "/email-editor/benefit-icon-review-98c7bd6f57a0a520.png" },
  { key: "entry", label: "Suggested entry", path: "/email-editor/benefit-icon-entry-4a525c264ca460f8.png" },
  { key: "locations", label: "Multiple locations", path: "/email-editor/benefit-icon-locations-d1cad11c04ad7ff2.png" },
  { key: "devices", label: "Phone and computer", path: "/email-editor/benefit-icon-devices-fdf5a28da6d26340.png" },
  {
    "key": "none",
    "label": "No icon",
    "path": ""
  }
];

// packages/email-editor/src/lib/email-benefit-glyphs.ts
var BENEFIT_GLYPHS = {
  "tick": {
    "path": "/email-editor/benefit-glyph-tick-ee9ec091a6a6762e.png",
    "darkPath": "/email-editor/benefit-glyph-tick-navy-ee963cd181e6c7b9.png",
    "background": "#179b68"
  },
  "dollar": {
    "path": "/email-editor/benefit-glyph-dollar-4bbb4f5996f86251.png",
    "darkPath": "/email-editor/benefit-glyph-dollar-navy-714ea2f4f0c816ff.png",
    "background": "#18845b"
  },
  "pound": {
    "path": "/email-editor/benefit-glyph-pound-5cbc2459502f6563.png",
    "darkPath": "/email-editor/benefit-glyph-pound-navy-daf1bead6b56b25c.png",
    "background": "#18845b"
  },
  "euro": {
    "path": "/email-editor/benefit-glyph-euro-155d42d8dfa9cdf2.png",
    "darkPath": "/email-editor/benefit-glyph-euro-navy-d849762b62df0ca8.png",
    "background": "#18845b"
  },
  "star": {
    "path": "/email-editor/benefit-glyph-star-706a98e19c0d7e63.png",
    "darkPath": "/email-editor/benefit-glyph-star-navy-06612b1fa6bbea7f.png",
    "background": "#267245"
  },
  "heart": {
    "path": "/email-editor/benefit-glyph-heart-31acda95cd2e7223.png",
    "darkPath": "/email-editor/benefit-glyph-heart-navy-1deec1b0d87b0663.png",
    "background": "#c4435b"
  },
  "plus": {
    "path": "/email-editor/benefit-glyph-plus-3d7cf962706d110e.png",
    "darkPath": "/email-editor/benefit-glyph-plus-navy-a44325948656e007.png",
    "background": "#267245"
  },
  "arrow": {
    "path": "/email-editor/benefit-glyph-arrow-7a011d704ce02295.png",
    "darkPath": "/email-editor/benefit-glyph-arrow-navy-2d541bc3545f6da9.png",
    "background": "#267245"
  },
  "calendar": {
    "path": "/email-editor/benefit-glyph-calendar-ae4a9bfb4e893873.png",
    "darkPath": "/email-editor/benefit-glyph-calendar-navy-34e7f70cc8ca8e7f.png",
    "background": "#267245"
  },
  "clock": {
    "path": "/email-editor/benefit-glyph-clock-d2e49bede02c7566.png",
    "darkPath": "/email-editor/benefit-glyph-clock-navy-25af86c3dee52223.png",
    "background": "#267245"
  },
  "phone": {
    "path": "/email-editor/benefit-glyph-phone-9e1866d62affbf2c.png",
    "darkPath": "/email-editor/benefit-glyph-phone-navy-6c0176e413327379.png",
    "background": "#267245"
  },
  "envelope": {
    "path": "/email-editor/benefit-glyph-envelope-4060d053fc1012a1.png",
    "darkPath": "/email-editor/benefit-glyph-envelope-navy-a086aefc3725b5fc.png",
    "background": "#267245"
  },
  "globe": {
    "path": "/email-editor/benefit-glyph-globe-256ef32a3e0a96b8.png",
    "darkPath": "/email-editor/benefit-glyph-globe-navy-f6e78609745d69b7.png",
    "background": "#267245"
  },
  "music": {
    "path": "/email-editor/benefit-glyph-music-a2de1d41b1d2c854.png",
    "darkPath": "/email-editor/benefit-glyph-music-navy-1b9e58fb77764785.png",
    "background": "#267245"
  },
  "piano": {
    "path": "/email-editor/benefit-glyph-piano-4375f25cc69ba2ef.png",
    "darkPath": "/email-editor/benefit-glyph-piano-navy-abca0eab101c3e80.png",
    "background": "#267245"
  },
  "shield": {
    "path": "/email-editor/benefit-glyph-shield-9d95ceb488073b1a.png",
    "darkPath": "/email-editor/benefit-glyph-shield-navy-f7dbda983fa716a6.png",
    "background": "#18845b"
  },
  "gift": {
    "path": "/email-editor/benefit-glyph-gift-f4cf390e5c926885.png",
    "darkPath": "/email-editor/benefit-glyph-gift-navy-6df04544a7b1668d.png",
    "background": "#267245"
  },
  "review": {
    "path": "/email-editor/benefit-glyph-review-645b584e1ee40930.png",
    "darkPath": "/email-editor/benefit-glyph-review-navy-1793c02d4a659ec1.png",
    "background": "#267245"
  },
  "entry": {
    "path": "/email-editor/benefit-glyph-entry-b9226b38ca7292ad.png",
    "darkPath": "/email-editor/benefit-glyph-entry-navy-947717dafd133142.png",
    "background": "#267245"
  },
  "locations": {
    "path": "/email-editor/benefit-glyph-locations-5cc221ae3739f8cf.png",
    "darkPath": "/email-editor/benefit-glyph-locations-navy-866a5f9bb7010e2c.png",
    "background": "#267245"
  },
  "devices": {
    "path": "/email-editor/benefit-glyph-devices-4224c9e1d8c7dd5a.png",
    "darkPath": "/email-editor/benefit-glyph-devices-navy-51bfc139c4ce1b57.png",
    "background": "#267245"
  }
};

// packages/email-editor/src/lib/email-benefits-list.ts
var DEFAULT_BENEFIT_ICON_PADDING = 20;
var BENEFIT_FONTS = ["Arial, sans-serif", "Helvetica, sans-serif", "Verdana, sans-serif", "Georgia, serif", "Times New Roman, serif", "Tahoma, sans-serif", "Trebuchet MS, sans-serif"];
var cleanStyle = (value) => ({
  ...typeof value?.bold === "boolean" ? { bold: value.bold } : {},
  ...typeof value?.italic === "boolean" ? { italic: value.italic } : {},
  ...typeof value?.underline === "boolean" ? { underline: value.underline } : {},
  .../^#[0-9a-f]{6}$/i.test(value?.color || "") ? { color: value.color } : {},
  ...BENEFIT_FONTS.includes(value?.fontFamily || "") ? { fontFamily: value.fontFamily } : {},
  ...Number.isFinite(value?.fontSize) ? { fontSize: Math.max(1, Math.min(40, Number(value.fontSize))) } : {}
});
var textStyles = (text, formats = []) => {
  const styles = Array.from({ length: Math.min(400, text.length) }, () => ({}));
  for (const format of Array.isArray(formats) ? formats.slice(0, 400) : []) {
    if (!Number.isInteger(format?.start) || !Number.isInteger(format?.end)) continue;
    const style = cleanStyle(format.style);
    for (let i = Math.max(0, format.start); i < Math.min(styles.length, format.end); i++) styles[i] = { ...styles[i], ...style };
  }
  return styles;
};
var compactStyles = (styles) => {
  const formats = [];
  styles.forEach((style, i) => {
    if (!Object.keys(style).length) return;
    const previous = formats.at(-1);
    if (previous?.end === i && JSON.stringify(previous.style) === JSON.stringify(style)) previous.end++;
    else formats.push({ start: i, end: i + 1, style });
  });
  return formats;
};
var formatBenefitText = (text, formats = [], start, end, patch) => {
  const styles = textStyles(text, formats), from = Math.max(0, Math.min(text.length, start)), to = Math.max(from, Math.min(text.length, end));
  for (let i = from; i < to; i++) styles[i] = patch === null ? {} : { ...styles[i], ...cleanStyle(patch) };
  return compactStyles(styles);
};
var benefitSelectionStyle = (text, formats = [], start, end) => {
  const styles = textStyles(text, formats).slice(start, end);
  const first = styles[0] || {};
  return Object.fromEntries(Object.entries(first).filter(([key, value]) => styles.every((style) => style[key] === value)));
};
var editBenefitText = (before, after, formats = []) => {
  let prefix = 0, suffix = 0;
  while (prefix < Math.min(before.length, after.length) && before[prefix] === after[prefix]) prefix++;
  while (suffix < before.length - prefix && suffix < after.length - prefix && before[before.length - 1 - suffix] === after[after.length - 1 - suffix]) suffix++;
  const styles = textStyles(before, formats), inserted = after.length - prefix - suffix;
  const inherited = styles[prefix] || styles[prefix - 1] || {};
  return compactStyles([...styles.slice(0, prefix), ...Array.from({ length: inserted }, () => ({ ...inherited })), ...styles.slice(before.length - suffix)]);
};
var BENEFITS_TICK_PATH = "/email-editor/benefit-tick-9c2e404fff14cb98.png";
var getBenefitIconUrl = (value, index, iconOrigin) => {
  const choice = BENEFIT_ICON_OPTIONS.find((option) => option.key === value.itemIcons?.[index]);
  if (!choice) return /^https?:\/\//i.test(value.iconUrl || "") ? value.iconUrl : "";
  if (!choice.path) return "";
  const origin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(value.iconUrl) ? new URL(value.iconUrl).origin : "https://helfi.ai";
  return (iconOrigin ? new URL(iconOrigin).origin : origin) + choice.path;
};
var escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var normaliseIconAppearance = (appearance) => ({
  padding: Number.isFinite(appearance.padding) ? Math.round(Math.max(15, Math.min(34, appearance.padding))) : DEFAULT_BENEFIT_ICON_PADDING,
  .../^#[0-9a-f]{6}$/i.test(appearance.background || "") ? { background: appearance.background } : {}
});
function darkGlyphIsMoreReadable(background) {
  const [r, g, b] = [1, 3, 5].map((offset) => {
    const channel = parseInt(background.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.22;
}
function buildBenefitIconHtml(list, index, size, iconOrigin, picker = false) {
  const original = getBenefitIconUrl(list, index, iconOrigin);
  if (!original) return "";
  const image = (url, width2) => `<img src="${escape(url)}" alt="" width="${width2}" height="${width2}" style="display:block; width:${width2}px; min-width:${width2}px; max-width:none; height:${width2}px; border:0;">`;
  const originalImage = image(original, size);
  if (!list.iconAppearance) return originalImage;
  const icon = BENEFIT_ICON_OPTIONS.find((option) => option.path && original.endsWith(option.path));
  if (!icon || icon.key === "none") return originalImage;
  const glyph = BENEFIT_GLYPHS[icon.key];
  const appearance = normaliseIconAppearance(list.iconAppearance);
  const background = appearance.background || glyph.background;
  const path = darkGlyphIsMoreReadable(background) ? glyph.darkPath : glyph.path;
  const width = Math.max(1, Math.round(size * (1 - 2 * appearance.padding / 100)));
  const circle = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="${size}" style="width:${size}px; border-collapse:separate;"><tr><td width="${size}" height="${size}" align="center" valign="middle" bgcolor="${background}" style="width:${size}px; height:${size}px; padding:0; background-color:${background}; border-radius:50%; line-height:0;">${image(new URL(path, original).href, width)}</td></tr></table>`;
  return picker ? circle : `<!--[if mso]>${originalImage}<![endif]--><!--[if !mso]><!-- -->${circle}<!--<![endif]-->`;
}
var normaliseBenefitsList = (value) => ({
  items: (Array.isArray(value.items) && value.items.length ? value.items : ["Add a benefit"]).slice(0, 20).map((item) => String(item).slice(0, 400)),
  ...value.itemFormats ? { itemFormats: (Array.isArray(value.items) && value.items.length ? value.items : ["Add a benefit"]).slice(0, 20).map((item, i) => compactStyles(textStyles(String(item), value.itemFormats?.[i]))) } : {},
  ...value.itemIcons ? { itemIcons: (Array.isArray(value.items) && value.items.length ? value.items : ["Add a benefit"]).slice(0, 20).map((_, i) => BENEFIT_ICON_OPTIONS.some((option) => option.key === value.itemIcons?.[i]) ? value.itemIcons[i] : "") } : {},
  iconUrl: /^https?:\/\//i.test(value.iconUrl || "") ? value.iconUrl : "",
  iconSize: Math.max(1, Math.min(32, Number(value.iconSize) || 20)),
  iconGap: Math.max(0, Math.min(24, Number.isFinite(value.iconGap) ? Number(value.iconGap) : 10)),
  rowGap: Math.max(0, Math.min(48, Number.isFinite(value.rowGap) ? Number(value.rowGap) : 18)),
  ...value.iconAppearance === null ? { iconAppearance: null } : value.iconAppearance && typeof value.iconAppearance === "object" ? { iconAppearance: normaliseIconAppearance(value.iconAppearance) } : {}
});
var buildBenefitTextHtml = (text, formats = []) => {
  const styles = textStyles(text, formats);
  let html = "", start = 0;
  while (start < text.length) {
    const style = styles[start] || {};
    let end = start + 1;
    while (end < text.length && JSON.stringify(styles[end] || {}) === JSON.stringify(style)) end++;
    const css = [style.bold !== void 0 ? `font-weight:${style.bold ? "bold" : "normal"}` : "", style.italic !== void 0 ? `font-style:${style.italic ? "italic" : "normal"}` : "", style.underline !== void 0 ? `text-decoration:${style.underline ? "underline" : "none"}` : "", style.color ? `color:${style.color}` : "", style.fontFamily ? `font-family:${style.fontFamily}` : "", style.fontSize ? `font-size:${style.fontSize}px` : ""].filter(Boolean).join(";");
    const words = escape(text.slice(start, end)).replace(/\n/g, "<br/>");
    html += css ? `<span style="${escape(css)}">${words}</span>` : words;
    start = end;
  }
  return html;
};
var buildBenefitsListHtml = (value, style, iconOrigin) => {
  const list = normaliseBenefitsList(value), size = list.iconSize, gap = list.iconGap, rowGap = list.rowGap;
  const fontSize = Math.max(1, Math.min(40, Number(style.fontSize) || 17)), lineHeight = Math.max(1, Math.min(2, Number(style.lineHeight) || 1.45));
  const textWidth = Math.max(20, style.width - size - gap);
  const rows = list.items.map((item, index) => {
    const icon = buildBenefitIconHtml(list, index, size, iconOrigin), iconWidth = icon ? size + gap : 0;
    return `<tr><td style="padding:0 0 ${index === list.items.length - 1 ? 0 : rowGap}px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%; border-collapse:collapse;"><tr><td width="${iconWidth}" valign="top" style="width:${iconWidth}px; padding:2px 0 0 0;">${icon}</td><td width="${icon ? textWidth : style.width}" valign="top" style="width:${icon ? textWidth : style.width}px; padding:0; text-align:left; font-family:${escape(style.fontFamily || "Arial, sans-serif")}; font-size:${fontSize}px; font-weight:${escape(style.fontWeight || "normal")};${style.fontStyle ? ` font-style:${style.fontStyle === "italic" ? "italic" : "normal"};` : ""}${style.textDecoration ? ` text-decoration:${style.textDecoration === "underline" ? "underline" : "none"};` : ""} color:${escape(style.color || "#526675")}; line-height:${lineHeight}; overflow-wrap:anywhere; word-break:break-word;">${buildBenefitTextHtml(item, list.itemFormats?.[index])}</td></tr></table></td></tr>`;
  }).join("");
  return `<table class="email-benefits-list" role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%; border-collapse:collapse; margin:0;">${rows}</table>`;
};
var estimateBenefitsListHeight = (value, style) => {
  const list = normaliseBenefitsList(value), fontSize = Math.max(Number(style.fontSize) || 17, ...list.itemFormats?.flat().map((format) => format.style.fontSize || 0) || []), lineHeight = Number(style.lineHeight) || 1.45;
  const chars = Math.max(1, Math.floor((style.width - list.iconSize - list.iconGap) / (fontSize * 0.54)));
  return Math.ceil(list.items.reduce((height, item) => height + Math.max(list.iconSize + 2, item.split("\n").reduce((lines, line) => lines + Math.max(1, Math.ceil(line.length / chars)), 0) * fontSize * lineHeight), 0) + (list.items.length - 1) * list.rowGap);
};

// packages/email-editor/src/lib/email-element-views.ts
var copy = (value) => JSON.parse(JSON.stringify(value));
function freezeMobileEmailElement(element, phone) {
  const { id, type, mobile, visibility, hiddenByUser, deletedInMobile, ...properties } = phone;
  return { ...element, mobile: copy({
    ...properties,
    independent: true,
    contentHtml: phone.contentHtml || "",
    sectionBackground: phone.sectionBackground || null,
    fullWidth: phone.fullWidth === true,
    link: phone.link || null
  }) };
}
function resolveIndependentEmailElement(element) {
  const phone = element.mobile;
  const style = {
    ...phone.style,
    position: { x: phone.style?.position?.x ?? 0, y: phone.style?.position?.y ?? 0 },
    width: phone.style?.width ?? 1,
    height: phone.style?.height ?? 1
  };
  return {
    id: element.id,
    type: element.type,
    visibility: element.visibility,
    hiddenByUser: element.hiddenByUser,
    mobile: element.mobile,
    ...phone,
    style,
    benefitsList: phone.benefitsList,
    content: phone.benefitsList?.items ? phone.benefitsList.items.join("\n") : phone.content || "",
    contentHtml: phone.benefitsList?.items ? buildBenefitsListHtml(phone.benefitsList, style) : phone.contentHtml || "",
    sectionBackground: phone.sectionBackground || void 0,
    link: phone.link || void 0,
    buttonData: phone.buttonData,
    videoData: phone.videoData ? { platform: "custom", url: "", ...phone.videoData } : void 0,
    dividerDecoration: phone.dividerDecoration,
    imageCrop: phone.imageCrop,
    layoutSpacing: phone.layoutSpacing,
    headingLevel: phone.headingLevel,
    fullWidth: phone.fullWidth === true,
    manualHeight: phone.manualHeight
  };
}
var dimensions = /^(?:font-size|line-height|(?:min-|max-)?(?:width|height)|(?:margin|padding)(?:-(?:top|right|bottom|left))?|border-radius)$/i;
var scaled = (value, ratio) => Math.round(value * ratio * 1e3) / 1e3;
function scaleEmailHtml(html, ratio) {
  return html.replace(/style=(['"])(.*?)\1/gi, (_attribute, quote, css) => `style=${quote}${css.replace(/(^|;)([a-z-]+)\s*:\s*([^;]*)/gi, (declaration, prefix, name, value) => dimensions.test(name) ? `${prefix}${name}:${value.replace(/(-?\d*\.?\d+)px/g, (_px, number) => `${scaled(Number(number), ratio)}px`)}` : declaration)}${quote}`).replace(/<img\b[^>]*>/gi, (tag) => tag.replace(
    /(\s)(width|height)=(['"])(\d+(?:\.\d+)?)\3/gi,
    (_attribute, before, name, quote, value) => `${before}${name}=${quote}${scaled(Number(value), ratio)}${quote}`
  ));
}
function copyDesktopEmailElementToMobile(element, desktopWidth) {
  const ratio = 360 / Math.max(1, desktopWidth);
  const result = freezeMobileEmailElement(element, element);
  const phone = result.mobile;
  const style = phone.style;
  for (const key of ["width", "height", "fontSize", "padding", "paddingY", "paragraphSpacing", "borderRadius"]) {
    if (typeof style[key] === "number") style[key] = scaled(style[key], ratio);
  }
  style.position = { x: scaled(element.style.position.x, ratio), y: scaled(element.style.position.y, ratio) };
  if (phone.fullWidthOriginal) for (const key of ["width", "height", "x"]) phone.fullWidthOriginal[key] = scaled(phone.fullWidthOriginal[key], ratio);
  if (phone.contentHtml) phone.contentHtml = scaleEmailHtml(phone.contentHtml, ratio);
  if (phone.layoutSpacing) for (const key of Object.keys(phone.layoutSpacing)) {
    const value = phone.layoutSpacing[key];
    if (typeof value === "number") phone.layoutSpacing[key] = scaled(value, ratio);
  }
  if (phone.sectionBackground) {
    for (const key of ["spaceAbove", "spaceBelow", "itemGap"]) if (typeof phone.sectionBackground[key] === "number") phone.sectionBackground[key] = scaled(phone.sectionBackground[key], ratio);
    for (const key of ["topLine", "bottomLine"]) if (phone.sectionBackground[key]) phone.sectionBackground[key].width = scaled(phone.sectionBackground[key].width, ratio);
  }
  if (phone.imageCrop) for (const key of ["baseWidth", "baseHeight", "offsetX", "offsetY"]) {
    if (typeof phone.imageCrop[key] === "number") phone.imageCrop[key] = scaled(phone.imageCrop[key], ratio);
  }
  if (phone.dividerDecoration) for (const key of ["size", "lineThickness"]) {
    if (typeof phone.dividerDecoration[key] === "number") phone.dividerDecoration[key] = scaled(phone.dividerDecoration[key], ratio);
  }
  if (phone.benefitsList) {
    for (const key of ["iconSize", "iconGap", "rowGap"]) if (typeof phone.benefitsList[key] === "number") phone.benefitsList[key] = scaled(phone.benefitsList[key], ratio);
    phone.benefitsList.itemFormats?.flat().forEach((format) => {
      if (format.style.fontSize) format.style.fontSize = scaled(format.style.fontSize, ratio);
    });
  }
  const visible = element.visibility?.desktop !== false && element.hiddenByUser?.desktop !== true && !element.deletedInMobile;
  return { ...result, visibility: { ...element.visibility, mobile: visible }, hiddenByUser: { ...element.hiddenByUser, mobile: !visible } };
}

// packages/email-editor/src/lib/email-mobile-centering.ts
function escapeHtmlAttribute(value) {
  return String(value || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function isEmailMediaCentered(x, width, canvasWidth) {
  return Math.abs(x + width / 2 - canvasWidth / 2) <= 6;
}
function buildEmailSafeCenteredTableFrame(options) {
  const width = Math.max(1, Math.round(options.width));
  const className = escapeHtmlAttribute(options.className);
  const display = options.inlineCenterFallback ? "display:inline-table; " : "";
  const frameWidth = options.fluid ? "100%" : String(width);
  const frameWidthStyle = options.fluid ? "100%" : `${width}px`;
  const table = `<table class="email-centred-frame-table ${className}" data-email-content-width="${frameWidth}" role="presentation" cellspacing="0" cellpadding="0" border="0" width="${frameWidth}" align="center" style="${display}width:${frameWidthStyle}; max-width:100%; margin:0 auto; border-collapse:collapse; border-spacing:0;">
    <tbody>
      <tr>
        <td width="${frameWidth}" align="center" style="width:${frameWidthStyle}; max-width:100%; padding:0; text-align:center; line-height:0; font-size:0;">
          ${options.content}
        </td>
      </tr>
    </tbody>
  </table>`;
  if (!options.inlineCenterFallback) return table;
  return `<center class="email-button-centre-shell" style="display:block; width:100%; margin:0; padding:0; text-align:center; line-height:0; font-size:0;">
    ${table}
  </center>`;
}

// packages/email-editor/src/lib/email-editor-tidy-layout.ts
function preserveTidyElementSize(options) {
  const requestedWidth = Math.max(options.minWidth, Math.round(options.width || options.minWidth));
  const requestedHeight = Math.max(options.minHeight, Math.round(options.height || options.minHeight));
  const width = Math.min(Math.max(options.minWidth, options.maxWidth), requestedWidth);
  const isProportionalMedia = options.type === "image" || options.type === "video";
  const height = isProportionalMedia && width !== requestedWidth ? Math.max(options.minHeight, Math.round(requestedHeight * (width / requestedWidth))) : requestedHeight;
  return { width, height };
}
function tidySpacingValue(value) {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(220, Math.round(value))) : void 0;
}
function tidySpacingGap(above, below, fallback = 20) {
  const requested = [tidySpacingValue(above), tidySpacingValue(below)].filter((value) => value !== void 0);
  return requested.length ? Math.max(...requested) : fallback;
}
var EMAIL_BOTTOM_MARGIN = 25;
function getEmailAutoHeight(items) {
  const content = items.filter((item) => item.type !== "background");
  const visible = content.length ? content : items.filter((item) => !item.sectionBackground?.endAtEmail);
  if (!visible.length) return void 0;
  return Math.max(0, ...visible.map((item) => item.style.position.y + item.style.height)) + EMAIL_BOTTOM_MARGIN;
}
function tidyPlacedEmailRows(rows, backgrounds, respectSpacing = false) {
  const placed = [];
  const changes = /* @__PURE__ */ new Map();
  const ordered = rows.filter((row) => row.length).map((row) => ({
    row,
    top: Math.min(...row.map((item) => item.style.position.y))
  })).sort((a, b) => a.top - b.top);
  const frames = backgrounds.filter((item) => item.sectionBackground?.color && !item.sectionBackground.endAtEmail && !item.sectionBackground.stickAboveId && !item.sectionBackground.stickBelowId).flatMap((item) => {
    const frame = item.style;
    const inside = ordered.filter(({ row }) => row.some(({ style }) => style.position.x >= frame.position.x - 1 && style.position.x + style.width <= frame.position.x + frame.width + 1 && style.position.y >= frame.position.y - 1 && style.position.y + style.height <= frame.position.y + frame.height + 1));
    return inside.length ? [{ item, first: inside[0], last: inside[inside.length - 1] }] : [];
  });
  const offsets = [];
  const offsetAt = (edge) => [...offsets].reverse().find((row) => row.top <= edge)?.distance ?? 0;
  let distance = 0;
  for (const entry of ordered) {
    const { row, top: top2 } = entry;
    const leadingFrames = frames.filter((frame) => frame.first === entry).map(({ item }) => ({ ...item, layoutSpacing: { above: row[0].layoutSpacing?.above } }));
    for (const item of [...leadingFrames, ...row]) {
      const { x, y } = item.style.position;
      for (const previous of placed) {
        const left = previous.style.position.x;
        const bottom2 = previous.style.position.y + previous.style.height;
        const gap = respectSpacing ? tidySpacingGap(item.layoutSpacing?.above, previous.layoutSpacing?.below, 0) : 0;
        if (x < left + previous.style.width - 1 && x + item.style.width > left + 1 && y + distance < bottom2 + gap - 1 && y + distance + item.style.height > previous.style.position.y + 1) {
          distance = bottom2 + gap - y;
        }
      }
    }
    offsets.push({ top: top2, distance });
    for (const item of row) {
      const style = distance ? { ...item.style, position: { ...item.style.position, y: item.style.position.y + distance } } : item.style;
      if (distance) changes.set(item.id, style);
      placed.push({ ...item, style });
    }
    for (const frame of frames.filter((frame2) => frame2.last === entry)) {
      const firstOffset = offsetAt(frame.first.top);
      placed.push({ ...frame.item, layoutSpacing: { below: row[0].layoutSpacing?.below }, style: {
        ...frame.item.style,
        position: { ...frame.item.style.position, y: frame.item.style.position.y + firstOffset },
        height: frame.item.style.height + distance - firstOffset
      } });
    }
  }
  if (!changes.size) return changes;
  for (const item of backgrounds) {
    const top2 = item.style.position.y;
    const bottom2 = top2 + item.style.height;
    const frame = frames.find((frame2) => frame2.item.id === item.id);
    const nextTop = top2 + offsetAt(frame?.first.top ?? top2), nextBottom = bottom2 + offsetAt(frame?.last.top ?? bottom2);
    if (top2 !== nextTop || bottom2 !== nextBottom) {
      changes.set(item.id, { ...item.style, position: { ...item.style.position, y: nextTop }, height: nextBottom - nextTop });
    }
  }
  return changes;
}

// packages/email-editor/src/lib/email-positioned-columns.ts
function groupPositionedEmailRows(elements, canvasWidth) {
  const rows = [];
  const boundary = (element) => (element.type === "image" || element.type === "video") && (element.fullWidth === true || element.style.position.x <= 4 && element.style.width >= canvasWidth - 4);
  const sorted = [...elements].sort((a, b) => {
    const dy = a.style.position.y - b.style.position.y;
    return Math.abs(dy) <= 10 ? a.style.position.x - b.style.position.x : dy;
  });
  for (const element of sorted) {
    const s = element.style;
    const current = rows.at(-1);
    if (current && !boundary(element) && !current.some(boundary)) {
      const top2 = Math.min(...current.map((item) => item.style.position.y));
      const bottom2 = Math.max(...current.map((item) => item.style.position.y + item.style.height));
      const beside = current.every(({ style: other }) => s.position.x >= other.position.x + other.width - 8 || s.position.x + s.width <= other.position.x + 8);
      const related = s.position.y < bottom2 - 8 && s.position.y + s.height > top2 + 8 || Math.abs(s.position.y - top2) <= 18 && beside;
      const separate = current.every(({ style: other }) => s.position.x >= other.position.x + other.width - 8 || s.position.x + s.width <= other.position.x + 8 || s.position.y >= other.position.y + other.height - 8 || s.position.y + s.height <= other.position.y + 8);
      if (related && separate) {
        current.push(element);
        continue;
      }
    }
    rows.push([element]);
  }
  return rows;
}
function buildPositionedEmailColumns(elements, canvasWidth, render, includeSingle = false) {
  if (elements.length === 0 || elements.length === 1 && !includeSingle || !Number.isFinite(canvasWidth) || canvasWidth <= 0) return null;
  if (elements.some(({ style: s }) => ![s.position.x, s.position.y, s.width, s.height].every(Number.isFinite) || s.width <= 0 || s.height <= 0 || s.position.x < 0 || s.position.x + s.width > canvasWidth + 0.5)) return null;
  const columns = [];
  for (const element of [...elements].sort((a, b) => a.style.position.x - b.style.position.x)) {
    const left = element.style.position.x, right = left + element.style.width;
    const current = columns.at(-1);
    if (current && left < current.right - 0.5) {
      current.right = Math.max(current.right, right);
      current.items.push(element);
    } else columns.push({ left, right, items: [element] });
  }
  for (const column of columns) {
    column.items.sort((a, b) => a.style.position.y - b.style.position.y);
    if (column.items.some((item, i) => i > 0 && item.style.position.y < column.items[i - 1].style.position.y + column.items[i - 1].style.height - 0.5)) return null;
  }
  const top2 = Math.min(...elements.map((e) => e.style.position.y));
  const percent = (value, total = canvasWidth) => `${Number((value / total * 100).toFixed(5))}%`;
  const gap = (height) => height > 0.5 ? `<tr><td height="${Math.round(height)}" style="height:${Math.round(height)}px;font-size:0px;line-height:0;padding:0">&nbsp;</td></tr>` : "";
  const spacer = (width, total = canvasWidth) => width > 0.5 ? `<td width="${percent(width, total)}" style="width:${percent(width, total)};font-size:0px;line-height:0;padding:0">&nbsp;</td>` : "";
  let previousRight = 0;
  const cells = columns.map((column) => {
    const width = column.right - column.left;
    let bottom2 = top2;
    const rows = column.items.map((element) => {
      const s = element.style, above = Math.max(0, s.position.y - bottom2);
      bottom2 = s.position.y + s.height;
      return gap(above) + `<tr><td style="padding:0;vertical-align:top"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;table-layout:fixed"><tr>${spacer(s.position.x - column.left, width)}<td width="${percent(s.width, width)}" height="${Math.round(s.height)}" valign="top" style="width:${percent(s.width, width)};height:${Math.round(s.height)}px;padding:0;vertical-align:top;text-align:${s.textAlign || "left"}">${render(element)}</td>${spacer(column.right - s.position.x - s.width, width)}</tr></table></td></tr>`;
    }).join("");
    const before = spacer(column.left - previousRight);
    previousRight = column.right;
    return before + `<td class="email-positioned-column" width="${percent(width)}" valign="top" style="width:${percent(width)};padding:0;vertical-align:top"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse">${rows}</table></td>`;
  }).join("");
  return `<table class="email-positioned-row" role="presentation" width="100%" align="center" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:${Math.round(canvasWidth)}px;margin:0 auto;border-collapse:collapse;table-layout:auto"><tr>${cells}${spacer(canvasWidth - previousRight)}</tr></table>`;
}

// packages/email-editor/src/lib/email-section-background.ts
function getSectionRowColors(rows) {
  const result = rows.map(() => void 0);
  const rowById = new Map(rows.flatMap((row, index) => row.map((item) => [item.id, index])));
  rows.forEach((row, start) => row.forEach((item) => {
    const section = item.sectionBackground;
    if (!section || !/^#[a-f0-9]{6}$/i.test(section.color)) return;
    const end = section.endId ? Math.max(start, rowById.get(section.endId) ?? start) : rows.length - 1;
    for (let index = start; index <= end; index++) result[index] = section.color.toLowerCase();
  }));
  return result;
}
function findBackgroundAnchor(items, edge, side) {
  const candidates = items.filter((item) => item.type !== "background" && (side === "above" ? item.style.position.y < edge : item.style.position.y + item.style.height > edge));
  const distance = (item) => Math.abs(edge - (side === "above" ? item.style.position.y + item.style.height : item.style.position.y));
  return candidates.sort((a, b) => distance(a) - distance(b))[0];
}
function backgroundPlacementEdge(item, edge, rows, canvasHeight) {
  const bands = item.sectionBackground ? getSectionBackgroundBands(rows, canvasHeight, item.id) : [];
  const first = bands[0], last = bands[bands.length - 1];
  return edge === "start" ? first?.top ?? item.style.position.y : last ? last.top + last.height : item.style.position.y + item.style.height;
}
function getIndependentSectionBands(items, rows = [], canvasHeight = 0) {
  const content = new Map(items.filter((item) => item.type !== "background").map((item) => [item.id, item]));
  return items.flatMap((item) => {
    const section = item.sectionBackground;
    if (item.type !== "background" || !section || !/^#[a-f0-9]{6}$/i.test(section.color)) return [];
    const above = section.stickAboveId ? content.get(section.stickAboveId) : void 0;
    const below = section.stickBelowId ? content.get(section.stickBelowId) : void 0;
    const pinnedTop = above && (section.stickAboveEdge ? backgroundPlacementEdge(above, section.stickAboveEdge, rows, canvasHeight) : above.style.position.y + above.style.height);
    const pinnedBottom = section.endAtEmail ? canvasHeight : below && (section.stickBelowEdge ? backgroundPlacementEdge(below, section.stickBelowEdge, rows, canvasHeight) : below.style.position.y);
    const edge = (value) => section.preciseEdges ? value : Math.round(value);
    const top2 = Math.max(0, edge(pinnedTop ?? item.style.position.y));
    const bottom2 = section.endAtEmail ? Math.max(top2 + 1, canvasHeight) : edge(pinnedBottom ?? item.style.position.y + item.style.height);
    if (!Number.isFinite(top2) || !Number.isFinite(bottom2)) return [];
    return [{
      id: item.id,
      color: section.color.toLowerCase(),
      top: top2,
      height: Math.max(1, bottom2 - top2),
      topLine: sectionLine(section.topLine),
      bottomLine: sectionLine(section.bottomLine)
    }];
  });
}
function getSectionBackgroundBands(rows, canvasHeight, ownerId) {
  if (hasSectionEdges(rows.flat())) {
    return getSectionRanges(rows).filter((range) => !ownerId || range.item.id === ownerId).map(({ item, start, end }) => {
      const section = item.sectionBackground;
      const firstTop = Math.min(...rows[start].map((item2) => item2.style.position.y));
      const lastBottom = Math.max(...rows.slice(start, end + 1).flat().map((item2) => item2.style.position.y + item2.style.height));
      const top2 = Math.max(0, firstTop - getSectionSpace(rows, item.id, "above", canvasHeight));
      const bottom2 = Math.max(top2, lastBottom + getSectionSpace(rows, item.id, "below", canvasHeight));
      return { color: section.color.toLowerCase(), top: top2, height: bottom2 - top2, ...sectionLine(section.topLine) ? { topLine: sectionLine(section.topLine) } : {}, ...sectionLine(section.bottomLine) ? { bottomLine: sectionLine(section.bottomLine) } : {} };
    });
  }
  const colors = getSectionRowColors(rows);
  const owned = ownerId ? getSectionRanges(rows).filter((range) => range.item.id === ownerId) : void 0;
  let previousBottom = 0;
  const bands = [];
  rows.forEach((row, index) => {
    const bottom2 = Math.max(previousBottom, ...row.map((item) => item.style.position.y + item.style.height));
    const end = index === rows.length - 1 ? Math.max(bottom2, canvasHeight) : bottom2;
    const color = !owned || owned.some((range) => index >= range.start && index <= range.end) ? colors[index] : void 0;
    if (color && end > previousBottom) {
      const previous = bands[bands.length - 1];
      if (previous?.color === color && previous.top + previous.height === previousBottom) previous.height = end - previous.top;
      else bands.push({ color, top: previousBottom, height: end - previousBottom });
    }
    previousBottom = bottom2;
  });
  return bands;
}
var sectionBackgroundAttributes = (color) => color && /^#[a-f0-9]{6}$/i.test(color) ? ` data-email-section-background="${color}" bgcolor="${color}"` : "";
var sectionBackgroundStyle = (color) => color && /^#[a-f0-9]{6}$/i.test(color) ? `background-color:${color};` : "";
var sectionSpace = (value) => typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(500, Math.round(value))) : void 0;
var sectionLine = (line) => line && /^#[a-f0-9]{6}$/i.test(line.color) && typeof line.width === "number" && Number.isFinite(line.width) && line.width > 0 ? { color: line.color.toLowerCase(), width: Math.min(12, Math.max(1, Math.round(line.width))) } : void 0;
var hasSectionEdges = (items) => items.some((item) => item.sectionBackground && (sectionSpace(item.sectionBackground.spaceAbove) !== void 0 || sectionSpace(item.sectionBackground.spaceBelow) !== void 0 || item.layoutSpacing?.sectionAbove !== void 0 || item.layoutSpacing?.sectionBelow !== void 0 || sectionLine(item.sectionBackground.topLine) || sectionLine(item.sectionBackground.bottomLine)));
function getSectionRanges(rows) {
  const owners = rows.map(() => void 0);
  const indexes = new Map(rows.flatMap((row, index) => row.map((item) => [item.id, index])));
  rows.forEach((row, start) => row.forEach((item) => {
    const section = item.sectionBackground;
    if (!section || !/^#[a-f0-9]{6}$/i.test(section.color)) return;
    const end = section.endId ? Math.max(start, indexes.get(section.endId) ?? start) : rows.length - 1;
    for (let i = start; i <= end; i++) owners[i] = item;
  }));
  const ranges = [];
  owners.forEach((item, index) => {
    if (!item) return;
    const last = ranges[ranges.length - 1];
    if (last?.item.id === item.id && last.end === index - 1) last.end = index;
    else ranges.push({ item, start: index, end: index });
  });
  return ranges;
}
function getSectionSpaceBase(rows, id, side, canvasHeight) {
  const range = getSectionRanges(rows).find((range2) => range2.item.id === id);
  if (!range) return 0;
  const section = range.item.sectionBackground;
  const explicit = sectionSpace(side === "above" ? section.spaceAbove : section.spaceBelow);
  if (explicit !== void 0) return explicit;
  const retained = range.item.layoutSpacing?.[side === "above" ? "sectionAbove" : "sectionBelow"];
  if (typeof retained === "number" && Number.isFinite(retained)) return Math.max(0, retained);
  if (side === "above") {
    const top2 = Math.min(...rows[range.start].map((item) => item.style.position.y));
    const previous = range.start ? Math.max(...rows.slice(0, range.start).flat().map((item) => item.style.position.y + item.style.height)) : 0;
    return Math.max(0, Math.round(top2 - previous));
  }
  const bottom2 = Math.max(...rows.slice(range.start, range.end + 1).flat().map((item) => item.style.position.y + item.style.height));
  return range.end === rows.length - 1 ? Math.max(0, Math.round(canvasHeight - bottom2)) : 0;
}
function getSectionSpace(rows, id, side, canvasHeight) {
  const item = rows.flat().find((item2) => item2.id === id);
  if (!getSectionRanges(rows).some((range) => range.item.id === id)) return 0;
  const inside = item?.layoutSpacing?.[side === "above" ? "sectionInsideAbove" : "sectionInsideBelow"];
  return typeof inside === "number" && Number.isFinite(inside) ? Math.max(0, inside) : getSectionSpaceBase(rows, id, side, canvasHeight);
}
function sectionSpaceOffsets(rows, id, side, value, canvasHeight) {
  const range = getSectionRanges(rows).find((range2) => range2.item.id === id);
  if (!range) return /* @__PURE__ */ new Map();
  const delta = (sectionSpace(value) ?? 0) - getSectionSpace(rows, id, side, canvasHeight);
  return new Map(rows.flatMap((row, index) => row.map((item) => [item.id, index >= (side === "above" ? range.start : range.end + 1) ? delta : 0])));
}
function buildSectionEdgeRows(rows, canvasHeight, render, independentBands = [], trimAtCanvasHeight = false) {
  const bands = [...independentBands, ...getSectionBackgroundBands(rows, canvasHeight)];
  const colors = getSectionRowColors(rows);
  const lines = bands.flatMap((band) => [
    ...band.topLine ? [{ top: band.top, ...band.topLine }] : [],
    ...band.bottomLine ? [{ top: band.top + band.height - band.bottomLine.width, ...band.bottomLine }] : []
  ]);
  const groups = [];
  const addRow = (html, color) => {
    const previous = groups.at(-1);
    if (previous && previous.color === color) previous.rows.push(html);
    else groups.push({ color, rows: [html] });
  };
  const paint = (top2, bottom2) => {
    const points = Array.from(/* @__PURE__ */ new Set([top2, bottom2, ...bands.flatMap((b) => [b.top, b.top + b.height]), ...lines.flatMap((l) => [l.top, l.top + l.width])])).filter((y) => y >= top2 && y <= bottom2).sort((a, b) => a - b);
    points.slice(0, -1).forEach((y, index) => {
      const height = points[index + 1] - y;
      if (height <= 0) return;
      const mid = y + height / 2;
      const line = [...lines].reverse().find((l) => mid >= l.top && mid < l.top + l.width);
      const band = [...bands].reverse().find((b) => mid >= b.top && mid < b.top + b.height);
      const color = line?.color || band?.color;
      addRow(`<tr><td${sectionBackgroundAttributes(color)}${line ? ' data-email-section-line="true"' : ""} height="${height}" style="${sectionBackgroundStyle(color)}height:${height}px;line-height:${height}px;font-size:0;mso-line-height-rule:exactly;">&nbsp;</td></tr>`, color);
    });
  };
  let cursor = 0;
  rows.forEach((row, index) => {
    const top2 = Math.max(cursor, Math.min(...row.map((item) => item.style.position.y)));
    const bottom2 = Math.max(top2, ...row.map((item) => item.style.position.y + item.style.height));
    paint(cursor, top2);
    const midpoint = (top2 + bottom2) / 2;
    const independent = [...independentBands].reverse().find((b) => midpoint >= b.top && midpoint < b.top + b.height);
    const band = [...bands].reverse().find((b) => b.color === colors[index] && top2 >= b.top && top2 < b.top + b.height) || independent;
    const color = colors[index] || independent?.color;
    const topLine = band?.topLine && band.top === top2 ? band.topLine : void 0;
    const bottomLine = band?.bottomLine && band.top + band.height === bottom2 ? band.bottomLine : void 0;
    const borders = `${topLine ? `border-top:${topLine.width}px solid ${topLine.color};` : ""}${bottomLine ? `border-bottom:${bottomLine.width}px solid ${bottomLine.color};` : ""}`;
    addRow(`<tr><td${sectionBackgroundAttributes(color)} height="${bottom2 - top2}" style="${sectionBackgroundStyle(color)}${borders}padding:0;vertical-align:top;">${render(row)}</td></tr>`, color);
    cursor = bottom2;
  });
  paint(cursor, trimAtCanvasHeight ? Math.max(cursor, canvasHeight) : Math.max(cursor, canvasHeight, ...independentBands.map((b) => b.top + b.height)));
  return groups.map(({ color, rows: rows2 }) => {
    const html = rows2.join("");
    if (!color || rows2.length === 1) return html;
    return `<tr><td bgcolor="${color}" style="${sectionBackgroundStyle(color)}padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">${html}</table></td></tr>`;
  }).join("");
}
function buildSectionContentRow(row, width, render, options = {}) {
  const [item] = row;
  if (row.length === 1 && !item.fullWidth && (item.type === "image" || item.type === "video")) {
    const itemWidth = item.style.width || width;
    if (itemWidth < width && isEmailMediaCentered(item.style.position.x || 0, itemWidth, width)) {
      return buildEmailSafeCenteredTableFrame({ className: "email-centered-media", width: itemWidth, content: render(item) });
    }
  }
  const positioned = buildPositionedEmailColumns(row.map((item2) => ({ ...item2, style: {
    ...item2.style,
    width: item2.style.width || width,
    position: { ...item2.style.position, x: item2.style.position.x || 0 }
  } })), width, render);
  if (positioned) return positioned;
  let cursor = 0;
  const top2 = Math.min(...row.map((item2) => item2.style.position.y));
  const cells = [];
  for (const item2 of [...row].sort((a, b) => (a.style.position.x || 0) - (b.style.position.x || 0))) {
    const x = Math.max(cursor, Math.min(width - 1, Math.round(item2.style.position.x || 0)));
    if (x > cursor) cells.push(`<td width="${(x - cursor) / width * 100}%" style="font-size:0;padding:0;">&nbsp;</td>`);
    const itemWidth = Math.max(1, Math.min(width - x, Math.round(item2.style.width || width)));
    cells.push(`<td width="${itemWidth / width * 100}%" valign="top" style="padding:${Math.max(0, item2.style.position.y - top2)}px 0 0;vertical-align:top;">${render(item2)}</td>`);
    cursor = x + itemWidth;
  }
  if (cursor < width) cells.push(`<td width="${(width - cursor) / width * 100}%" style="font-size:0;padding:0;">&nbsp;</td>`);
  if (options.keepCanvasWidth && row.length > 1) return `<table role="presentation" width="${width}" align="center" cellpadding="0" cellspacing="0" border="0" style="width:${width}px;max-width:100%;margin:0 auto;border-collapse:collapse;table-layout:fixed;"><tr>${cells.join("")}</tr></table>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;table-layout:fixed;"><tr>${cells.join("")}</tr></table>`;
}
function retainSectionSpaces(rows, canvasHeight) {
  const spaces = new Map(getSectionRanges(rows).map(({ item }) => [item.id, {
    sectionAbove: getSectionSpaceBase(rows, item.id, "above", canvasHeight),
    sectionBelow: getSectionSpaceBase(rows, item.id, "below", canvasHeight)
  }]));
  return rows.map((row) => row.map((item) => spaces.has(item.id) ? { ...item, layoutSpacing: { ...item.layoutSpacing, ...spaces.get(item.id) } } : item));
}
function flowSectionRows(input, canvasHeight, options) {
  const rows = retainSectionSpaces(input, canvasHeight);
  const before = rows.map(() => 0), after = rows.map(() => 0);
  const owner = rows.map(() => void 0);
  for (const range of getSectionRanges(rows)) {
    before[range.start] = Math.max(before[range.start], getSectionSpace(rows, range.item.id, "above", canvasHeight));
    after[range.end] = Math.max(after[range.end], getSectionSpace(rows, range.item.id, "below", canvasHeight));
    for (let i = range.start; i <= range.end; i++) owner[i] = range.item.id;
  }
  const requested = (row, side) => {
    const values = row.map((item) => tidySpacingValue(item.layoutSpacing?.[side])).filter((value) => value !== void 0);
    return values.length ? Math.max(...values) : void 0;
  };
  let bottom2 = 0;
  const output = rows.map((row, index) => {
    const oldTop = Math.min(...row.map((item) => item.style.position.y));
    const oldBottom = Math.max(...row.map((item) => item.style.position.y + item.style.height));
    const previous = rows[index - 1];
    const within = index > 0 && owner[index] && owner[index] === owner[index - 1];
    const previousBottom = previous ? Math.max(...previous.map((item) => item.style.position.y + item.style.height)) : 0;
    const fallback = within ? Math.max(0, oldTop - previousBottom) : options.gap ?? 20;
    const banner = row.some((item) => options.isBanner?.(item));
    const outerTop = banner ? 0 : index === 0 ? requested(row, "above") ?? options.top : bottom2 + tidySpacingGap(requested(row, "above"), requested(previous, "below"), fallback);
    const top2 = outerTop + before[index];
    bottom2 = top2 + oldBottom - oldTop + after[index];
    return row.map((item) => ({ ...item, style: { ...item.style, position: { ...item.style.position, y: top2 + item.style.position.y - oldTop } } }));
  });
  return { rows: output, bottom: bottom2 };
}
function moveEmailSection(input, id, requested, canvasHeight, mode) {
  const unchanged = { rows: input, delta: 0 };
  if (!Number.isFinite(requested) || !requested) return unchanged;
  const rows = retainSectionSpaces(input, canvasHeight);
  const ranges = getSectionRanges(rows);
  const owned = ranges.filter((range) => range.item.id === id);
  if (!owned.length) return unchanged;
  const start = Math.min(...owned.map((range) => range.start)), end = Math.max(...owned.map((range) => range.end));
  const firstTop = Math.min(...rows[start].map((item) => item.style.position.y));
  const above = getSectionSpace(rows, id, "above", canvasHeight), below = getSectionSpace(rows, id, "below", canvasHeight);
  const section = owned[0].item.sectionBackground;
  let delta, outside = 0;
  if (mode === "items") {
    const minAbove = sectionLine(section.topLine)?.width ?? 0;
    const minBelow = sectionLine(section.bottomLine)?.width ?? 0;
    delta = Math.max(-Math.max(0, above - minAbove), Math.min(requested, Math.max(0, below - minBelow)));
  } else {
    const previousContent = Math.max(0, ...rows.slice(0, start).flat().map((item) => item.style.position.y + item.style.height));
    const previousColour = Math.max(0, ...ranges.filter((range) => range.end < start).map((range) => Math.max(...rows.slice(range.start, range.end + 1).flat().map((item) => item.style.position.y + item.style.height)) + getSectionSpace(rows, range.item.id, "below", canvasHeight)));
    const gap = firstTop - above - Math.max(previousContent, previousColour);
    delta = Math.max(-Math.max(0, gap), Math.min(requested, Math.max(0, 220 - gap)));
    outside = Math.max(0, Math.round(gap + delta));
  }
  if (!delta) return unchanged;
  const result = rows.map((row, index) => row.map((item) => {
    const moving = mode === "section" ? index >= start : index >= start && index <= end;
    let layoutSpacing = item.layoutSpacing;
    if (mode === "items" && item.id === id) layoutSpacing = { ...layoutSpacing, sectionInsideAbove: above + delta, sectionInsideBelow: below - delta };
    if (mode === "section" && (index === start || index === start - 1)) {
      const field = index === start ? "above" : "below";
      layoutSpacing = { ...layoutSpacing, [field]: outside, [field === "above" ? "aboveCustom" : "belowCustom"]: true };
    }
    return { ...item, layoutSpacing, ...moving ? { style: { ...item.style, position: { ...item.style.position, y: item.style.position.y + delta } } } : {} };
  }));
  return { rows: result, delta };
}
function setEmailSectionOutsideGap(input, id, side, value, canvasHeight, custom = false, backgrounds = []) {
  const index = input.findIndex((row) => row.some((item) => item.id === id));
  if (index < 0) return;
  const rows = retainSectionSpaces(input, canvasHeight), ranges = getSectionRanges(rows);
  const current = ranges.find((range) => index >= range.start && index <= range.end);
  const boundary = side === "above" ? current?.start ?? index : (current?.end ?? index) + 1;
  if (boundary >= rows.length) return;
  const next = ranges.find((range) => range.start === boundary);
  const previous = ranges.find((range) => range.end === boundary - 1);
  if (!current && !next && !previous) return;
  const previousBottom = Math.max(
    0,
    ...rows.slice(0, boundary).flat().map((item) => item.style.position.y + item.style.height),
    ...ranges.filter((range) => range.end < boundary).map((range) => Math.max(...rows.slice(range.start, range.end + 1).flat().map((item) => item.style.position.y + item.style.height)) + getSectionSpace(rows, range.item.id, "below", canvasHeight))
  );
  const top2 = Math.min(...rows[boundary].map((item) => item.style.position.y)) - (next ? getSectionSpace(rows, next.item.id, "above", canvasHeight) : 0);
  const target = tidySpacingValue(value), delta = (target ?? 20) - (top2 - previousBottom);
  const shiftedRows = rows.map((row, rowIndex) => row.map((item) => {
    const field = rowIndex === boundary ? "above" : rowIndex === boundary - 1 ? "below" : void 0;
    return {
      ...item,
      ...field ? { layoutSpacing: { ...item.layoutSpacing, [field]: target, [field === "above" ? "aboveCustom" : "belowCustom"]: custom } } : {},
      ...rowIndex >= boundary ? { style: { ...item.style, position: { ...item.style.position, y: item.style.position.y + delta } } } : {}
    };
  }));
  const bands = getIndependentSectionBands([...input.flat(), ...backgrounds], input, canvasHeight);
  return shiftedRows.concat(shiftIndependentBands(backgrounds, bands, top2, delta));
}
function setEmailPositionedGap(rows, backgrounds, id, side, value, canvasHeight, custom = false) {
  const index = rows.findIndex((row) => row.some((item) => item.id === id));
  const boundary = index + (side === "below" ? 1 : 0);
  if (index < 0 || !rows[boundary]) return;
  const previousBottom = Math.max(0, ...rows.slice(0, boundary).flat().map((item) => item.style.position.y + item.style.height));
  const nextTop = Math.min(...rows[boundary].map((item) => item.style.position.y));
  const bands = getIndependentSectionBands([...rows.flat(), ...backgrounds], rows, canvasHeight);
  const cut = Math.min(nextTop, ...bands.filter((band) => band.top >= previousBottom && band.top <= nextTop).map((band) => band.top));
  const spacing = tidySpacingValue(value);
  const delta = (spacing ?? 20) - (cut - previousBottom);
  const shiftedRows = rows.map((row, rowIndex) => row.map((item) => {
    const field = rowIndex === boundary ? "above" : rowIndex === boundary - 1 ? "below" : void 0;
    if (!field && rowIndex < boundary) return item;
    return {
      ...item,
      ...field ? { layoutSpacing: { ...item.layoutSpacing, [field]: spacing, [field === "above" ? "aboveCustom" : "belowCustom"]: custom } } : {},
      ...rowIndex >= boundary ? { style: { ...item.style, position: { ...item.style.position, y: item.style.position.y + delta } } } : {}
    };
  }));
  return shiftedRows.concat(shiftIndependentBands(backgrounds, bands, cut, delta));
}
function shiftIndependentBands(backgrounds, bands, cut, delta) {
  if (!delta || !backgrounds.length) return [];
  const bandById = new Map(bands.map((band) => [band.id, band]));
  return backgrounds.flatMap((background) => {
    const band = bandById.get(background.id);
    if (!band || band.top + band.height < cut) return [];
    const top2 = band.top + (band.top >= cut ? delta : 0);
    const bottom2 = band.top + band.height + delta;
    return [[{ ...background, style: { ...background.style, height: Math.max(1, bottom2 - top2), position: { ...background.style.position, y: top2 } } }]];
  });
}
function getTextGrowthStyles(rows, backgrounds, item, height, canvasHeight, allowShrink = false) {
  const changes = /* @__PURE__ */ new Map();
  let delta = height - item.style.height;
  if (!delta || delta < 0 && !allowShrink) return changes;
  if (delta < 0) {
    const row = rows.find((row2) => row2.some((other) => other.id === item.id)) || [item];
    const bottom3 = (other) => other.style.position.y + other.style.height;
    const before = Math.max(...row.map(bottom3));
    const after = Math.max(item.style.position.y + height, ...row.filter((other) => other.id !== item.id).map(bottom3));
    delta = after - before;
    if (!delta) return changes;
  }
  const { x = 0, y } = item.style.position;
  const right = x + (item.style.width || 0);
  const bottom2 = y + item.style.height;
  const content = rows.flat();
  for (const other of content) {
    if (other.id === item.id) continue;
    const { x: left = 0, y: top2 } = other.style.position;
    const below = top2 >= bottom2 - 1;
    const overlapping = top2 > y && left < right - 1 && left + (other.style.width || 0) > x + 1;
    if (below || overlapping) {
      changes.set(other.id, { ...other.style, position: { ...other.style.position, y: Math.max(top2 + delta, bottom2 + delta) } });
    }
  }
  const bands = getIndependentSectionBands([...content, ...backgrounds], rows, canvasHeight);
  for (const background of shiftIndependentBands(backgrounds, bands, bottom2, delta).flat()) {
    changes.set(background.id, background.style);
  }
  return changes;
}
function resizeEmailSectionCanvas(rows, previousHeight, nextHeight) {
  if (!Number.isFinite(nextHeight) || nextHeight === previousHeight) return rows;
  const range = getSectionRanges(rows).find((range2) => range2.end === rows.length - 1 && !range2.item.sectionBackground?.endId);
  if (!range) return rows;
  const bottom2 = Math.max(...rows.slice(range.start).flat().map((item) => item.style.position.y + item.style.height));
  const spacing = {
    ...range.item.layoutSpacing,
    sectionAbove: getSectionSpace(rows, range.item.id, "above", previousHeight),
    sectionInsideBelow: Math.max(0, nextHeight - bottom2)
  };
  return rows.map((row) => row.map((item) => item.id === range.item.id ? { ...item, layoutSpacing: spacing } : item));
}

// packages/email-editor/src/lib/email-text-box-spacing.ts
var TIGHT_TEXT_BOX_VERTICAL_PADDING = 2;
function getEmailTextBoxPadding(style, fallback = 10) {
  const horizontal = Math.max(0, Math.round(Number(style.padding ?? fallback) || 0));
  const vertical = Math.max(0, Math.round(Number(style.paddingY ?? horizontal) || 0));
  return {
    horizontal,
    vertical,
    css: `${vertical}px ${horizontal}px`
  };
}
var PARAGRAPH = /<p\b[^>]*>[\s\S]*?<\/p>/gi;
function paragraphMatches(html) {
  return Array.from(html.matchAll(PARAGRAPH));
}
function isEmptyParagraph(paragraph) {
  if (/<(?:img|video|audio|table|hr)\b/i.test(paragraph)) return false;
  const visibleText = paragraph.replace(/^<p\b[^>]*>|<\/p>$/gi, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<br\b[^>]*>/gi, "").replace(/<[^>]+>/g, "").replace(/&nbsp;|&#160;|&#xA0;/gi, " ").trim();
  return visibleText.length === 0;
}
function hasVisibleContent(html) {
  if (/<(?:img|video|audio|table|hr)\b/i.test(html)) return true;
  return html.replace(/<!--[\s\S]*?-->/g, "").replace(/<br\b[^>]*>/gi, "").replace(/<[^>]+>/g, "").replace(/&nbsp;|&#160;|&#xA0;/gi, " ").trim().length > 0;
}
function stripOuterEmptyEmailParagraphs(html) {
  let next = String(html || "");
  while (next) {
    const paragraphs = paragraphMatches(next);
    if (paragraphs.length === 0) break;
    const first = paragraphs[0];
    if (first.index === void 0 || hasVisibleContent(next.slice(0, first.index)) || !isEmptyParagraph(first[0])) break;
    next = next.slice(0, first.index) + next.slice(first.index + first[0].length);
  }
  while (next) {
    const paragraphs = paragraphMatches(next);
    if (paragraphs.length === 0) break;
    const last = paragraphs[paragraphs.length - 1];
    if (last.index === void 0 || hasVisibleContent(next.slice(last.index + last[0].length)) || !isEmptyParagraph(last[0])) break;
    next = next.slice(0, last.index) + next.slice(last.index + last[0].length);
  }
  return next.trim();
}
function appendParagraphStyle(paragraph, declaration) {
  return paragraph.replace(/^<p\b([^>]*)>/i, (_opening, attributes) => {
    const styleMatch = attributes.match(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/i);
    if (!styleMatch) return `<p${attributes} style="${declaration}">`;
    const quote = styleMatch[1][0];
    const current = styleMatch[2] !== void 0 ? styleMatch[2] : styleMatch[3] || "";
    const separator = current.trim() && !current.trim().endsWith(";") ? ";" : "";
    const updated = `${current}${separator}${declaration}`;
    return `<p${attributes.replace(styleMatch[0], ` style=${quote}${updated}${quote}`)}>`;
  });
}
function tightenEmailTextBoxHtml(html) {
  let next = stripOuterEmptyEmailParagraphs(html);
  let paragraphs = paragraphMatches(next);
  if (paragraphs.length === 0) return next;
  const first = paragraphs[0];
  if (first.index !== void 0) {
    const updated = appendParagraphStyle(first[0], "margin-top:0;");
    next = next.slice(0, first.index) + updated + next.slice(first.index + first[0].length);
  }
  paragraphs = paragraphMatches(next);
  const last = paragraphs[paragraphs.length - 1];
  if (last?.index !== void 0) {
    const updated = appendParagraphStyle(last[0], "margin-bottom:0;");
    next = next.slice(0, last.index) + updated + next.slice(last.index + last[0].length);
  }
  return next;
}
function resizeEmailTextBoxForPadding(height, previousPadding, nextPadding, measuredHeight) {
  return Math.max(1, Math.ceil(measuredHeight), Math.round(height + 2 * (nextPadding - previousPadding)));
}
function prepareEmailTextBoxSpacingHtml(html, lineHeight, paragraphGap, doc) {
  if (lineHeight === void 0 && paragraphGap === void 0) return html;
  const root = doc.createElement("div");
  root.innerHTML = html;
  const legacy = Array.from(root.querySelectorAll("span")).filter((span) => !span.classList.contains("email-text-gap") && span.style.display === "block" && !!span.style.marginBottom && span.style.lineHeight === "1.1");
  legacy.filter((span) => !(span.textContent || "").trim() && !span.querySelector("img,br")).forEach((span) => span.remove());
  const visibleLegacy = legacy.filter((span) => root.contains(span) && !!(span.textContent || "").trim());
  visibleLegacy.filter((span) => !visibleLegacy.some((parent) => parent !== span && parent.contains(span))).forEach((span) => {
    const prefix = doc.createRange();
    prefix.selectNodeContents(root);
    prefix.setEndBefore(span);
    const shell = doc.createElement("div");
    shell.append(prefix.cloneContents());
    const before = shell.innerHTML.replace(/<br\b[^>]*>|<\/(?:p|div|li)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ");
    if (before.trim() && !/\n\s*$/.test(before)) span.before(doc.createElement("br"));
  });
  visibleLegacy.reverse().forEach((span) => {
    span.style.removeProperty("display");
    span.style.removeProperty("margin-bottom");
    span.style.removeProperty("line-height");
    if (!span.getAttribute("style")) span.replaceWith(...Array.from(span.childNodes));
  });
  if (lineHeight !== void 0) root.querySelectorAll("[style]").forEach((node) => {
    if (node.style.lineHeight) node.style.lineHeight = String(lineHeight);
  });
  if (paragraphGap !== void 0) {
    root.querySelectorAll("p,ul,ol").forEach((node) => {
      node.removeAttribute("data-email-gap-after");
      node.style.margin = `0 0 ${node.querySelector(".email-text-gap") ? 0 : paragraphGap}px 0`;
    });
    root.querySelectorAll(".email-text-gap").forEach((node) => {
      node.style.marginBottom = `${paragraphGap}px`;
      node.setAttribute("data-email-text-gap", String(paragraphGap));
    });
  }
  return root.innerHTML;
}

// packages/email-editor/src/lib/email-match-desktop-design.ts
function storeForImage(element) {
  if (element.type !== "image" || !element.link?.url) return;
  try {
    const link = new URL(element.link.url);
    if (link.protocol !== "https:") return;
    if (link.hostname === "apps.apple.com" && link.pathname.includes("/app/")) return "apple";
    if (link.hostname === "play.google.com" && link.pathname === "/store/apps/details") return "google";
  } catch {
  }
}
function fitMatchedMobileButton(phone, previous, canvasWidth, textWidth) {
  const style = phone.style;
  const previousWidth = previous.content === phone.content ? previous.style.width : 0;
  const width = Math.max(style.width, Math.min(
    canvasWidth - 32,
    Math.max(previousWidth, Math.ceil(textWidth) + getEmailTextBoxPadding(style).horizontal * 2 + 2)
  ));
  const x = Math.max(0, Math.min(canvasWidth - width, style.position.x + (style.width - width) / 2));
  return { ...phone, style: { ...style, width, position: { ...style.position, x } } };
}
function mobileStoreBadgeRows(elements, canvasWidth) {
  return groupPositionedEmailRows(elements.filter((item) => storeForImage(item)), canvasWidth).filter(
    (row) => row.length === 2 && storeForImage(row[0]) !== storeForImage(row[1]) && !row.some((item) => item.fullWidth)
  ).map((row) => [...row].sort((a, b) => a.style.position.x - b.style.position.x)).filter(([left, right]) => right.style.position.x >= left.style.position.x + left.style.width);
}
function resizeMobileStoreBadgeRow(row, widths, canvasWidth) {
  const [left, right] = row;
  const gap = right.style.position.x - left.style.position.x - left.style.width;
  const available = Math.max(2, Math.floor(canvasWidth - 32 - gap));
  const requested = widths[0] + widths[1];
  const totalWidth = Math.max(2, Math.min(available, Math.round(requested)));
  const leftWidth = Math.max(1, Math.min(totalWidth - 1, Math.round(widths[0] * totalWidth / requested)));
  const rightWidth = totalWidth - leftWidth;
  const total = leftWidth + gap + rightWidth;
  const center = (left.style.position.x + right.style.position.x + right.style.width) / 2;
  const x = Math.max(16, Math.min(canvasWidth - 16 - total, center - total / 2));
  return row.map((badge, index) => {
    const width = index === 0 ? leftWidth : rightWidth;
    const ratio = width / badge.style.width;
    const height = Math.max(1, Math.round(badge.style.height * ratio));
    const imageCrop = badge.imageCrop && { ...badge.imageCrop };
    if (imageCrop) for (const field of ["baseWidth", "baseHeight", "offsetX", "offsetY"]) {
      const value = imageCrop[field];
      if (value !== void 0) imageCrop[field] = value * ratio;
    }
    return { ...badge, imageCrop, style: { ...badge.style, width, height, position: { ...badge.style.position, x: index === 0 ? x : x + leftWidth + gap } } };
  });
}
function matchMobileStoreBadgeRows(projected, previous, canvasWidth) {
  const old = new Map(previous.map((item) => [item.id, item]));
  return mobileStoreBadgeRows(projected, canvasWidth).map((row) => {
    const widths = row.map((badge) => {
      const prior = old.get(badge.id);
      return Math.max(badge.style.width, prior && storeForImage(prior) === storeForImage(badge) ? prior.style.width : 0);
    });
    return resizeMobileStoreBadgeRow(row, widths, canvasWidth);
  });
}
function retainPairedMobileArtwork(copied, previous) {
  if (copied.type !== "image" || !copied.imageAlt || previous.imageAlt !== copied.imageAlt || !previous.content || previous.content === copied.content) return copied;
  const phone = resolveIndependentEmailElement(copied), scale = phone.style.width / Math.max(1, previous.style.width);
  const imageCrop = previous.imageCrop ? { ...previous.imageCrop } : void 0;
  if (imageCrop) {
    for (const key of ["baseWidth", "baseHeight", "offsetX", "offsetY"]) if (typeof imageCrop[key] === "number") imageCrop[key] = imageCrop[key] * scale;
  }
  return freezeMobileEmailElement(copied, {
    ...phone,
    content: previous.content,
    imageAlt: previous.imageAlt,
    imageCrop,
    imageAspectRatio: previous.style.width / Math.max(1, previous.style.height)
  });
}
function readableMobileDesignElement(element, minimumFontSize) {
  const phone = resolveIndependentEmailElement(element);
  const fontSize = Math.max(minimumFontSize, phone.style.fontSize || 0);
  const inlineSizes = [...(phone.contentHtml || "").matchAll(/font-size\s*:\s*([\d.]+)px/gi)].map((match) => Number(match[1])).filter((size) => size > 0);
  const ratio = Math.max(1, fontSize / (phone.style.fontSize || Math.min(...inlineSizes) || fontSize));
  const contentHtml = phone.contentHtml?.replace(/((?:font-size|line-height)\s*:\s*)([\d.]+)px/gi, (_match, prefix, size) => `${prefix}${Math.round(Number(size) * ratio * 1e3) / 1e3}px`);
  const benefitsList = phone.benefitsList ? {
    ...phone.benefitsList,
    iconSize: Math.max(phone.benefitsList.iconSize || 0, fontSize * 1.5),
    iconGap: Math.max(phone.benefitsList.iconGap || 0, element.benefitsList?.iconGap || 0),
    rowGap: Math.max(phone.benefitsList.rowGap || 0, element.benefitsList?.rowGap || 0),
    itemFormats: phone.benefitsList.itemFormats?.map((row) => row.map((format) => ({ ...format, style: { ...format.style, ...format.style.fontSize ? { fontSize: format.style.fontSize * ratio } : {} } })))
  } : void 0;
  return freezeMobileEmailElement(element, { ...phone, contentHtml, benefitsList, style: { ...phone.style, fontSize } });
}
var typography = ["font-size", "font-family", "font-weight", "font-style", "text-decoration"];
function matchDesignHtml(desktopHtml, mobileHtml, doc, retainedTypography = typography) {
  const desktop = doc.createElement("div"), mobile = doc.createElement("div");
  desktop.innerHTML = desktopHtml;
  mobile.innerHTML = mobileHtml;
  const texts = (root) => {
    const result = [];
    const walk = (node) => {
      if (node.nodeType === 3) result.push(node);
      else node.childNodes.forEach(walk);
    };
    walk(root);
    return result;
  };
  const oldText = mobile.textContent || "", newText = desktop.textContent || "";
  let offset = 0, search = 0;
  const runs = texts(mobile).flatMap((node) => {
    const value = node.textContent || "", start = oldText === newText ? offset : newText.indexOf(value, search);
    offset += value.length;
    if (start < 0 || !value) return [];
    search = start + value.length;
    const styles = {};
    for (let parent = node.parentElement; parent && parent !== mobile; parent = parent.parentElement) for (const key of retainedTypography) if (!styles[key] && parent.style.getPropertyValue(key)) styles[key] = parent.style.getPropertyValue(key);
    return Object.keys(styles).length ? [{ start, end: start + value.length, styles }] : [];
  });
  desktop.querySelectorAll("[style],font[size]").forEach((node) => {
    retainedTypography.forEach((key) => node.style.removeProperty(key));
    node.removeAttribute("size");
  });
  offset = 0;
  for (const node of texts(desktop)) {
    const value = node.textContent || "", start = offset, end = start + value.length;
    offset = end;
    const overlaps = runs.filter((run) => run.start < end && run.end > start);
    if (!overlaps.length) continue;
    const points = [.../* @__PURE__ */ new Set([start, end, ...overlaps.flatMap((run) => [Math.max(start, run.start), Math.min(end, run.end)])])].sort((a, b) => a - b), fragment = doc.createDocumentFragment();
    for (let i = 0; i < points.length - 1; i++) {
      const from = points[i], to = points[i + 1], run = overlaps.find((run2) => run2.start <= from && run2.end >= to), text = doc.createTextNode(value.slice(from - start, to - start));
      if (run) {
        const span = doc.createElement("span");
        for (const [key, size] of Object.entries(run.styles)) span.style.setProperty(key, size);
        span.append(text);
        fragment.append(span);
      } else fragment.append(text);
    }
    node.replaceWith(fragment);
  }
  return desktop.innerHTML;
}
function matchDesktopDesignElement(element, phone, mergeHtml, copyImage = false) {
  const style = { ...element.style };
  for (const key of ["position", "width", "height", "rotation", "fontSize", "fontFamily", "fontWeight", "fontStyle", "textDecoration", "lineHeight", "paragraphSpacing", "padding", "paddingY"]) {
    if (phone.style[key] === void 0) delete style[key];
    else Object.assign(style, { [key]: phone.style[key] });
  }
  const next = {
    ...element,
    style,
    manualHeight: phone.manualHeight,
    layoutSpacing: phone.layoutSpacing,
    fullWidth: phone.fullWidth,
    fullWidthOriginal: phone.fullWidthOriginal,
    imageCrop: phone.imageCrop,
    imageAspectRatio: phone.imageAspectRatio,
    imageAspectRatioLinked: phone.imageAspectRatioLinked,
    contentHtml: mergeHtml(element.contentHtml || "", phone.contentHtml || "")
  };
  if (element.type === "image" && !copyImage) {
    next.content = phone.content;
    next.imageAlt = phone.imageAlt ?? element.imageAlt;
  }
  if (next.sectionBackground) {
    next.sectionBackground = { ...next.sectionBackground };
    for (const key of ["spaceAbove", "spaceBelow", "itemGap"]) next.sectionBackground[key] = phone.sectionBackground?.[key];
  }
  if (next.videoData && phone.videoData) next.videoData = { ...next.videoData, playButtonSize: phone.videoData.playButtonSize, playButtonX: phone.videoData.playButtonX, playButtonY: phone.videoData.playButtonY };
  if (next.benefitsList) {
    next.benefitsList = {
      ...next.benefitsList,
      iconSize: phone.benefitsList?.iconSize,
      iconGap: phone.benefitsList?.iconGap,
      rowGap: phone.benefitsList?.rowGap,
      itemFormats: next.benefitsList.items.map((text, index) => [
        ...(element.benefitsList?.itemFormats?.[index] || []).map((format) => ({ ...format, style: { ...format.style, fontSize: void 0, fontFamily: void 0, bold: void 0, italic: void 0, underline: void 0 } })),
        ...(phone.benefitsList?.itemFormats?.[index] || []).flatMap((format) => {
          const words = phone.benefitsList.items[index]?.slice(format.start, format.end) || "", start = text.indexOf(words);
          return words && start >= 0 ? [{ start, end: start + words.length, style: { fontSize: format.style.fontSize, fontFamily: format.style.fontFamily, bold: format.style.bold, italic: format.style.italic, underline: format.style.underline } }] : [];
        })
      ])
    };
  }
  const matched = freezeMobileEmailElement(element, next);
  if (element.type === "background") {
    const visible = element.visibility?.desktop !== false && element.hiddenByUser?.desktop !== true;
    matched.visibility = { ...element.visibility, mobile: visible };
    matched.hiddenByUser = { ...element.hiddenByUser, mobile: !visible };
  }
  return matched;
}
function matchBothVersionsHtml(source, target, doc) {
  const result = doc.createElement("div"), old = doc.createElement("div");
  result.innerHTML = matchDesignHtml(source, target, doc, [...typography, "line-height", "letter-spacing", "word-spacing"]);
  old.innerHTML = target;
  const blocks = [...old.querySelectorAll("p,div,li,ul,ol")];
  result.querySelectorAll("p,div,li,ul,ol").forEach((block, index) => {
    for (const name of ["margin", "margin-top", "margin-right", "margin-bottom", "margin-left", "padding", "padding-top", "padding-right", "padding-bottom", "padding-left", "text-indent", "line-height", "letter-spacing", "word-spacing"]) {
      const value = blocks[index]?.style.getPropertyValue(name);
      if (value) block.style.setProperty(name, value);
      else block.style.removeProperty(name);
    }
  });
  const images = [...old.querySelectorAll("img")];
  result.querySelectorAll("img").forEach((image, index) => {
    const previous = images[index];
    if (!previous) return;
    for (const name of ["width", "height"]) {
      const value = previous.getAttribute(name);
      if (value === null) image.removeAttribute(name);
      else image.setAttribute(name, value);
    }
    for (const name of ["width", "height", "min-width", "min-height", "max-width", "max-height", "object-fit", "object-position", "aspect-ratio", "box-sizing", "display", "vertical-align", "position", "top", "right", "bottom", "left", "transform", "transform-origin", "margin", "margin-top", "margin-right", "margin-bottom", "margin-left", "padding", "padding-top", "padding-right", "padding-bottom", "padding-left", "border-width", "border-top-width", "border-right-width", "border-bottom-width", "border-left-width", "border-radius"]) {
      const value = previous.style.getPropertyValue(name);
      if (value) image.style.setProperty(name, value);
      else image.style.removeProperty(name);
    }
  });
  return result.innerHTML;
}
function applyDesignToBothVersions(elements, sourceView, selected, phone, mergeHtml, heights) {
  const visible = (element, view) => element.visibility?.[view] !== false && element.hiddenByUser?.[view] !== true;
  const source = elements.map((element) => sourceView === "mobile" ? phone(element) : element);
  const target = elements.map((element) => sourceView === "mobile" ? element : phone(element));
  const targetView = sourceView === "mobile" ? "desktop" : "mobile";
  const sourceHeight = heights[sourceView], targetHeight = heights[targetView];
  const sourceById = new Map(source.map((item) => [item.id, item])), targetById = new Map(target.map((item) => [item.id, item]));
  const shown = source.filter((item) => visible(item, sourceView));
  const bands = getIndependentSectionBands(shown, shown.filter((item) => item.type !== "background").map((item) => [item]), sourceHeight);
  const ids = new Set(selected);
  for (const id of selected) {
    const band = bands.find((band2) => band2.id === id);
    if (band) {
      for (const item of source) if (item.type !== "background" && visible(item, sourceView) && item.style.position.y >= band.top - 0.01 && item.style.position.y + item.style.height <= band.top + band.height + 0.01) ids.add(item.id);
    }
  }
  const points = [{ from: 0, to: 0 }, { from: sourceHeight, to: targetHeight }, ...source.flatMap((item) => {
    const other = targetById.get(item.id);
    return item.type === "background" || !visible(item, sourceView) || !other || !visible(other, targetView) ? [] : [{ from: item.style.position.y, to: other.style.position.y }, { from: item.style.position.y + item.style.height, to: other.style.position.y + other.style.height }];
  })].sort((a, b) => a.from - b.from);
  const mapEdge = (value) => {
    const lower = [...points].reverse().find((point) => point.from <= value), upper = points.find((point) => point.from >= value);
    if (!lower) return upper?.to ?? value;
    if (!upper || upper.from === lower.from) return lower.to;
    return lower.to + (upper.to - lower.to) * (value - lower.from) / (upper.from - lower.from);
  };
  const addedBands = /* @__PURE__ */ new Map();
  for (const id of selected) {
    const from = sourceById.get(id), to = targetById.get(id), band = bands.find((band2) => band2.id === id);
    if (!from || !to || !band) continue;
    const members = source.filter((item) => item.type !== "background" && visible(item, sourceView) && item.style.position.y >= band.top - 0.01 && item.style.position.y + item.style.height <= band.top + band.height + 0.01);
    const contained = members.map((item) => targetById.get(item.id)).filter((item) => visible(item, targetView));
    const existing = visible(to, targetView) ? getIndependentSectionBands(target, target.filter((item) => item.type !== "background").map((item) => [item]), targetHeight).find((band2) => band2.id === id) : void 0;
    const top2 = existing?.top ?? Math.max(0, Math.min(mapEdge(band.top), ...contained.map((item) => item.style.position.y)));
    const bottom2 = existing ? existing.top + existing.height : Math.max(top2 + 1, mapEdge(band.top + band.height), ...contained.map((item) => item.style.position.y + item.style.height));
    if (target.some((item) => item.type !== "background" && visible(item, targetView) && !members.some((member) => member.id === item.id) && item.style.position.y < bottom2 - 0.01 && item.style.position.y + item.style.height > top2 + 0.01)) return elements;
    if (!existing) addedBands.set(id, { top: top2, bottom: bottom2 });
  }
  return elements.map((element) => {
    if (!ids.has(element.id)) return element;
    const from = sourceById.get(element.id), to = targetById.get(element.id);
    const matched = resolveIndependentEmailElement(matchDesktopDesignElement(from, to, mergeHtml, true));
    if (element.type === "background" && from.sectionBackground) {
      const band = bands.find((band2) => band2.id === element.id);
      if (!visible(to, targetView) && band) {
        const { top: top2, bottom: bottom2 } = addedBands.get(element.id);
        matched.style = { ...to.style, position: { ...to.style.position, y: top2 }, height: bottom2 - top2 };
        matched.sectionBackground = { ...from.sectionBackground, preciseEdges: true, stickAboveId: void 0, stickAboveEdge: void 0, stickBelowId: void 0, stickBelowEdge: void 0 };
      } else {
        matched.sectionBackground = {
          ...to.sectionBackground,
          color: from.sectionBackground.color,
          topLine: from.sectionBackground.topLine ? { ...from.sectionBackground.topLine, width: to.sectionBackground?.topLine?.width ?? from.sectionBackground.topLine.width } : void 0,
          bottomLine: from.sectionBackground.bottomLine ? { ...from.sectionBackground.bottomLine, width: to.sectionBackground?.bottomLine?.width ?? from.sectionBackground.bottomLine.width } : void 0
        };
      }
    }
    const { mobile: ignored, visibility: ignoredVisibility, hiddenByUser: ignoredHidden, ...properties } = matched;
    let result = sourceView === "desktop" ? freezeMobileEmailElement(element, matched) : freezeMobileEmailElement({ ...element, ...properties }, from);
    if (element.type === "background") {
      const show = visible(from, sourceView);
      result = { ...result, visibility: { ...element.visibility, [targetView]: show }, hiddenByUser: { ...element.hiddenByUser, [targetView]: !show } };
    }
    return result;
  });
}

// packages/email-editor/src/lib/email-editor-location.ts
function readEditorView(templateId) {
  try {
    return templateId && sessionStorage.getItem(`email-editor:view:${templateId}`) === "mobile" ? "mobile" : "desktop";
  } catch {
    return "desktop";
  }
}
function rememberEditorView(templateId, view) {
  if (!templateId) return;
  try {
    sessionStorage.setItem(`email-editor:view:${templateId}`, view);
  } catch {
  }
}

// packages/email-editor/src/email-saved-preview-control.tsx
import { jsx } from "react/jsx-runtime";
function EmailSavedPreviewControl({ canOpen, href, onHostOpen, onActivate }) {
  const className = "block w-full rounded-md border border-gray-200 p-2 text-left text-xs hover:bg-gray-50 disabled:opacity-50 aria-disabled:opacity-50";
  if (onHostOpen) return /* @__PURE__ */ jsx("button", { type: "button", disabled: !canOpen, className, onClick: (event) => {
    if (onActivate(event)) onHostOpen();
  }, children: "Open Preview Window" });
  if (!href) return /* @__PURE__ */ jsx("button", { type: "button", disabled: true, className, children: "Open Preview Window" });
  return /* @__PURE__ */ jsx("a", { href, target: "_blank", rel: "noopener noreferrer", "aria-disabled": !canOpen, className, onClick: (event) => {
    onActivate(event);
  }, children: "Open Preview Window" });
}

// packages/email-editor/src/email-symbol-picker.tsx
import { useEffect, useState } from "react";

// packages/email-editor/src/lib/email-symbols.ts
var EMAIL_SYMBOLS = [
  { id: "play", label: "Play", shape: '<path d="M8 4 21 12 8 20Z" fill="currentColor" stroke="none"/>' },
  { id: "play-circle", label: "Play in circle", shape: '<circle cx="12" cy="12" r="10"/><path d="m10 7 7 5-7 5Z" fill="currentColor" stroke="none"/>' },
  { id: "play-left", label: "Play left", shape: '<path d="m16 4-13 8 13 8Z" fill="currentColor" stroke="none"/>' },
  { id: "arrow-right", label: "Arrow right", shape: '<path d="M3 12h18m-8-8 8 8-8 8"/>' },
  { id: "arrow-left", label: "Arrow left", shape: '<path d="M21 12H3m8-8-8 8 8 8"/>' },
  { id: "arrow-up", label: "Arrow up", shape: '<path d="M12 21V3m-8 8 8-8 8 8"/>' },
  { id: "arrow-down", label: "Arrow down", shape: '<path d="M12 3v18m-8-8 8 8 8-8"/>' },
  { id: "chevron-right", label: "Chevron right", shape: '<path d="m8 4 8 8-8 8"/>' },
  { id: "chevron-left", label: "Chevron left", shape: '<path d="m16 4-8 8 8 8"/>' },
  { id: "check", label: "Tick", shape: '<path d="m3 12 6 6L21 6"/>' },
  { id: "star", label: "Star", shape: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1Z"/>' },
  { id: "heart", label: "Heart", shape: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>' },
  { id: "plus", label: "Plus", shape: '<path d="M12 3v18M3 12h18"/>' },
  { id: "info", label: "Information", shape: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10v.1"/>' },
  { id: "mail", label: "Envelope", shape: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7L22 6"/>' },
  { id: "calendar", label: "Calendar", shape: '<rect x="3" y="5" width="18" height="17" rx="2"/><path d="M16 2v6M8 2v6M3 11h18m-12 5h.1m5.9 0h.1"/>' }
];
function emailSymbol(id) {
  return EMAIL_SYMBOLS.find((item) => item.id === id);
}
function symbolSvg(id, color) {
  const symbol = emailSymbol(id);
  if (!symbol || !/^#[\da-f]{6}$/i.test(color)) throw new Error("Choose a valid symbol and colour.");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 24 24" color="${color}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${symbol.shape}</svg>`;
}
function savedSymbol(element) {
  const data = element.graphicData;
  return element.type === "image" && data?.kind === "email-symbol" && data.rasterUrl === element.content && typeof data.symbol === "string" && emailSymbol(data.symbol) && typeof data.color === "string" && /^#[\da-f]{6}$/i.test(data.color) ? { id: data.symbol, color: data.color } : void 0;
}
function symbolPosition(anchor, placement, canvasWidth, belowY, size = 40) {
  if (placement === "below") return { x: (canvasWidth - size) / 2, y: belowY };
  if (!anchor) throw new Error("Select a text box first, or choose Below selected item.");
  const x = placement === "left" ? anchor.position.x - size - 12 : anchor.position.x + anchor.width + 12;
  if (x < 0 || x + size > canvasWidth) throw new Error("Make the selected text box narrower to leave room for a symbol beside it.");
  return { x, y: anchor.position.y + Math.max(0, (anchor.height - size) / 2) };
}
async function rasterizeSymbol(id, color) {
  const url = URL.createObjectURL(new Blob([symbolSvg(id, color)], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Could not prepare this symbol."));
      image.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 192;
    canvas.height = 192;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare this symbol.");
    context.drawImage(image, 0, 0, 192, 192);
    const png = await new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not prepare this symbol.")), "image/png"));
    return new File([png], `symbol-${id}.png`, { type: "image/png" });
  } finally {
    URL.revokeObjectURL(url);
  }
}

// packages/email-editor/src/email-symbol-picker.tsx
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
function EmailSymbolPicker({ initial, replacing, mobile, onApply }) {
  const [id, setId] = useState(initial?.id || "play-circle");
  const [color, setColor] = useState(initial?.color || "#13412c");
  const [placement, setPlacement] = useState("below");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (initial) {
      setId(initial.id);
      setColor(initial.color);
    }
  }, [initial?.id, initial?.color]);
  const rgb = [1, 3, 5].map((offset) => parseInt(color.slice(offset, offset + 2), 16));
  const previewBackground = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 160 ? "#13412c" : "#ffffff";
  return /* @__PURE__ */ jsxs("details", { open: replacing || void 0, className: "color-picker-container", style: { border: "1px solid #cbd5e1", borderRadius: 8, padding: 10 }, children: [
    /* @__PURE__ */ jsx2("summary", { style: { cursor: "pointer", fontSize: 14, fontWeight: 600 }, children: replacing ? "Change symbol / colour" : "Icons / Symbols" }),
    /* @__PURE__ */ jsxs("div", { role: "group", "aria-label": "Symbol library", style: { display: "grid", gap: 12, paddingTop: 12 }, children: [
      /* @__PURE__ */ jsx2("div", { style: { display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6 }, children: EMAIL_SYMBOLS.map((symbol) => /* @__PURE__ */ jsx2(
        "button",
        {
          type: "button",
          "aria-label": symbol.label,
          "aria-pressed": id === symbol.id,
          disabled: busy,
          onClick: () => setId(symbol.id),
          style: { minHeight: 40, border: id === symbol.id ? "2px solid #00bb9f" : "1px solid #cbd5e1", borderRadius: 6, background: previewBackground, padding: 8, display: "grid", placeItems: "center" },
          children: /* @__PURE__ */ jsx2("span", { "aria-hidden": "true", style: { width: 24, height: 24, display: "block" }, dangerouslySetInnerHTML: { __html: symbolSvg(symbol.id, color).replaceAll("192", "24") } })
        },
        symbol.id
      )) }),
      /* @__PURE__ */ jsxs("label", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 13 }, children: [
        "Symbol colour",
        /* @__PURE__ */ jsx2("input", { "aria-label": "Symbol colour", type: "color", value: color, disabled: busy, onInput: (event) => setColor(event.currentTarget.value), onChange: (event) => setColor(event.target.value), style: { width: 48, height: 32 } })
      ] }),
      !replacing && !mobile && /* @__PURE__ */ jsxs("label", { style: { display: "grid", gap: 6, fontSize: 13 }, children: [
        "Desktop placement",
        /* @__PURE__ */ jsxs("select", { "aria-label": "Symbol placement", value: placement, disabled: busy, onChange: (event) => setPlacement(event.target.value), style: { width: "100%", padding: 8, border: "1px solid #cbd5e1", borderRadius: 6 }, children: [
          /* @__PURE__ */ jsx2("option", { value: "below", children: "Below selected item" }),
          /* @__PURE__ */ jsx2("option", { value: "left", children: "Left of selected item" }),
          /* @__PURE__ */ jsx2("option", { value: "right", children: "Right of selected item" })
        ] })
      ] }),
      /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, lineHeight: 1.5, color: "#526675" }, children: replacing ? "Changes apply only to the version you are editing. Use the normal image controls for size, position and link." : "Mobile starts below the selected item. You can move and resize each symbol independently, and add a link in its properties." }),
      error && /* @__PURE__ */ jsx2("p", { role: "alert", style: { margin: 0, fontSize: 12, color: "#b42318" }, children: error }),
      /* @__PURE__ */ jsx2(
        "button",
        {
          type: "button",
          disabled: busy,
          onClick: async () => {
            if (busy) return;
            setBusy(true);
            setError("");
            try {
              await onApply(id, color, placement);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Could not add the symbol.");
            } finally {
              setBusy(false);
            }
          },
          style: { padding: "9px 12px", border: "1px solid #13412c", borderRadius: 6, background: "#13412c", color: "#fff", fontSize: 13 },
          children: busy ? "Preparing symbol\u2026" : replacing ? "Apply symbol" : "Add symbol"
        }
      )
    ] })
  ] });
}

// packages/email-editor/src/lib/email-mobile-follow.ts
function loadedMobileFollowing(value, elements, legacyDefault = false) {
  return typeof value === "boolean" ? value : legacyDefault && !elements.some((element) => element.mobile?.independent);
}
function desktopFollowSnapshot(elements, width, color = "#ffffff", image = "") {
  return JSON.stringify({ width, color, image, elements: elements.map(({ mobile, visibility, hiddenByUser, ...element }) => ({ ...element, visible: visibility?.desktop !== false, hidden: hiddenByUser?.desktop === true })) });
}
function mobileFollowSnapshot(elements, height, color, image) {
  return JSON.stringify({ height, color, image, elements: elements.map((element) => ({ id: element.id, mobile: element.mobile, visible: element.visibility?.mobile !== false, hidden: element.hiddenByUser?.mobile === true })) });
}

// packages/email-editor/src/lib/email-saved-preview.ts
var attribute = (value) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function savedEmailPreviewShell(html, view, width) {
  const frameWidth = view === "mobile" ? "360px" : `${Math.max(640, Math.round(width) || 640)}px`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>Saved email preview</title><meta name="referrer" content="no-referrer"><style>body{margin:0;background:#eef2f6}iframe{display:block;border:0;margin:0 auto;width:${frameWidth};height:100vh;background:#fff}</style></head><body><iframe title="Saved email preview" sandbox="" srcdoc="${attribute(html)}"></iframe></body></html>`;
}

// packages/email-editor/src/lib/email-loaded-layout.ts
var loadedEmailAutoFit = (value) => value === true;
function measureLoadedEmailText(container) {
  const previous = { height: container.style.height, minHeight: container.style.minHeight, maxHeight: container.style.maxHeight, overflow: container.style.overflow };
  try {
    Object.assign(container.style, { height: "auto", minHeight: "0", maxHeight: "none", overflow: "visible" });
    return Math.ceil(container.scrollHeight);
  } finally {
    Object.assign(container.style, previous);
  }
}
function loadedEmailTextHeight(current, required, allowShrink = false) {
  if (!Number.isFinite(required)) return current;
  const fitted = Math.max(40, Math.ceil(required) + 2);
  if (required <= current && fitted >= current) return current;
  return allowShrink || fitted > Math.round(current) ? fitted : current;
}
function loadedPhoneAllowsShrink(phone, current, estimated, legacyEstimated) {
  if (phone?.independent && phone.manualHeight === true) return false;
  return phone?.heightManuallySet !== true || [estimated, legacyEstimated].some((value) => Number.isFinite(value) && Math.abs(Math.round(current) - Math.round(value)) <= 2);
}
function loadedPhoneShrinkStyles(elements, id, height) {
  const source = elements.find((item) => item.id === id), result = /* @__PURE__ */ new Map();
  if (!source || height >= source.style.height) return result;
  const oldBottom = source.style.position.y + source.style.height, delta = height - source.style.height;
  const overlaps = (a, b) => a.style.position.x + a.style.width > b.style.position.x + 1 && a.style.position.x < b.style.position.x + b.style.width - 1;
  const shifting = new Set(elements.filter((item) => item.id !== id && overlaps(item, source) && item.style.position.y >= oldBottom - 1).map((item) => item.id));
  for (const item of elements) {
    if (!shifting.has(item.id)) continue;
    let y = item.style.position.y + delta;
    for (const blocker of elements) {
      if (blocker.id === id || shifting.has(blocker.id) || blocker.type === "background" || !overlaps(item, blocker) || blocker.style.position.y >= item.style.position.y - 1) continue;
      const bottom2 = blocker.style.position.y + blocker.style.height;
      if (bottom2 <= source.style.position.y) continue;
      const gap = Math.max(0, item.style.position.y - Math.max(oldBottom, bottom2));
      y = Math.max(y, Math.min(item.style.position.y, bottom2 + gap));
    }
    if (y !== item.style.position.y) result.set(item.id, { ...item.style, position: { ...item.style.position, y } });
  }
  return result;
}
function loadedBrandHeader(element, width, logo, aliases = []) {
  const html = element.contentHtml || element.content || "";
  return element.type === "text" && element.style.position.x <= 2 && element.style.width >= width - 4 && element.style.position.y <= 30 && [logo, ...aliases].some((source) => source.length > 0 && html.includes(source));
}
function loadedBrandHeaders(source, phone, desktopWidth, logo, aliases = []) {
  const desktop = loadedBrandHeader(source, desktopWidth, logo, aliases);
  const hasPhoneGeometry = source.mobile?.independent === true || source.mobile?.style?.position !== void 0 || source.mobile?.style?.width !== void 0 || source.mobile?.fullWidth !== void 0;
  const borrowed = { ...phone, style: { ...phone.style, width: 360, position: { ...phone.style.position, x: 0 } } };
  const mobile = loadedBrandHeader(phone, 360, logo, aliases) || Boolean(desktop && !hasPhoneGeometry && loadedBrandHeader(borrowed, 360, logo, aliases));
  return { desktop, mobile };
}

// packages/email-editor/src/lib/email-mobile-guides.ts
var clamp = (n, min, max) => Math.max(min, Math.min(Math.max(min, max), n));
function snapMobileRect(rect, targets, canvas, options = {}) {
  const next = { ...rect }, guides = [], handle = options.handle, min = options.min ?? 1;
  const anchors = (r, axis) => [r[axis], r[axis] + r[axis === "x" ? "width" : "height"] / 2, r[axis] + r[axis === "x" ? "width" : "height"]];
  const all = [{ x: 0, y: 0, ...canvas, label: "Email" }, ...targets];
  for (const axis of ["x", "y"]) {
    const size = axis === "x" ? "width" : "height", low = axis === "x" ? "w" : "n", high = axis === "x" ? "e" : "s";
    if (handle && !handle.includes(low) && !handle.includes(high)) continue;
    const edges = anchors(next, axis), moving = handle ? [handle.includes(low) ? edges[0] : edges[2]] : edges;
    let best;
    if (!options.bypass) for (const target of all) for (const position of anchors(target, axis)) for (const point2 of moving) {
      const delta2 = position - point2;
      if (Math.abs(delta2) <= 6 && (!best || Math.abs(delta2) < Math.abs(best.delta))) best = { delta: delta2, position, label: target.label };
    }
    const point = moving[0], grid = options.bypass ? 0 : options.grid ?? 0;
    const delta = best?.delta ?? (grid ? Math.round(point / grid) * grid - point : 0);
    if (handle) {
      if (handle.includes(low)) {
        next[axis] += delta;
        next[size] -= delta;
      } else next[size] += delta;
      next[size] = Math.max(min, next[size]);
    } else next[axis] += delta;
    if (best) guides.push({ type: axis === "x" ? "vertical" : "horizontal", position: best.position, label: best.label });
  }
  if (handle && options.ratio) {
    const right = rect.x + rect.width, bottom2 = rect.y + rect.height;
    if (guides.some((g) => g.type === "vertical")) next.height = next.width / options.ratio;
    else if (guides.some((g) => g.type === "horizontal")) next.width = next.height * options.ratio;
    next.width = clamp(next.width, min, handle.includes("w") ? right : canvas.width - rect.x);
    next.height = next.width / options.ratio;
    if (handle.includes("w")) next.x = right - next.width;
    if (handle.includes("n")) next.y = bottom2 - next.height;
  }
  if (handle) {
    const right = next.x + next.width, bottom2 = next.y + next.height;
    next.x = Math.max(0, next.x);
    next.y = Math.max(0, next.y);
    next.width = clamp(right - next.x, min, canvas.width - next.x);
    next.height = Math.max(min, bottom2 - next.y);
  } else {
    next.x = clamp(next.x, 0, canvas.width - next.width);
    next.y = clamp(next.y, 0, canvas.height - next.height);
  }
  return { rect: next, guides: guides.filter((g) => anchors(next, g.type === "vertical" ? "x" : "y").some((p) => Math.abs(p - g.position) < 0.01)) };
}

// packages/email-editor/src/lib/email-element-alignment.ts
function alignEmailElement(element, canvas, action, target = { x: 0, y: 0, width: canvas.width, height: canvas.height }) {
  const original = element.style, style = { ...original, position: { ...original.position } };
  const maxX = Math.max(0, canvas.width - style.width), maxY = Math.max(0, canvas.height - style.height);
  if (action === "left") style.position.x = Math.max(0, Math.min(maxX, target.x));
  if (action === "center") style.position.x = Math.max(0, Math.min(maxX, target.x + (target.width - style.width) / 2));
  if (action === "right") style.position.x = Math.max(0, Math.min(maxX, target.x + target.width - style.width));
  if (action === "top") style.position.y = Math.max(0, Math.min(maxY, target.y));
  if (action === "middle") style.position.y = Math.max(0, Math.min(maxY, target.y + (target.height - style.height) / 2));
  if (action === "bottom") style.position.y = Math.max(0, Math.min(maxY, target.y + target.height - style.height));
  const media = element.type === "image" || element.type === "video" || element.type === "graphic";
  if (action === "full-width") {
    if (element.fullWidth) {
      const saved = element.fullWidthOriginal;
      return { fullWidth: false, fullWidthOriginal: void 0, style: saved ? { ...style, width: saved.width, height: saved.height, position: { ...style.position, x: saved.x } } : style };
    }
    const height = media ? Math.max(1, Math.round(style.height * canvas.width / Math.max(1, style.width))) : style.height;
    return { fullWidth: true, fullWidthOriginal: { width: style.width, height: style.height, x: style.position.x }, style: { ...style, width: canvas.width, height, position: { ...style.position, x: 0 } } };
  }
  if (action === "full-height") {
    style.position.y = 0;
    style.height = canvas.height;
    if (media) {
      const ratio = original.width / Math.max(1, original.height);
      style.width = Math.min(canvas.width, Math.max(1, Math.round(style.height * ratio)));
      style.height = Math.min(canvas.height, Math.max(1, Math.round(style.width / Math.max(0.01, ratio))));
      style.position.x = Math.max(0, Math.min(style.position.x, canvas.width - style.width));
    }
  }
  return { style };
}

// packages/email-editor/src/lib/email-text-line-gap.ts
function setSelectedLineGap(html, start, end, gap, doc) {
  const root = doc.createElement("div");
  root.innerHTML = html;
  Array.from(root.querySelectorAll("span")).reverse().forEach((span) => {
    if (span.classList.contains("email-text-gap")) return;
    if (span.style.display === "block" && span.style.marginBottom && span.style.lineHeight === "1.1") {
      span.style.removeProperty("display");
      span.style.removeProperty("margin-bottom");
      span.style.removeProperty("line-height");
      span.removeAttribute("data-email-text-gap");
      if (!span.getAttribute("style")) span.replaceWith(...Array.from(span.childNodes));
    }
  });
  root.querySelectorAll("span").forEach((span) => {
    if (!span.textContent && !span.querySelector("br,img")) span.remove();
  });
  const parts = [];
  let plain = "";
  const walk = (node) => {
    if (node.nodeType === 3) {
      const text = (node.nodeValue || "").replace(/\u00a0/g, " ").replace(/\r\n?/g, "\n");
      if (!text.trim()) return;
      parts.push({ node, start: plain.length, length: text.length });
      plain += text;
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node;
    if (el.tagName === "BR") {
      plain += "\n";
      return;
    }
    el.childNodes.forEach(walk);
    if (el.classList.contains("email-text-gap")) plain += "\n";
    else if (el.tagName === "P" || el.tagName === "DIV") plain += "\n\n";
    else if (el.tagName === "LI") plain += "\n";
  };
  root.childNodes.forEach(walk);
  if (!parts.length) return html;
  const low = Math.max(0, Math.min(plain.length, Math.min(start, end)));
  const high = Math.max(low, Math.min(plain.length, Math.max(start, end)));
  const lineStart = plain.lastIndexOf("\n", Math.max(0, low - 1)) + 1;
  const nextBreak = plain.indexOf("\n", high > low ? high - 1 : high);
  const lineEnd = nextBreak < 0 ? plain.length : nextBreak;
  const point = (offset, ending = false) => {
    const part = parts.find((p) => ending ? offset <= p.start + p.length && offset > p.start : offset < p.start + p.length) || parts[parts.length - 1];
    return { node: part.node, offset: Math.max(0, Math.min(part.length, offset - part.start)) };
  };
  const first = point(lineStart), last = point(lineEnd, true);
  const parent = first.node.parentElement?.closest(".email-text-gap");
  let wrapper;
  if (parent && parent.contains(last.node)) wrapper = parent;
  else {
    const range = doc.createRange();
    range.setStart(first.node, first.offset);
    range.setEnd(last.node, last.offset);
    wrapper = doc.createElement("span");
    wrapper.append(range.extractContents());
    range.insertNode(wrapper);
  }
  while (wrapper.parentElement && wrapper.parentElement !== root && ["SPAN", "A", "STRONG", "B", "EM", "I", "U", "S"].includes(wrapper.parentElement.tagName)) {
    const parent2 = wrapper.parentElement;
    const beforeRange = doc.createRange();
    beforeRange.selectNodeContents(parent2);
    beforeRange.setEndBefore(wrapper);
    const before = beforeRange.extractContents();
    const afterRange = doc.createRange();
    afterRange.selectNodeContents(parent2);
    afterRange.setStartAfter(wrapper);
    const after = afterRange.extractContents();
    const shell = parent2.cloneNode(false);
    shell.append(...Array.from(wrapper.childNodes));
    wrapper.append(shell);
    const nodes = [];
    for (const fragment of [before, after]) {
      const copy2 = parent2.cloneNode(false);
      copy2.append(fragment);
      if ((copy2.textContent || "").trim() || copy2.querySelector("br,img")) nodes.push(copy2);
      else nodes.push(doc.createTextNode(""));
    }
    parent2.replaceWith(nodes[0], wrapper, nodes[1]);
  }
  const value = Math.max(0, Math.min(64, Math.round(gap || 0)));
  wrapper.classList.add("email-text-gap");
  wrapper.setAttribute("data-email-text-gap", String(value));
  wrapper.style.display = "block";
  wrapper.style.marginBottom = `${value}px`;
  wrapper.style.lineHeight = "1.1";
  const block = wrapper.closest("p");
  if (block) {
    block.setAttribute("data-email-gap-after", "0");
    block.style.margin = "0";
  }
  let cursor = wrapper;
  while (cursor && cursor !== root) {
    let next = cursor.nextSibling;
    while (next && (next.nodeType === 3 && !(next.nodeValue || "").trim() || next.nodeType === 1 && !(next.textContent || "").trim() && !next.querySelector("br,img") && next.tagName !== "BR")) {
      const empty = next;
      next = next.nextSibling;
      empty.parentNode?.removeChild(empty);
    }
    if (next) {
      if (next.nodeType === 1) {
        const el = next;
        if (el.tagName === "BR") el.remove();
        else if (!(el.textContent || "").trim() && !el.querySelector("img")) el.querySelector("br")?.remove();
      }
      break;
    }
    cursor = cursor.parentNode;
  }
  root.querySelectorAll("span").forEach((span) => {
    if (!span.textContent && !span.querySelector("br,img")) span.remove();
  });
  return root.innerHTML;
}

// packages/email-editor/src/editor.tsx
import { useState as useState5, useEffect as useEffect4, useLayoutEffect, useRef as useRef3 } from "react";

// packages/email-editor/src/email-color-picker.tsx
import { useEffect as useEffect2, useRef, useState as useState2 } from "react";
import { jsx as jsx3 } from "react/jsx-runtime";
function normalizeEditorPickerHex(input) {
  const hex = input.trim().replace(/^#/, "");
  if (/^[0-9a-f]{6}$/i.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3}$/i.test(hex)) return `#${[...hex].map((char) => char.repeat(2)).join("")}`;
  return void 0;
}
function EmailColorInput({ value, label, onChange, onBeforeOpen, className = "", compact = false, id }) {
  const hex = normalizeEditorPickerHex(value || "") || "#000000";
  const [draft, setDraft] = useState2(hex);
  const last = useRef(null), prepared = useRef(false);
  useEffect2(() => {
    setDraft(hex);
    last.current = null;
  }, [hex]);
  const prepare = () => {
    if (!prepared.current) {
      onBeforeOpen?.();
      last.current = null;
      prepared.current = true;
    }
  };
  const change = (value2) => {
    const color = normalizeEditorPickerHex(value2);
    if (!color || color === last.current) return;
    last.current = color;
    setDraft(color);
    onChange(color);
  };
  return /* @__PURE__ */ jsx3(
    "input",
    {
      id,
      type: "color",
      "aria-label": label,
      title: label,
      value: draft,
      "data-editor-color-picker": true,
      className: `color-picker-container rounded border border-gray-300 bg-white cursor-pointer ${className}`,
      style: { width: compact ? 28 : "100%", height: compact ? 28 : 36, padding: 2, minWidth: 0 },
      onPointerDown: (event) => {
        if (event.button === 0) prepare();
      },
      onFocus: prepare,
      onClick: (event) => {
        if (event.detail === 0) prepare();
      },
      onInput: (event) => change(event.currentTarget.value),
      onChange: (event) => change(event.currentTarget.value),
      onBlur: () => {
        prepared.current = false;
      },
      onKeyDown: (event) => event.stopPropagation()
    }
  );
}
function EmailColorPicker({ value, onChange, onBeforeOpen, label, className, triggerClassName, id }) {
  return /* @__PURE__ */ jsx3(EmailColorInput, { value, onChange, onBeforeOpen, label, id, className: className || triggerClassName });
}
function EmailColorPickerPanel({ id, value, onChange }) {
  return /* @__PURE__ */ jsx3(EmailColorInput, { id, value, onChange, label: "Colour" });
}

// packages/email-editor/src/lib/email-inline-logo.ts
var INLINE_LOGO_TOKEN = "[Logo]";
var EMAIL_INLINE_BRAND = {name: "Helfi", src: "https://helfi.ai/brands/helfi-300.png", width: 90, height: 90, names: ["Helfi"]};
function isInlineLogo(image, brand) {
  return image.tagName === "IMG" && image.getAttribute("src") === brand.src;
}
function getInlineLogoWidth(html, brand, doc) {
  const root = doc.createElement("div");
  root.innerHTML = html;
  const image = Array.from(root.querySelectorAll("img")).find((image2) => isInlineLogo(image2, brand));
  const width = Number(image?.getAttribute("width"));
  return Number.isFinite(width) && width >= 24 ? Math.min(400, Math.round(width)) : brand.width;
}
function makeInlineLogo(doc, brand, requestedWidth = brand.width) {
  const width = Number.isFinite(requestedWidth) ? Math.max(24, Math.min(400, Math.round(requestedWidth))) : brand.width;
  const height = Math.max(1, Math.round(width * brand.height / brand.width));
  const image = doc.createElement("img");
  image.setAttribute("src", brand.src);
  image.setAttribute("alt", brand.name);
  image.setAttribute("width", String(width));
  image.setAttribute("height", String(height));
  image.className = "email-inline-logo";
  image.setAttribute("style", `display:inline-block;box-sizing:content-box;vertical-align:middle;width:${width}px;max-width:100%;height:${height}px;border:0;background-color:#ffffff;padding:4px;border-radius:3px;`);
  return image;
}
function inlineLogoHtmlToTokens(html, brand, doc) {
  if (!html.includes("<img")) return html;
  const root = doc.createElement("div");
  root.innerHTML = html;
  root.querySelectorAll("img").forEach((image) => {
    if (isInlineLogo(image, brand)) image.replaceWith(doc.createTextNode(INLINE_LOGO_TOKEN));
  });
  return root.innerHTML;
}
function expandInlineLogoTokens(html, brand, doc, referenceHtml = html) {
  if (!html.includes(INLINE_LOGO_TOKEN)) return html;
  const root = doc.createElement("div");
  root.innerHTML = html;
  const width = getInlineLogoWidth(referenceHtml, brand, doc);
  const walk = (node) => {
    if (node.nodeType === 3 && (node.nodeValue || "").includes(INLINE_LOGO_TOKEN)) {
      const fragment = doc.createDocumentFragment(), parts = (node.nodeValue || "").split(INLINE_LOGO_TOKEN);
      parts.forEach((part, index) => {
        if (index) fragment.append(makeInlineLogo(doc, brand, width));
        fragment.append(doc.createTextNode(part));
      });
      node.parentNode?.replaceChild(fragment, node);
    } else Array.from(node.childNodes).forEach(walk);
  };
  walk(root);
  return root.innerHTML;
}
function captureInlineLogoRange(root, range) {
  if (!root.contains(range.commonAncestorContainer)) return null;
  const path = (node) => {
    const result = [];
    while (node !== root) {
      const parent = node.parentNode;
      if (!parent) return null;
      result.unshift(Array.prototype.indexOf.call(parent.childNodes, node));
      node = parent;
    }
    return result;
  };
  const startPath = path(range.startContainer), endPath = path(range.endContainer);
  return startPath && endPath ? { html: root.innerHTML, startPath, startOffset: range.startOffset, endPath, endOffset: range.endOffset } : null;
}
function captureInlineLogoOffsets(html, start, end, brand, doc) {
  const root = doc.createElement("div");
  root.innerHTML = inlineLogoHtmlToTokens(html, brand, doc);
  let offset = 0;
  const positions = [];
  const walk = (node) => {
    if (node.nodeType === 3) {
      const text = (node.nodeValue || "").replace(/\u00a0/g, " ").replace(/\r\n?/g, "\n");
      if (!text.trim()) return;
      positions.push({ node, start: offset, length: text.length });
      offset += text.length;
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName;
    if (tag === "BR") {
      offset++;
      return;
    }
    node.childNodes.forEach(walk);
    if (tag === "P" || tag === "DIV") offset += 2;
    else if (tag === "LI") offset++;
  };
  root.childNodes.forEach(walk);
  const range = doc.createRange();
  if (!positions.length) {
    range.selectNodeContents(root);
    range.collapse(false);
    return captureInlineLogoRange(root, range);
  }
  const point = (value) => {
    const entry = positions.find((part) => value <= part.start + part.length) || positions[positions.length - 1];
    return { node: entry.node, offset: Math.max(0, Math.min(entry.length, value - entry.start)) };
  };
  const from = point(Math.min(start, end)), to = point(Math.max(start, end));
  range.setStart(from.node, from.offset);
  range.setEnd(to.node, to.offset);
  return captureInlineLogoRange(root, range);
}
function insertInlineLogoHtml(html, selection, brand, doc) {
  const root = doc.createElement("div");
  root.innerHTML = selection?.html ?? html;
  if (root.querySelector(`img[src="${brand.src}"]`)) return root.innerHTML;
  const range = doc.createRange();
  if (selection) {
    const resolve = (path) => path.reduce((node, index) => node?.childNodes[index], root);
    const start = resolve(selection.startPath), end = resolve(selection.endPath);
    if (!start || !end) return html;
    try {
      range.setStart(start, selection.startOffset);
      range.setEnd(end, selection.endOffset);
    } catch {
      return html;
    }
  } else {
    let found = false;
    const walk = (node) => {
      if (found) return;
      if (node.nodeType === 3) {
        const text = node.nodeValue || "", lower = text.toLowerCase();
        for (const name of brand.names) {
          const index = lower.indexOf(name.toLowerCase());
          if (index < 0) continue;
          range.setStart(node, index);
          range.setEnd(node, index + name.length);
          found = true;
          break;
        }
      } else node.childNodes.forEach(walk);
    };
    walk(root);
    if (!found) {
      range.selectNodeContents(root);
      range.collapse(false);
      range.insertNode(doc.createTextNode(" "));
      range.collapse(false);
    }
  }
  range.deleteContents();
  range.insertNode(makeInlineLogo(doc, brand));
  return expandInlineLogoTokens(root.innerHTML, brand, doc);
}
function removeInlineLogoHtml(html, brand, doc) {
  const root = doc.createElement("div");
  root.innerHTML = html;
  root.querySelectorAll("img").forEach((image) => {
    if (isInlineLogo(image, brand)) image.replaceWith(doc.createTextNode(brand.name));
  });
  return root.innerHTML;
}
function resizeInlineLogoHtml(html, width, brand, doc) {
  if (!Number.isFinite(width)) return html;
  const root = doc.createElement("div");
  root.innerHTML = html;
  root.querySelectorAll("img").forEach((image) => {
    if (isInlineLogo(image, brand)) image.replaceWith(makeInlineLogo(doc, brand, width));
  });
  return root.innerHTML;
}
function normalizeInlineLogoHtml(html, brand, doc) {
  if (!html || !html.includes(brand.src)) return html;
  const root = doc.createElement("div");
  root.innerHTML = html;
  root.querySelectorAll("img").forEach((image) => {
    if (isInlineLogo(image, brand)) image.replaceWith(makeInlineLogo(doc, brand, getInlineLogoWidth(image.outerHTML, brand, doc)));
  });
  return root.innerHTML;
}

// packages/email-editor/src/host.ts
function editorDesktopWidth(value, settings) {
  const bounds = settings || { min: 280, default: 640, max: 640 };
  if (![bounds.min, bounds.default, bounds.max].every(Number.isFinite) || bounds.min < 1 || bounds.min > bounds.default || bounds.default > bounds.max) throw new Error("Invalid editor canvas settings.");
  const width = typeof value === "number" && Number.isFinite(value) && value > 0 ? value : bounds.default;
  return Math.max(bounds.min, Math.min(bounds.max, width));
}
function mergeEditorExtensionPatch(resolved, patch) {
  const { style, graphicData, videoData, link, ...fields } = patch;
  const { id: ignoredId, type: ignoredType, mobile: ignoredMobile, ...safeFields } = fields;
  return {
    ...safeFields,
    ...style ? { style: { ...resolved.style, ...style, position: { ...resolved.style.position, ...style.position } } } : {},
    ...graphicData ? { graphicData: { ...resolved.graphicData, ...graphicData } } : {},
    ...videoData ? { videoData: { platform: "custom", url: "", ...resolved.videoData, ...videoData } } : {},
    ...link ? { link: { url: "", openInNewTab: false, ...resolved.link, ...link } } : {}
  };
}
function editorInlineBrand(settings) {
  const brand = settings?.inlineBrand || EMAIL_INLINE_BRAND;
  const width = settings?.inlineLogoWidth;
  if (width === void 0) return brand;
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(brand.width) || brand.width <= 0 || !Number.isFinite(brand.height) || brand.height <= 0) throw new Error("Invalid editor logo dimensions.");
  return { ...brand, width, height: width * brand.height / brand.width };
}
function preserveEditorVideoAppearance(video) {
  const appearance = {};
  for (const key of ["playButtonColor", "playIconColor", "playButtonOpacity", "playButtonSize", "playButtonX", "playButtonY"]) {
    if (video?.[key] !== void 0) Object.assign(appearance, { [key]: video[key] });
  }
  return appearance;
}
function editorDefaultFontSize(type, view, level = 1, host) {
  const sizes = host?.textSizes;
  if (!sizes) return void 0;
  return type === "text" ? sizes.body : type === "button" ? sizes.button : type === "heading" ? level === 1 ? view === "mobile" ? sizes.mobileHeading : sizes.heading : sizes.subheading : void 0;
}

// packages/email-editor/src/bridge.tsx
import { createContext, useContext, useEffect as useEffect3, useState as useState3 } from "react";
import { createPortal } from "react-dom";
import { Fragment, jsx as jsx4, jsxs as jsxs2 } from "react/jsx-runtime";
var Bridge = createContext(null);
function EditorProvider({ value, children }) {
  return /* @__PURE__ */ jsx4(Bridge.Provider, { value, children });
}
function useEditorBridge() {
  const value = useContext(Bridge);
  if (!value) throw new Error("Open the editor from Helfi templates.");
  return value;
}
var askListener;
var askInline = (message, initial = "") => new Promise((resolve) => {
  if (askListener) askListener({ message, initial, answer: resolve });
  else resolve(null);
});
var notify = (message) => window.dispatchEvent(new CustomEvent("campaign-message", { detail: message }));
function useInlineMessage() {
  return notify;
}
function EditorMessages() {
  const [message, setMessage] = useState3(""), [question, setQuestion] = useState3(null), [value, setValue] = useState3("");
  useEffect3(() => {
    const listener = (e) => setMessage(e.detail);
    window.addEventListener("campaign-message", listener);
    askListener = (q) => {
      setQuestion(q);
      setValue(q.initial);
    };
    return () => {
      window.removeEventListener("campaign-message", listener);
      askListener = void 0;
    };
  }, []);
  return createPortal(/* @__PURE__ */ jsxs2(Fragment, { children: [
    message ? /* @__PURE__ */ jsxs2("div", { role: "status", style: { position: "fixed", bottom: 20, left: 20, right: 20, zIndex: 999999, padding: 16, background: "#eaf6ef", color: "#13412c", border: "1px solid #bacddd", borderRadius: 8 }, children: [
      message,
      /* @__PURE__ */ jsx4("button", { onClick: () => setMessage(""), style: { float: "right" }, children: "Dismiss" })
    ] }) : null,
    question ? /* @__PURE__ */ jsx4("div", { style: { position: "fixed", inset: 0, zIndex: 999999, background: "#132a4266", display: "grid", placeItems: "center" }, children: /* @__PURE__ */ jsxs2("form", { role: "dialog", "aria-modal": "true", "aria-label": question.message, onSubmit: (e) => {
      e.preventDefault();
      question.answer(value);
      setQuestion(null);
    }, style: { padding: 24, background: "white", borderRadius: 12, width: "min(90%,460px)" }, children: [
      /* @__PURE__ */ jsxs2("label", { children: [
        question.message,
        /* @__PURE__ */ jsx4("input", { value, onChange: (e) => setValue(e.target.value), style: { display: "block", width: "100%", border: "1px solid #b7c5d2", padding: 10, margin: "12px 0" } })
      ] }),
      /* @__PURE__ */ jsx4("button", { type: "submit", children: "Apply" }),
      /* @__PURE__ */ jsx4("button", { type: "button", onClick: () => {
        question.answer(null);
        setQuestion(null);
      }, children: "Cancel" })
    ] }) }) : null
  ] }), document.body);
}

// packages/email-editor/src/navigation.ts
function useSearchParams() {
  const bridge = useEditorBridge();
  return new URLSearchParams(bridge.id ? { id: bridge.id } : {});
}
function useRouter() {
  const bridge = useEditorBridge();
  return { async push(path, _options) {
    if (path.startsWith("/dashboard/")) {
      const saves = [];
      window.dispatchEvent(new CustomEvent("helfi-editor-before-back", { detail: { waitUntil: (promise) => saves.push(promise) } }));
      if ((await Promise.all(saves)).every(Boolean)) bridge.close();
    } else bridge.setId(new URL(path, "https://helfi.ai").searchParams.get("id") || "");
  } };
}

// node_modules/lucide-react/dist/esm/createLucideIcon.js
import { forwardRef as forwardRef2, createElement as createElement2 } from "react";

// node_modules/lucide-react/dist/esm/shared/src/utils.js
var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
var mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();

// node_modules/lucide-react/dist/esm/Icon.js
import { forwardRef, createElement } from "react";

// node_modules/lucide-react/dist/esm/defaultAttributes.js
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};

// node_modules/lucide-react/dist/esm/Icon.js
var Icon = forwardRef(
  function CampaignIcon({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) {
    return createElement(
      "svg",
      {
        ref,
        ...defaultAttributes,
        width: size,
        height: size,
        stroke: color,
        strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
        className: mergeClasses("lucide", className),
        ...rest
      },
      [
        ...iconNode.map(([tag, attrs]) => createElement(tag, attrs)),
        ...Array.isArray(children) ? children : [children]
      ]
    );
  }
);

// node_modules/lucide-react/dist/esm/createLucideIcon.js
var createLucideIcon = (iconName, iconNode) => {
  const Component = forwardRef2(
    ({ className, ...props }, ref) => createElement2(Icon, {
      ref,
      iconNode,
      className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
      ...props
    })
  );
  Component.displayName = `${iconName}`;
  return Component;
};

// node_modules/lucide-react/dist/esm/icons/arrow-up-down.js
var ArrowUpDown = createLucideIcon("ArrowUpDown", [
  ["path", { d: "m21 16-4 4-4-4", key: "f6ql7i" }],
  ["path", { d: "M17 20V4", key: "1ejh1v" }],
  ["path", { d: "m3 8 4-4 4 4", key: "11wl7u" }],
  ["path", { d: "M7 4v16", key: "1glfcx" }]
]);

// node_modules/lucide-react/dist/esm/icons/bold.js
var Bold = createLucideIcon("Bold", [
  [
    "path",
    { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8", key: "mg9rjx" }
  ]
]);

// node_modules/lucide-react/dist/esm/icons/chevron-down.js
var ChevronDown = createLucideIcon("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);

// node_modules/lucide-react/dist/esm/icons/chevron-up.js
var ChevronUp = createLucideIcon("ChevronUp", [["path", { d: "m18 15-6-6-6 6", key: "153udz" }]]);

// node_modules/lucide-react/dist/esm/icons/clipboard-paste.js
var ClipboardPaste = createLucideIcon("ClipboardPaste", [
  [
    "path",
    { d: "M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z", key: "1pp7kr" }
  ],
  [
    "path",
    {
      d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10",
      key: "2ik1ml"
    }
  ],
  ["path", { d: "m17 10 4 4-4 4", key: "vp2hj1" }]
]);

// node_modules/lucide-react/dist/esm/icons/copy.js
var Copy = createLucideIcon("Copy", [
  ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
  ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
]);

// node_modules/lucide-react/dist/esm/icons/eye.js
var Eye = createLucideIcon("Eye", [
  [
    "path",
    {
      d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
      key: "1nclc0"
    }
  ],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
]);

// node_modules/lucide-react/dist/esm/icons/group.js
var Group = createLucideIcon("Group", [
  ["path", { d: "M3 7V5c0-1.1.9-2 2-2h2", key: "adw53z" }],
  ["path", { d: "M17 3h2c1.1 0 2 .9 2 2v2", key: "an4l38" }],
  ["path", { d: "M21 17v2c0 1.1-.9 2-2 2h-2", key: "144t0e" }],
  ["path", { d: "M7 21H5c-1.1 0-2-.9-2-2v-2", key: "rtnfgi" }],
  ["rect", { width: "7", height: "5", x: "7", y: "7", rx: "1", key: "1eyiv7" }],
  ["rect", { width: "7", height: "5", x: "10", y: "12", rx: "1", key: "1qlmkx" }]
]);

// node_modules/lucide-react/dist/esm/icons/heading.js
var Heading = createLucideIcon("Heading", [
  ["path", { d: "M6 12h12", key: "8npq4p" }],
  ["path", { d: "M6 20V4", key: "1w1bmo" }],
  ["path", { d: "M18 20V4", key: "o2hl4u" }]
]);

// node_modules/lucide-react/dist/esm/icons/image.js
var Image2 = createLucideIcon("Image", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
  ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
  ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
]);

// node_modules/lucide-react/dist/esm/icons/italic.js
var Italic = createLucideIcon("Italic", [
  ["line", { x1: "19", x2: "10", y1: "4", y2: "4", key: "15jd3p" }],
  ["line", { x1: "14", x2: "5", y1: "20", y2: "20", key: "bu0au3" }],
  ["line", { x1: "15", x2: "9", y1: "4", y2: "20", key: "uljnxc" }]
]);

// node_modules/lucide-react/dist/esm/icons/link-2.js
var Link2 = createLucideIcon("Link2", [
  ["path", { d: "M9 17H7A5 5 0 0 1 7 7h2", key: "8i5ue5" }],
  ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2", key: "1b9ql8" }],
  ["line", { x1: "8", x2: "16", y1: "12", y2: "12", key: "1jonct" }]
]);

// node_modules/lucide-react/dist/esm/icons/maximize-2.js
var Maximize2 = createLucideIcon("Maximize2", [
  ["polyline", { points: "15 3 21 3 21 9", key: "mznyad" }],
  ["polyline", { points: "9 21 3 21 3 15", key: "1avn1i" }],
  ["line", { x1: "21", x2: "14", y1: "3", y2: "10", key: "ota7mn" }],
  ["line", { x1: "3", x2: "10", y1: "21", y2: "14", key: "1atl0r" }]
]);

// node_modules/lucide-react/dist/esm/icons/minimize-2.js
var Minimize2 = createLucideIcon("Minimize2", [
  ["polyline", { points: "4 14 10 14 10 20", key: "11kfnr" }],
  ["polyline", { points: "20 10 14 10 14 4", key: "rlmsce" }],
  ["line", { x1: "14", x2: "21", y1: "10", y2: "3", key: "o5lafz" }],
  ["line", { x1: "3", x2: "10", y1: "21", y2: "14", key: "1atl0r" }]
]);

// node_modules/lucide-react/dist/esm/icons/minus.js
var Minus = createLucideIcon("Minus", [["path", { d: "M5 12h14", key: "1ays0h" }]]);

// node_modules/lucide-react/dist/esm/icons/monitor.js
var Monitor = createLucideIcon("Monitor", [
  ["rect", { width: "20", height: "14", x: "2", y: "3", rx: "2", key: "48i651" }],
  ["line", { x1: "8", x2: "16", y1: "21", y2: "21", key: "1svkeh" }],
  ["line", { x1: "12", x2: "12", y1: "17", y2: "21", key: "vw1qmm" }]
]);

// node_modules/lucide-react/dist/esm/icons/mouse-pointer-click.js
var MousePointerClick = createLucideIcon("MousePointerClick", [
  ["path", { d: "M14 4.1 12 6", key: "ita8i4" }],
  ["path", { d: "m5.1 8-2.9-.8", key: "1go3kf" }],
  ["path", { d: "m6 12-1.9 2", key: "mnht97" }],
  ["path", { d: "M7.2 2.2 8 5.1", key: "1cfko1" }],
  [
    "path",
    {
      d: "M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z",
      key: "s0h3yz"
    }
  ]
]);

// node_modules/lucide-react/dist/esm/icons/palette.js
var Palette = createLucideIcon("Palette", [
  ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor", key: "1okk4w" }],
  ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor", key: "f64h9f" }],
  ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor", key: "fotxhn" }],
  ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor", key: "qy21gx" }],
  [
    "path",
    {
      d: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z",
      key: "12rzf8"
    }
  ]
]);

// node_modules/lucide-react/dist/esm/icons/redo-2.js
var Redo2 = createLucideIcon("Redo2", [
  ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
  ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13", key: "6uklza" }]
]);

// node_modules/lucide-react/dist/esm/icons/smartphone.js
var Smartphone = createLucideIcon("Smartphone", [
  ["rect", { width: "14", height: "20", x: "5", y: "2", rx: "2", ry: "2", key: "1yt0o3" }],
  ["path", { d: "M12 18h.01", key: "mhygvu" }]
]);

// node_modules/lucide-react/dist/esm/icons/trash-2.js
var Trash2 = createLucideIcon("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
]);

// node_modules/lucide-react/dist/esm/icons/type.js
var Type = createLucideIcon("Type", [
  ["polyline", { points: "4 7 4 4 20 4 20 7", key: "1nosan" }],
  ["line", { x1: "9", x2: "15", y1: "20", y2: "20", key: "swin9y" }],
  ["line", { x1: "12", x2: "12", y1: "4", y2: "20", key: "1tx1rr" }]
]);

// node_modules/lucide-react/dist/esm/icons/underline.js
var Underline = createLucideIcon("Underline", [
  ["path", { d: "M6 4v6a6 6 0 0 0 12 0V4", key: "9kb039" }],
  ["line", { x1: "4", x2: "20", y1: "20", y2: "20", key: "nun2al" }]
]);

// node_modules/lucide-react/dist/esm/icons/undo-2.js
var Undo2 = createLucideIcon("Undo2", [
  ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
  ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11", key: "f3b9sd" }]
]);

// node_modules/lucide-react/dist/esm/icons/ungroup.js
var Ungroup = createLucideIcon("Ungroup", [
  ["rect", { width: "8", height: "6", x: "5", y: "4", rx: "1", key: "nzclkv" }],
  ["rect", { width: "8", height: "6", x: "11", y: "14", rx: "1", key: "4tytwb" }]
]);

// node_modules/lucide-react/dist/esm/icons/video.js
var Video = createLucideIcon("Video", [
  [
    "path",
    {
      d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5",
      key: "ftymec"
    }
  ],
  ["rect", { x: "2", y: "6", width: "14", height: "12", rx: "2", key: "158x01" }]
]);

// packages/email-editor/src/lib/editor-constants.ts
var SNAP_TOLERANCE = 8;
var ROTATE_SNAP_DEGREES = [0, 15, 30, 45, 60, 90];
var GRID_CELL_SIZE = 200;
var RESIZE_SNAP_TOLERANCE = 6;
var RESIZE_SNAP_RELEASE_FACTOR = 1.5;
var SIZE_MATCH_TOLERANCE = 6;

// packages/email-editor/src/lib/email-mobile-order.ts
function getMobileSectionOrder(sections) {
  return sections.flatMap((section) => {
    const columns = [];
    for (const item of [...section].sort((a, b) => a.style.position.x - b.style.position.x)) {
      const right = item.style.position.x + item.style.width;
      const column = columns.at(-1);
      if (column && item.style.position.x < column.right - 0.5) {
        column.right = Math.max(column.right, right);
        column.items.push(item);
      } else columns.push({ right, items: [item] });
    }
    return columns.flatMap((column) => column.items.sort((a, b) => a.style.position.y - b.style.position.y).map((item) => item.id));
  });
}
function reorderMobileSectionsPreservingLayout(input, backgrounds, orderedIds, canvasHeight) {
  if (!input.length) return { rows: input, backgrounds };
  const top2 = (row) => Math.min(...row.map((item) => item.style.position.y));
  const bottom2 = (rows2) => Math.max(...rows2.flat().map((item) => item.style.position.y + item.style.height));
  const joins = /* @__PURE__ */ new Set();
  for (const { start, end } of getSectionRanges(input)) for (let index = start + 1; index <= end; index++) joins.add(index);
  const bands = getIndependentSectionBands([...input.flat(), ...backgrounds], input, canvasHeight);
  for (const band of bands) {
    const indexes = input.flatMap((row, index) => top2(row) >= band.top - 0.01 && bottom2([row]) <= band.top + band.height + 0.01 ? [index] : []);
    if (indexes.length && indexes.at(-1) - indexes[0] + 1 === indexes.length) {
      for (let index = indexes[0] + 1; index <= indexes.at(-1); index++) joins.add(index);
    }
  }
  const units = [];
  input.forEach((row, index) => {
    if (joins.has(index)) units.at(-1).end = index;
    else units.push({ start: index, end: index, gap: top2(row) - (index ? bottom2(input.slice(0, index)) : 0) });
  });
  const rank = new Map(orderedIds.map((id, index) => [id, index]));
  const priority = (unit) => Math.min(...input.slice(unit.start, unit.end + 1).flat().map((item) => rank.get(item.id) ?? Number.MAX_SAFE_INTEGER));
  const ordered = [...units].sort((a, b) => priority(a) - priority(b) || a.start - b.start);
  if (ordered.every((unit, index) => unit === units[index])) return { rows: input, backgrounds };
  const rows = retainSectionSpaces(input, canvasHeight);
  const offsets = /* @__PURE__ */ new Map();
  let cursor = top2(rows[0]);
  const output = ordered.flatMap((unit, index) => {
    const source = rows.slice(unit.start, unit.end + 1);
    if (index) cursor += unit.gap;
    const delta = cursor - top2(source[0]);
    const moved = source.map((row) => row.map((item) => {
      offsets.set(item.id, delta);
      return { ...item, style: { ...item.style, position: { ...item.style.position, y: item.style.position.y + delta } } };
    }));
    cursor = bottom2(moved);
    return moved;
  });
  const movedBackgrounds = backgrounds.map((item) => {
    const band = bands.find((band2) => band2.id === item.id);
    if (!band) return item;
    const members = input.flat().filter((content) => content.style.position.y >= band.top - 0.01 && content.style.position.y + content.style.height <= band.top + band.height + 0.01);
    const delta = members.length ? offsets.get(members[0].id) ?? 0 : 0;
    return delta ? { ...item, style: { ...item.style, position: { ...item.style.position, y: item.style.position.y + delta } } } : item;
  });
  return { rows: output, backgrounds: movedBackgrounds };
}

// packages/email-editor/src/lib/email-section-item-gap.ts
var top = (row) => Math.min(...row.map((item) => item.style.position.y));
var bottom = (row) => Math.max(...row.map((item) => item.style.position.y + item.style.height));
function getSectionItemRanges(rows, backgrounds, id, canvasHeight) {
  const attached = getSectionRanges(rows).filter((range) => range.item.id === id);
  if (attached.length) return attached.map(({ start, end }) => ({ start, end }));
  const band = getIndependentSectionBands([...rows.flat(), ...backgrounds], rows, canvasHeight).find((band2) => band2.id === id);
  if (!band) return [];
  const indexes = rows.flatMap((row, index) => top(row) >= band.top - 0.01 && bottom(row) <= band.top + band.height + 0.01 ? [index] : []);
  return indexes.length && indexes.at(-1) - indexes[0] + 1 === indexes.length ? [{ start: indexes[0], end: indexes.at(-1) }] : [];
}
function getSectionItemGap(rows, backgrounds, id, canvasHeight) {
  const gaps = getSectionItemRanges(rows, backgrounds, id, canvasHeight).flatMap(({ start, end }) => rows.slice(start + 1, end + 1).map((row, offset) => top(row) - bottom(rows[start + offset])));
  if (!gaps.length || gaps.some((gap) => Math.abs(gap - gaps[0]) > 0.01)) return void 0;
  return Math.max(0, Math.round(gaps[0] * 1e3) / 1e3);
}
function getBackgroundInsideSpace(rows, backgrounds, id, side, canvasHeight) {
  const range = getSectionItemRanges(rows, backgrounds, id, canvasHeight)[0];
  const band = getIndependentSectionBands([...rows.flat(), ...backgrounds], rows, canvasHeight).find((band2) => band2.id === id);
  if (!range || !band) return void 0;
  return Math.max(0, Math.round((side === "above" ? top(rows[range.start]) - band.top : band.top + band.height - bottom(rows[range.end])) * 1e3) / 1e3);
}
function setBackgroundInsideSpace(input, backgrounds, id, side, value, canvasHeight) {
  const current = getBackgroundInsideSpace(input, backgrounds, id, side, canvasHeight);
  if (current === void 0 || !Number.isFinite(value) || value < 0 || value > 500 || value === current) return { rows: input, backgrounds };
  const range = getSectionItemRanges(input, backgrounds, id, canvasHeight)[0];
  const rows = retainSectionSpaces(input, canvasHeight);
  const delta = value - current, firstMoved = side === "above" ? range.start : range.end + 1;
  const boundary = rows[firstMoved] ? top(rows[firstMoved]) : Infinity;
  const changed = rows.map((row, index) => row.map((item) => ({
    ...item,
    style: { ...item.style, position: { ...item.style.position, y: item.style.position.y + (index >= firstMoved ? delta : 0) } }
  })));
  const bands = getIndependentSectionBands([...rows.flat(), ...backgrounds], rows, canvasHeight);
  const movedBackgrounds = backgrounds.map((item) => {
    const band = bands.find((band2) => band2.id === item.id);
    if (!band) return item;
    const y = band.top + (item.id !== id && band.top >= boundary - 0.01 ? delta : 0);
    const end = band.top + band.height + (item.id === id || band.top + band.height >= boundary - 0.01 ? delta : 0);
    const sectionBackground = { ...item.sectionBackground, preciseEdges: true };
    const updated = { ...item, sectionBackground, style: { ...item.style, position: { ...item.style.position, y }, height: Math.max(1, end - y) } };
    const linked = getIndependentSectionBands([...changed.flat(), updated], changed, canvasHeight + delta)[0];
    return { ...updated, sectionBackground: {
      ...sectionBackground,
      ...linked && Math.abs(linked.top - y) > 0.01 ? { stickAboveId: void 0, stickAboveEdge: void 0 } : {},
      ...item.id === id && item.sectionBackground?.endAtEmail || linked && Math.abs(linked.top + linked.height - end) > 0.01 ? { stickBelowId: void 0, stickBelowEdge: void 0, endAtEmail: false } : {}
    } };
  });
  return { rows: changed, backgrounds: movedBackgrounds };
}
function setSectionItemGap(input, backgrounds, id, gap, canvasHeight) {
  if (!Number.isFinite(gap) || gap < 0 || gap > 220) return { rows: input, backgrounds };
  const ranges = getSectionItemRanges(input, backgrounds, id, canvasHeight);
  if (!ranges.some((range) => range.end > range.start)) return { rows: input, backgrounds };
  const rows = retainSectionSpaces(input, canvasHeight);
  const boundaries = /* @__PURE__ */ new Map();
  for (const { start, end } of ranges) for (let index = start + 1; index <= end; index++) {
    boundaries.set(index, gap - (top(rows[index]) - bottom(rows[index - 1])));
  }
  let offset = 0;
  const changed = rows.map((row, index) => {
    offset += boundaries.get(index) ?? 0;
    return row.map((item) => ({
      ...item,
      ...item.id === id && item.sectionBackground ? { sectionBackground: { ...item.sectionBackground, itemGap: gap } } : {},
      layoutSpacing: {
        ...item.layoutSpacing,
        ...boundaries.has(index) ? { above: gap, aboveCustom: true } : {},
        ...boundaries.has(index + 1) ? { below: gap, belowCustom: true } : {}
      },
      style: { ...item.style, position: { ...item.style.position, y: item.style.position.y + offset } }
    }));
  });
  const shiftAt = (y) => [...boundaries].reduce((sum, [index, delta]) => sum + (y >= top(rows[index]) - 0.01 ? delta : 0), 0);
  const bands = getIndependentSectionBands([...rows.flat(), ...backgrounds], rows, canvasHeight);
  const movedBackgrounds = backgrounds.map((item) => {
    const band = bands.find((band2) => band2.id === item.id);
    if (!band) return item;
    const y = band.top + shiftAt(band.top);
    const end = band.top + band.height + shiftAt(band.top + band.height);
    return {
      ...item,
      ...item.id === id && item.sectionBackground ? { sectionBackground: { ...item.sectionBackground, itemGap: gap } } : {},
      style: { ...item.style, position: { ...item.style.position, y }, height: Math.max(1, end - y) }
    };
  });
  return { rows: changed, backgrounds: movedBackgrounds };
}

// packages/email-editor/src/lib/email-editor-text-box-height.ts
function isTextBoxElement(type) {
  return type === "text" || type === "heading";
}
function resolveTextBoxHeight(options) {
  const minHeight = Math.max(1, Math.round(options.minHeight || 1));
  const currentHeight = Math.max(minHeight, Math.round(options.currentHeight || minHeight));
  const measuredHeight = Math.max(minHeight, Math.round(options.measuredHeight || minHeight));
  return options.manualHeight === true ? currentHeight : measuredHeight;
}
function protectLoadedTextBoxHeights(element) {
  if (!isTextBoxElement(element.type)) return element;
  const mobile = element.mobile ? {
    ...element.mobile,
    manualHeight: element.mobile.manualHeight ?? true
  } : element.mobile;
  return {
    ...element,
    manualHeight: element.manualHeight ?? true,
    ...mobile ? { mobile } : {}
  };
}

// packages/email-editor/src/lib/email-phone-link.ts
var MOBILE_PHONE_LINE_STYLE = "display:inline-block; padding-bottom:3px; border-bottom:1px solid #ffffff;";
function formatEmailPhoneLinks(html, mobile = false) {
  return html.replace(/(<a\b[^>]*>)([\s\S]*?)(<\/a>)/gi, (anchor, tag, content, closing) => {
    if (!/\shref\s*=\s*(["'])tel:/i.test(tag) || /<(?:img|table|svg)\b/i.test(content)) return anchor;
    const number = content.replace(/<[^>]*>/g, "").replace(/&nbsp;|&#160;/gi, " ").trim();
    if (!/^\+?[\d().\s-]+$/.test(number) || number.replace(/\D/g, "").length < 3) return anchor;
    const stylePattern = /\sstyle\s*=\s*(["'])([\s\S]*?)\1/i;
    const styled = tag.match(stylePattern);
    const priorStyle = (styled?.[2] ?? "").replace(/(^|;)\s*text-decoration(?:-[\w-]+)?\s*:[^;]*(?:;|$)/gi, "$1").trim();
    const color = /(?:^|;)\s*color\s*:/i.test(priorStyle) ? "" : "color:inherit; ";
    const additions = `${color}text-decoration:none !important; ${mobile ? MOBILE_PHONE_LINE_STYLE : ""}`;
    const style = `${priorStyle}${priorStyle && !priorStyle.endsWith(";") ? ";" : ""} ${additions}`.trim();
    let result = styled ? tag.replace(stylePattern, (_match, quote) => ` style=${quote}${style}${quote}`) : tag.replace(/>$/, ` style="${style}">`);
    const classPattern = /\sclass\s*=\s*(["'])([\s\S]*?)\1/i;
    const className = result.match(classPattern);
    if (!className) result = result.replace(/>$/, ' class="email-phone-link">');
    else if (!className[2].split(/\s+/).includes("email-phone-link")) {
      result = result.replace(classPattern, (_match, quote, value) => ` class=${quote}${value} email-phone-link${quote}`);
    }
    return result + content + closing;
  });
}

// packages/email-editor/src/lib/email-heading-html.ts
var arialBlack = /^\s*['"]?Arial Black['"]?\s*(?:,|$)/i;
var mobileArialBlackFamily = "Arial Black, Avenir Next, -apple-system, Arial, sans-serif";
function mobileHeadingFontFamily(family) {
  return arialBlack.test(family || "") ? mobileArialBlackFamily : family;
}
function emailHeadingWeight(style) {
  return arialBlack.test(style.fontFamily || "") ? "900" : style.fontWeight;
}
function trimCenteredHeadingEdges(html, align) {
  if (align !== "center") return html;
  const tokens = html.split(/(<(?:[^>"']|"[^"]*"|'[^']*')+>)/g);
  function trimFrom(start, step, spaces) {
    let atEdge = true;
    for (let i = start; i >= 0 && i < tokens.length; i += step) {
      const token = tokens[i];
      if (!token) continue;
      if (i % 2 === 1) {
        if (/^<\/?(?:br|p|div)\b/i.test(token)) atEdge = true;
        else if (!/^<\/?(?:span|b|strong|i|em|u|s|strike|a|font|small|big|sub|sup|mark)\b/i.test(token)) atEdge = false;
      } else if (atEdge) {
        tokens[i] = token.replace(spaces, "");
        atEdge = !tokens[i];
      }
    }
  }
  trimFrom(0, 1, /^(?:\s|&nbsp;|&#0*160;|&#x0*a0;)+/i);
  trimFrom(tokens.length - 1, -1, /(?:\s|&nbsp;|&#0*160;|&#x0*a0;)+$/i);
  return tokens.join("");
}
var normalizeEmailHeadingInnerHtml = (value, align) => {
  let html = trimCenteredHeadingEdges(String(value || ""), align).trim();
  if (!html) return "";
  html = html.replace(/<\/(?:p|div)>\s*<(?:(?:p|div)\b[^>]*)>/gi, "<br>").replace(/<\/?(?:p|div)\b[^>]*>/gi, "\0").replace(/(?:\s*\u0000\s*)+/g, "\0").replace(/^\u0000|\u0000$/g, "").replace(/\u0000/g, "<br>").replace(/(?:\s*<br\s*\/?>\s*){3,}/gi, "<br><br>");
  return html.trim();
};

// packages/email-editor/src/lib/email-template-requests.ts
var MAX_EMAIL_IMAGE_BYTES = 512 * 1024;
function validateEmailImage(file, limits) {
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type) || file.size < 1 || file.size > (limits?.maxBytes ?? MAX_EMAIL_IMAGE_BYTES)) throw new Error(`Choose a JPG, PNG, GIF or WebP image up to ${limits?.limitLabel || "512 KB"}.`);
}

// packages/email-editor/src/lib/email-image-optimization.ts
var MAX_SOURCE_BYTES = 25e6;
var MAX_DECODED_PIXELS = 5e7;
var LONG_EDGES = [2560, 2048, 1600, 1280];
var JPEG_QUALITIES = [0.9, 0.82, 0.74];
function assertOptimizableImage(bytes, limitLabel = "512 KB") {
  const animationError = `This image may be animated. To keep its animation, reduce it to ${limitLabel} or smaller in an animation editor, or choose a still JPG or PNG.`;
  const text = (offset, length) => String.fromCharCode(...Array.from(bytes.subarray(offset, offset + length)));
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return;
  if (text(0, 3) === "GIF") throw new Error(animationError);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes[0] === 137 && text(1, 3) === "PNG" && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) {
    for (let offset = 8; offset + 12 <= bytes.length; ) {
      const length = view.getUint32(offset);
      const kind = text(offset + 4, 4);
      if (kind === "acTL") throw new Error(animationError);
      if (offset + length + 12 > bytes.length) break;
      if (kind === "IEND") return;
      offset += length + 12;
    }
    throw new Error("This PNG file is incomplete or damaged. Export it again and retry.");
  }
  if (text(0, 4) === "RIFF" && text(8, 4) === "WEBP" && bytes.length >= 12) {
    for (let offset = 12; offset + 8 <= bytes.length; ) {
      const length = view.getUint32(offset + 4, true);
      const kind = text(offset, 4);
      if (kind === "ANIM" || kind === "ANMF" || kind === "VP8X" && length > 0 && bytes[offset + 8] & 2) throw new Error(animationError);
      if (offset + length + 8 > bytes.length) throw new Error("This WebP file is incomplete or damaged. Export it again and retry.");
      offset += 8 + length + length % 2;
    }
    return;
  }
  throw new Error(`Automatic optimization supports still JPG, PNG and WebP images. Export this image as a JPG or PNG, or reduce it to ${limitLabel} or smaller.`);
}
function fitImage(width, height, longEdge) {
  const scale = Math.min(1, longEdge / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
async function decodeInBrowser(file) {
  const url = URL.createObjectURL(file);
  const image = new Image();
  const canvas = document.createElement("canvas");
  const dispose = () => {
    URL.revokeObjectURL(url);
    image.src = "";
    canvas.width = 0;
    canvas.height = 0;
  };
  try {
    await new Promise((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("This image could not be read. Export it again as a JPG or PNG and retry."));
      image.src = url;
    });
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height || width * height > MAX_DECODED_PIXELS) {
      throw new Error("This image has too many pixels to optimize here. Resize it below 50 megapixels and retry.");
    }
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Image optimization is unavailable in this browser. Resize the image to 512 KB or smaller and retry.");
    const render = (w, h) => {
      canvas.width = w;
      canvas.height = h;
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(image, 0, 0, w, h);
    };
    const initial = fitImage(width, height, LONG_EDGES[0]);
    render(initial.width, initial.height);
    return {
      width,
      height,
      dispose,
      hasTransparency: () => {
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 255) return true;
        return false;
      },
      encode: async (w, h, type, quality) => {
        render(w, h);
        return new Promise((resolve, reject) => canvas.toBlob((blob) => {
          if (blob?.size && blob.type === type) resolve(blob);
          else reject(new Error("The browser could not compress this image. Export it as a smaller JPG or PNG and retry."));
        }, type, quality));
      }
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
async function optimizeEmailImage(file, decode = decodeInBrowser, limits) {
  const maxBytes = limits?.maxBytes ?? MAX_EMAIL_IMAGE_BYTES;
  if (file.size <= maxBytes) {
    validateEmailImage(file, limits);
    return { file, optimized: false, originalBytes: file.size };
  }
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file, such as a JPG or PNG.");
  if (file.size > (limits?.maxSourceBytes ?? MAX_SOURCE_BYTES)) throw new Error(`This image exceeds the ${limits?.sourceLimitLabel || "25 MB"} automatic optimization limit. Resize it first, then choose it again.`);
  assertOptimizableImage(new Uint8Array(await file.arrayBuffer()), limits?.limitLabel);
  const decoded = await decode(file);
  try {
    const transparent = decoded.hasTransparency();
    const type = transparent ? "image/png" : "image/jpeg";
    const triedSizes = /* @__PURE__ */ new Set();
    for (const longEdge of LONG_EDGES) {
      const { width, height } = fitImage(decoded.width, decoded.height, longEdge);
      const sizeKey = `${width}x${height}`;
      if (triedSizes.has(sizeKey)) continue;
      triedSizes.add(sizeKey);
      for (const quality of transparent ? [void 0] : JPEG_QUALITIES) {
        const blob = await decoded.encode(width, height, type, quality);
        if (blob.size > 0 && blob.size <= maxBytes && blob.type === type) {
          const name = `${file.name.replace(/\.[^.]+$/, "") || "image"}-optimized.${transparent ? "png" : "jpg"}`;
          const optimized = new File([blob], name, { type, lastModified: file.lastModified });
          validateEmailImage(optimized, limits);
          return { file: optimized, optimized: true, originalBytes: file.size };
        }
      }
    }
    throw new Error(`This image is still over ${limits?.limitLabel || "512 KB"} after optimization. Crop it or export a smaller version and retry. Your design has not changed.`);
  } finally {
    decoded.dispose();
  }
}

// packages/email-editor/src/lib/email-full-width-layout.ts
var setFluidWidth = (tag) => {
  let next = tag.replace(/\swidth\s*=\s*(["'])[^"']*\1/i, ' width="100%"');
  if (!/\swidth\s*=/.test(next)) next = next.replace(/>$/, ' width="100%">');
  return next.replace(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/i, (_match, quote, style) => {
    const fluid = style.replace(/(?:^|;)\s*max-width\s*:\s*[^;]+;?/gi, ";").replace(/(?:^|;)\s*width\s*:\s*[^;]+;?/gi, ";");
    return `style=${quote}width:100%; ${fluid}${quote}`;
  });
};
function makeTemplateEmailFullWidth(html) {
  let result = String(html || "");
  result = result.replace(/<table\b[^>]*\bclass=(["'])[^"']*\b(?:email-desktop-layout|email-mobile-layout|outlook-fixed-layout|outlook-mso-layout-v5)\b[^"']*\1[^>]*>/gi, setFluidWidth);
  result = result.replace(/(<!--\s*(?:Main email container table|Full-width email background shell)\s*-->\s*)(<table\b[^>]*>)/gi, (_match, comment, table) => comment + setFluidWidth(table));
  result = result.replace(
    /<td\b[^>]*\bclass=(["'])[^"']*\b(?:email-outer-shell|email-bg-shell)\b[^"']*\1[^>]*>/gi,
    (tag) => tag.replace(
      /\bstyle\s*=\s*(["'])([\s\S]*?)\1/i,
      (_match, quote, style) => `style=${quote}${style.replace(/\bpadding\s*:\s*[^;]+;?/i, "padding:0;")}${quote}`
    )
  );
  result = result.replace(/<img\b(?=[^>]*\b(?:data-full-width|data-email-full-width)\s*=\s*(["'])true\1)[^>]*>/gi, (tag) => {
    let next = setFluidWidth(tag).replace(/\bheight\s*=\s*(["'])[^"']*\1/i, "");
    next = next.replace(
      /\bstyle\s*=\s*(["'])([\s\S]*?)\1/i,
      (_match, quote, style) => `style=${quote}${style.replace(/(?:^|;)\s*height\s*:\s*[^;]+;?/gi, ";")} height:auto;${quote}`
    );
    return next;
  });
  return result;
}

// packages/email-editor/src/lib/email-mobile-canvas-scale.ts
function scaleMobileCanvasHtml(html, canvasWidth = 360) {
  if (!Number.isFinite(canvasWidth) || canvasWidth <= 0) throw new Error("A valid mobile design width is required");
  if (/data-email-mobile-scale=/.test(html)) return html;
  const scaled2 = html.replace(/<([a-z][\w:-]*)\b([^>]*?)>/gi, (tag, _name, attrs) => {
    const match = attrs.match(/\bstyle\s*=\s*(["'])([\s\S]*?)\1/i);
    let style = match?.[2] || "";
    if (/\bclass=["'][^"']*\bemail-video-link\b/i.test(attrs)) style = style.replace(/(^|;)\s*display\s*:\s*inline-block\b/gi, "$1display:block");
    for (const property of ["width", "height"]) {
      const value = attrs.match(new RegExp(`(?:^|\\s)${property}=["'](\\d+(?:\\.\\d+)?)["']`, "i"))?.[1];
      if (value && !new RegExp(`(?:^|;)\\s*${property}\\s*:`, "i").test(style)) style += `;${property}:${value}px`;
    }
    const fluid = style.replace(/(^|;)\s*([\w-]+)\s*:\s*([^;]*)/g, (_all, separator, property, value) => {
      if (/url\s*\(/i.test(value)) return `${separator}${property}:${value}`;
      const next = value.replace(/(-?\d+(?:\.\d+)?)px\b/g, (_px, number) => Number(number) === 0 ? "0px" : `${Number((Number(number) / canvasWidth * 100).toFixed(6))}vw`);
      return `${separator}${property}:${value}${next === value ? "" : `;${property}:${next}`}`;
    });
    if (!fluid) return tag;
    return match ? tag.replace(match[0], `style=${match[1]}${fluid}${match[1]}`) : tag.replace(/>$/, ` style="${fluid}">`);
  });
  return scaled2.replace(/<table\b/i, '<table data-email-mobile-scale="proportional"');
}
function scaleMobileLayoutInDocument(html, canvasWidth = 360) {
  const opening = /<table\b[^>]*\bclass=["'][^"']*\bemail-mobile-layout\b[^"']*["'][^>]*>/i.exec(html);
  if (!opening || opening.index === void 0) return html;
  const start = opening.index;
  const tables = /<\/?table\b[^>]*>/gi;
  tables.lastIndex = start;
  let depth = 0, end = start;
  for (let tag = tables.exec(html); tag; tag = tables.exec(html)) {
    depth += /^<\//.test(tag[0]) ? -1 : 1;
    if (depth === 0) {
      end = tables.lastIndex;
      break;
    }
  }
  if (end === start) throw new Error("The mobile email table is incomplete");
  return (html.slice(0, start) + scaleMobileCanvasHtml(html.slice(start, end), canvasWidth) + html.slice(end)).replace(/(\.email-content-shell\s*{\s*padding:)[^;]*;/i, (_all, prefix) => `${prefix}0!important;`);
}

// packages/email-editor/src/lib/template-editor-canvas-zoom.ts
var getCanvasFitZoom = (availableWidth, canvasWidth) => {
  const usableWidth = Math.max(1, availableWidth - 48);
  const safeCanvasWidth = Math.max(1, canvasWidth);
  return Math.max(10, Math.min(100, Math.floor(usableWidth / safeCanvasWidth * 100)));
};

// packages/email-editor/src/lib/spatial-index.ts
var SpatialIndex = class {
  cellSize;
  grid = /* @__PURE__ */ new Map();
  constructor(cellSize) {
    this.cellSize = cellSize;
  }
  clear() {
    this.grid.clear();
  }
  key(cx, cy) {
    return `${cx},${cy}`;
  }
  insert(item) {
    const { x, y } = item.style.position;
    const w = item.style.width;
    const h = item.style.height;
    const c1x = Math.floor(x / this.cellSize);
    const c1y = Math.floor(y / this.cellSize);
    const c2x = Math.floor((x + w) / this.cellSize);
    const c2y = Math.floor((y + h) / this.cellSize);
    for (let cx = c1x; cx <= c2x; cx++) {
      for (let cy = c1y; cy <= c2y; cy++) {
        const k = this.key(cx, cy);
        if (!this.grid.has(k)) this.grid.set(k, []);
        this.grid.get(k).push(item);
      }
    }
  }
  build(items) {
    this.clear();
    for (const it of items) this.insert(it);
  }
  queryNeighbors(rect, maxResults) {
    const c1x = Math.floor(rect.x / this.cellSize);
    const c1y = Math.floor(rect.y / this.cellSize);
    const c2x = Math.floor((rect.x + rect.width) / this.cellSize);
    const c2y = Math.floor((rect.y + rect.height) / this.cellSize);
    const results = [];
    const seen = /* @__PURE__ */ new Set();
    for (let cx = c1x - 1; cx <= c2x + 1; cx++) {
      for (let cy = c1y - 1; cy <= c2y + 1; cy++) {
        const bucket = this.grid.get(this.key(cx, cy));
        if (!bucket) continue;
        for (const item of bucket) {
          if (seen.has(item.id)) continue;
          seen.add(item.id);
          results.push(item);
          if (results.length >= maxResults) return results;
        }
      }
    }
    return results;
  }
};

// packages/email-editor/src/benefit-text-editor.tsx
import { useRef as useRef2, useState as useState4 } from "react";
import { jsx as jsx5, jsxs as jsxs3 } from "react/jsx-runtime";
function BenefitIconPicker({ number, value, list, iconOrigin, onChange }) {
  const selected = BENEFIT_ICON_OPTIONS.find((option) => option.key === value) || BENEFIT_ICON_OPTIONS[0];
  return /* @__PURE__ */ jsxs3("details", { className: "rounded border p-2", "data-benefit-icon-picker": number, children: [
    /* @__PURE__ */ jsxs3("summary", { className: "cursor-pointer text-xs", children: [
      "Icon: ",
      selected.label
    ] }),
    /* @__PURE__ */ jsx5("div", { role: "group", "aria-label": `Benefit ${number} icon library`, style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 4, marginTop: 8 }, children: BENEFIT_ICON_OPTIONS.map((option) => /* @__PURE__ */ jsxs3(
      "button",
      {
        type: "button",
        "aria-label": `Benefit ${number} icon ${option.label}`,
        "aria-pressed": option.key === selected.key,
        onClick: () => onChange(option.key),
        style: { backgroundColor: option.key === selected.key ? "#d9f4e1" : "#ffffff", minHeight: 58 },
        className: "rounded border p-1 text-xs",
        children: [
          /* @__PURE__ */ jsx5("span", { "aria-hidden": "true", style: { display: "block", width: 24, height: 24, margin: "0 auto 4px" }, dangerouslySetInnerHTML: { __html: option.path ? buildBenefitIconHtml({ ...list, itemIcons: [option.key] }, 0, 24, iconOrigin, true) : "\u2014" } }),
          option.label
        ]
      },
      option.key
    )) })
  ] });
}
function BenefitTextEditor({ id, number, text, formats = [], baseStyle, onChange }) {
  const field = useRef2(null);
  const [selection, setSelection] = useState4({ start: 0, end: 0 });
  const start = Math.min(selection.start, text.length), end = Math.min(selection.end, text.length);
  const from = start === end ? 0 : start, to = start === end ? text.length : end;
  const selectedStyle = benefitSelectionStyle(text, formats, from, to);
  const inherited = { bold: /^(bold|bolder|[6-9]00)$/.test(baseStyle.fontWeight || ""), italic: baseStyle.fontStyle === "italic", underline: baseStyle.textDecoration === "underline", color: baseStyle.color || "#526675", fontFamily: baseStyle.fontFamily || "Arial, sans-serif", fontSize: baseStyle.fontSize || 17 };
  const current = { ...inherited, ...selectedStyle };
  const rememberSelection = () => {
    const input = field.current;
    if (input) setSelection({ start: input.selectionStart, end: input.selectionEnd });
  };
  const apply = (patch) => {
    const input = field.current, a = input?.selectionStart ?? start, b = input?.selectionEnd ?? end;
    onChange(text, formatBenefitText(text, formats, a === b ? 0 : a, a === b ? text.length : b, patch));
  };
  const toggle = (key) => {
    const input = field.current, a = input?.selectionStart ?? start, b = input?.selectionEnd ?? end;
    const selected = benefitSelectionStyle(text, formats, a === b ? 0 : a, a === b ? text.length : b);
    apply({ [key]: !(selected[key] ?? inherited[key]) });
  };
  const label = `Benefit ${number}`;
  return /* @__PURE__ */ jsxs3("div", { className: "space-y-2", "data-benefit-text-editor": number, children: [
    /* @__PURE__ */ jsx5("label", { className: "text-xs text-gray-600", htmlFor: id, children: label }),
    /* @__PURE__ */ jsx5(
      "textarea",
      {
        ref: field,
        id,
        "aria-label": label,
        rows: 2,
        maxLength: 400,
        value: text,
        onSelect: rememberSelection,
        onBlur: rememberSelection,
        onChange: (event) => {
          onChange(event.target.value, editBenefitText(text, event.target.value, formats));
          rememberSelection();
        },
        onKeyDown: (event) => {
          if (!(event.ctrlKey || event.metaKey) || !["b", "i", "u"].includes(event.key.toLowerCase())) return;
          event.preventDefault();
          event.stopPropagation();
          const key = { b: "bold", i: "italic", u: "underline" }[event.key.toLowerCase()];
          toggle(key);
        },
        className: "w-full rounded border border-gray-300 p-2 text-sm"
      }
    ),
    /* @__PURE__ */ jsxs3("div", { role: "group", "aria-label": `${label} formatting`, className: "space-y-2", children: [
      /* @__PURE__ */ jsxs3("div", { className: "flex flex-wrap gap-1", children: [
        ["bold", "italic", "underline"].map((key) => /* @__PURE__ */ jsx5(
          "button",
          {
            type: "button",
            "aria-label": `${label} ${key}`,
            "aria-pressed": current[key],
            onMouseDown: (event) => event.preventDefault(),
            onClick: () => toggle(key),
            style: { minWidth: 34, minHeight: 32, backgroundColor: current[key] ? "#d9f4e1" : "#ffffff", fontWeight: key === "bold" ? "bold" : "normal", fontStyle: key === "italic" ? "italic" : "normal", textDecoration: key === "underline" ? "underline" : "none" },
            className: "rounded border px-2 py-1 text-sm",
            children: key === "bold" ? "B" : key === "italic" ? "I" : "U"
          },
          key
        )),
        /* @__PURE__ */ jsx5("button", { type: "button", "aria-label": `${label} clear formatting`, onMouseDown: (event) => event.preventDefault(), onClick: () => apply(null), className: "rounded border px-2 py-1 text-xs", children: "Clear formatting" })
      ] }),
      /* @__PURE__ */ jsxs3("label", { className: "block text-xs text-gray-600", children: [
        "Font",
        /* @__PURE__ */ jsxs3("select", { "aria-label": `${label} font`, value: current.fontFamily, onChange: (event) => apply({ fontFamily: event.target.value }), className: "mt-1 w-full rounded border px-2 py-1 text-sm", children: [
          !BENEFIT_FONTS.includes(current.fontFamily) && /* @__PURE__ */ jsx5("option", { value: current.fontFamily, children: current.fontFamily.split(",")[0] }),
          BENEFIT_FONTS.map((font) => /* @__PURE__ */ jsx5("option", { value: font, children: font.split(",")[0] }, font))
        ] })
      ] }),
      /* @__PURE__ */ jsxs3("div", { className: "grid grid-cols-2 gap-2", children: [
        /* @__PURE__ */ jsxs3("label", { className: "text-xs text-gray-600", children: [
          "Size",
          /* @__PURE__ */ jsx5("input", { "aria-label": `${label} font size`, type: "number", min: 10, max: 40, value: current.fontSize, onChange: (event) => apply({ fontSize: Number(event.target.value) || current.fontSize }), className: "mt-1 w-full rounded border px-2 py-1 text-sm" })
        ] }),
        /* @__PURE__ */ jsxs3("label", { className: "text-xs text-gray-600", children: [
          "Colour",
          /* @__PURE__ */ jsx5(EmailColorInput, { label: `${label} text colour`, value: current.color, onBeforeOpen: rememberSelection, onChange: (chosenColor) => apply({ color: chosenColor }), className: "mt-1 h-8 w-full rounded border" })
        ] })
      ] }),
      /* @__PURE__ */ jsx5("p", { "aria-live": "polite", style: { overflowWrap: "anywhere" }, className: "text-xs text-gray-600", children: start === end ? "Formatting the whole benefit. Select words above to format just those words." : `Formatting selected words: \u201C${text.slice(start, end)}\u201D` })
    ] })
  ] });
}

// packages/email-editor/src/lib/email-divider-decoration.ts
var DIVIDER_DECORATIONS = [
  { id: "none", label: "Plain", left: "", right: "" },
  { id: "music", label: "Music notes", left: "\u266B", right: "\u266B" },
  { id: "stars", label: "Stars", left: "\u2726", right: "\u2726" },
  { id: "arrows", label: "Arrows", left: "\u2190", right: "\u2192" },
  { id: "diamonds", label: "Diamonds", left: "\u25C6", right: "\u25C6" }
];
var getDividerAppearance = (decoration, width = 500, lineColor = "#cccccc", height = 2) => {
  const choice = DIVIDER_DECORATIONS.find((item) => item.id === decoration?.kind) || DIVIDER_DECORATIONS[0];
  const requestedSize = Math.max(10, Math.min(36, Number(decoration?.size) || 20));
  const size = Math.min(requestedSize, Math.max(1, (width - 20) / 2));
  const safeColor = (value, fallback) => value && /^(?:#[a-f\d]{3,8}|[a-z]+)$/i.test(value) ? value : fallback;
  return { ...choice, size, color: safeColor(decoration?.color, "#267245"), lineColor: safeColor(lineColor, "#cccccc"), thickness: Math.max(1, Math.min(20, decoration?.lineThickness || height || 2)), height: Math.max(height, size + 4) };
};
var buildDecorativeDividerHtml = (decoration, width, color, height, margin = 15) => {
  const d = getDividerAppearance(decoration, width, color, height);
  if (d.id === "none") return `<hr style="border:none; height:${height || 2}px; background-color:${d.lineColor}; margin:${margin}px 0; width:100%;">`;
  const symbol = (text) => `<td aria-hidden="true" align="center" valign="middle" width="${d.size + 8}" style="width:${d.size + 8}px; padding:0; color:${d.color}; font-family:Arial, sans-serif; font-size:${d.size}px; line-height:${d.height}px;">${text}</td>`;
  return `<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="width:100%; border-collapse:collapse; margin:${margin}px 0;"><tr>${symbol(d.left)}<td valign="middle" style="padding:0;"><table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="width:100%; border-collapse:collapse;"><tr><td style="height:${d.thickness}px; background-color:${d.lineColor}; font-size:0; line-height:0;">&nbsp;</td></tr></table></td>${symbol(d.right)}</tr></table>`;
};

// packages/email-editor/src/lib/email-text-font-size.ts
function captureFontSizeRange(root, range) {
  if (range.collapsed || !root.contains(range.commonAncestorContainer) || !range.toString().trim()) return null;
  const path = (node, container = root) => {
    const result = [];
    while (node !== container) {
      const parent = node.parentNode;
      if (!parent) return null;
      result.unshift(Array.prototype.indexOf.call(parent.childNodes, node));
      node = parent;
    }
    return result;
  };
  const startPath = path(range.startContainer), endPath = path(range.endContainer);
  if (!startPath || !endPath) return null;
  const clone = root.cloneNode(true);
  const resolve = (parts) => parts.reduce((node, index) => node.childNodes[index], clone);
  const normalizedRange = root.ownerDocument.createRange();
  normalizedRange.setStart(resolve(startPath), range.startOffset);
  normalizedRange.setEnd(resolve(endPath), range.endOffset);
  clone.normalize();
  return {
    html: clone.innerHTML,
    startPath: path(normalizedRange.startContainer, clone),
    startOffset: normalizedRange.startOffset,
    endPath: path(normalizedRange.endContainer, clone),
    endOffset: normalizedRange.endOffset
  };
}
function captureFontSizeOffsets(html, start, end, doc) {
  if (start === end) return null;
  const root = doc.createElement("div");
  root.innerHTML = html;
  root.querySelectorAll("img.email-inline-logo").forEach((image) => image.replaceWith(doc.createTextNode("[Logo]")));
  root.normalize();
  const positions = [];
  let offset = 0;
  const walk = (node) => {
    if (node.nodeType === 3) {
      const text = (node.nodeValue || "").replace(/\u00a0/g, " ").replace(/\r\n?/g, "\n");
      if (!text.trim()) return;
      positions.push({ node, start: offset, length: text.length });
      offset += text.length;
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName;
    if (tag === "BR") {
      offset++;
      return;
    }
    node.childNodes.forEach(walk);
    if (node.classList.contains("email-text-gap")) offset++;
    else if (tag === "P" || tag === "DIV") offset += node.lastElementChild?.classList.contains("email-text-gap") ? 1 : 2;
    else if (tag === "LI") offset++;
  };
  root.childNodes.forEach(walk);
  if (!positions.length) return null;
  const point = (value) => {
    const entry = positions.find((part) => value <= part.start + part.length) || positions[positions.length - 1];
    return { node: entry.node, offset: Math.max(0, Math.min(entry.length, value - entry.start)) };
  };
  const from = point(Math.min(start, end)), to = point(Math.max(start, end)), range = doc.createRange();
  range.setStart(from.node, from.offset);
  range.setEnd(to.node, to.offset);
  return captureFontSizeRange(root, range);
}
function removeFontSizes(root) {
  root.querySelectorAll("[style],font[size]").forEach((node) => {
    node.style.removeProperty("font-size");
    node.removeAttribute("size");
  });
}
function clearHtmlFontSizes(html, doc) {
  const root = doc.createElement("div");
  root.innerHTML = html;
  removeFontSizes(root);
  return root.innerHTML;
}
function resizeFontSizeSelection(selection, size, doc) {
  const root = doc.createElement("div");
  root.innerHTML = selection.html;
  const resolve = (path) => path.reduce((node, index) => node?.childNodes[index], root);
  const start = resolve(selection.startPath), end = resolve(selection.endPath);
  if (!start || !end) return null;
  try {
    const range = doc.createRange();
    range.setStart(start, selection.startOffset);
    range.setEnd(end, selection.endOffset);
    const fragment = range.extractContents();
    removeFontSizes(fragment);
    const span = doc.createElement("span");
    span.style.fontSize = `${Math.max(8, Math.min(120, Math.round(size)))}px`;
    span.appendChild(fragment);
    range.insertNode(span);
    return root.innerHTML;
  } catch {
    return null;
  }
}
function colorCapturedTextSelection(selection, color, doc) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return null;
  const root = doc.createElement("div");
  root.innerHTML = selection.html;
  const resolve = (path) => path.reduce((node, index) => node?.childNodes[index], root);
  const start = resolve(selection.startPath), end = resolve(selection.endPath);
  if (!start || !end) return null;
  try {
    const range = doc.createRange();
    range.setStart(start, selection.startOffset);
    range.setEnd(end, selection.endOffset);
    const fragment = range.extractContents();
    fragment.querySelectorAll("[style],font[color]").forEach((node) => {
      node.style.removeProperty("color");
      node.removeAttribute("color");
    });
    const span = doc.createElement("span");
    span.style.color = color;
    span.appendChild(fragment);
    range.insertNode(span);
    return root.innerHTML;
  } catch {
    return null;
  }
}

// packages/email-editor/src/editor.tsx
import { Fragment as Fragment2, jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
var MIN_RESIZE_SIZE = 10;
var DIVIDER_MIN_RESIZE_SIZE = 1;
var getMinResizeSizeForType = (type) => type === "divider" ? DIVIDER_MIN_RESIZE_SIZE : MIN_RESIZE_SIZE;
var BRAND_LINK_COLOR = "#13412c";
var ARIAL_BLACK_FONT = "Arial Black, Arial, sans-serif";
var getButtonPickerHex = (value, fallback) => {
  if (/^#[0-9a-f]{6}$/i.test(value || "")) return value;
  if (/^#[0-9a-f]{3}$/i.test(value || "")) return "#" + value.slice(1).split("").map((char) => char + char).join("");
  return fallback;
};
var TEXT_WRAP_EMAIL_CSS = "overflow-wrap:anywhere; word-break:break-word; max-width:100%;";
var DEFAULT_OUTREACH_VIDEO_URLS = ["", ""];
var YOUTUBE_URL_REGEX = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([^&\n?#/]+)/i;
var EMAIL_SAFE_WIDTH = 640;
var MOBILE_EMAIL_SAFE_WIDTH = 360;
var getResizedMobileX = (x, oldWidth, newWidth) => Math.max(0, Math.min(
  MOBILE_EMAIL_SAFE_WIDTH - newWidth,
  Math.abs(x + oldWidth / 2 - MOBILE_EMAIL_SAFE_WIDTH / 2) <= 1 ? Math.round((MOBILE_EMAIL_SAFE_WIDTH - newWidth) / 2) : Math.round(x)
));
var NORMAL_IMAGE_MAX_WIDTH = 320;
var PROPERTIES_PANEL_MIN_WIDTH = 360;
var CANVAS_TOP_PADDING = 16;
var TOP_BANNER_Y = 0;
var BANNER_CONTENT_GAP = 20;
var EMAIL_FOOTER_RECIPIENT_PLACEHOLDER = "{{email}}";
var buildEmailFooterRows = (_recipientEmail) => "";
var buildEmailFooterPlainText = (_recipientEmail) => "";
var SMALL_ELEMENT_THRESHOLD = 160;
var SMALL_ELEMENT_DELTA_LIMIT = 60;
var CANVAS_OVERSHOOT = 32;
var CANVAS_EDGE_PRIORITY_TOLERANCE = 20;
var getYoutubeVideoId = (url) => {
  const match = (url || "").match(YOUTUBE_URL_REGEX);
  return match?.[1] || "";
};
var getYoutubeThumbnailUrl = (videoId) => videoId ? `https://helfi.ai/brands/helfi-300.png` : "";
var emailTextLinks = (html) => html.replace(
  /<a\b[^>]*>[\s\S]*?<\/a>|<[^>]*>|[\w.%+-]+@[\w.-]+\.[a-z]{2,}/gi,
  (value) => value.startsWith("<") ? value : `<a href="mailto:${value}">${value}</a>`
).replace(/<a\b[^>]*>/gi, (tag) => {
  const style = /\sstyle\s*=\s*(["'])(.*?)\1/i;
  const css = `color:${BRAND_LINK_COLOR};text-decoration:underline;`;
  return style.test(tag) ? tag.replace(style, (_, quote, value) => ` style=${quote}${css}${value}${quote}`) : tag.slice(0, -1) + ` style="${css}">`;
});
var escapeHtmlAttr = (value) => String(value || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var escapeHtmlText = (value) => String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
var clearNestedTextColors = (wrapper) => {
  if (!wrapper.style.color) return;
  wrapper.querySelectorAll("*").forEach((child) => {
    child.style.removeProperty("color");
    if (child.getAttribute("style") === "") child.removeAttribute("style");
    if (child.tagName === "FONT") child.removeAttribute("color");
  });
};
var getFittedImageHeight = (naturalWidth, naturalHeight, displayWidth) => {
  const safeNaturalWidth = Math.max(1, Math.round(naturalWidth || displayWidth || 1));
  const safeNaturalHeight = Math.max(1, Math.round(naturalHeight || 1));
  const safeDisplayWidth = Math.max(1, Math.round(displayWidth || safeNaturalWidth));
  return Math.max(MIN_RESIZE_SIZE, Math.round(safeDisplayWidth * (safeNaturalHeight / safeNaturalWidth)));
};
var readImageFileDimensions = (file) => {
  if (!file.type.startsWith("image/") && !/\.(png|jpe?g|gif|webp)$/i.test(file.name)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      URL.revokeObjectURL(objectUrl);
      resolve(width && height ? { width, height } : null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    img.src = objectUrl;
  });
};
function TemplateEditorPage() {
  const { campaignRequest, saveTemplate: saveEmailTemplate, uploadImage, preparePreview, metadataSnapshot, starterElements, host, elementExtensions, prepareElements, openSavedPreview, revealDesign, recoveredDraft, saveBlockedByConflict, onDraftChange } = useEditorBridge();
  const EMAIL_INLINE_BRAND2 = editorInlineBrand(host);
  const desktopDefaultWidth = editorDesktopWidth(void 0, host?.desktopCanvas);
  const buildBenefitsListHtml2 = (...args) => buildBenefitsListHtml(args[0], args[1], host?.iconOrigin);
  const uploadEmailImage = (file) => {
    validateEmailImage(file, host?.imageLimits);
    return uploadImage(file);
  };
  const [backgroundPlacement, setBackgroundPlacement] = useState5(null);
  const [sectionMoveAmount, setSectionMoveAmount] = useState5(20);
  const [fontSizeDraft, setFontSizeDraft] = useState5(null);
  const fontSizeSelectionRef = useRef3(null);
  const [sectionMoveTogether, setSectionMoveTogether] = useState5(true);
  const showMessage = useInlineMessage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const navigate = (path, options) => router.push(path, options);
  const isStaffMode = false;
  const fileInputRef = useRef3(null);
  const canvasWrapperRef = useRef3(null);
  const leftSidebarRef = useRef3(null);
  const propertiesPanelRef = useRef3(null);
  const templateId = searchParams.get("id");
  const isEditing = !!templateId;
  const [loadingTemplate, setLoadingTemplate] = useState5(Boolean(templateId || recoveredDraft));
  const loadedTemplateIdRef = useRef3(templateId || recoveredDraft ? null : "");
  const [templateForm, setTemplateForm] = useState5({
    name: host?.initialName || "",
    subject: host?.initialSubject || "",
    type: host?.initialType || "newsletter"
  });
  const [editorElements, setEditorElements] = useState5(() => starterElements);
  const editorElementsRef = useRef3([]);
  const loadedTextCandidatesRef = useRef3({ desktop: /* @__PURE__ */ new Set(), mobile: /* @__PURE__ */ new Set() });
  const loadedPhoneShrinkRef = useRef3(/* @__PURE__ */ new Set());
  const [selectedElement, setSelectedElement] = useState5(null);
  const [selectedIds, setSelectedIds] = useState5([]);
  const [selectionBox, setSelectionBox] = useState5(null);
  const selectionDragRef = useRef3({
    active: false,
    dragged: false,
    additive: false,
    baseIds: []
  });
  const [canvasSize, setCanvasSize] = useState5({
    width: desktopDefaultWidth,
    height: 1200
  });
  const [mobileCanvasHeight, setMobileCanvasHeight] = useState5(1200);
  const [autoFitHeight, setAutoFitHeight] = useState5(true);
  const [mobileAutoFitHeight, setMobileAutoFitHeight] = useState5(true);
  const [mobileFollowsDesktop, setMobileFollowsDesktop] = useState5(host?.defaultMobileFollowsDesktop === true);
  const mobileFollowsDesktopRef = useRef3(mobileFollowsDesktop);
  const followingDesktopSnapshotRef = useRef3(null);
  const followingMobileSnapshotRef = useRef3(null);
  const [savedPreviewTemplate, setSavedPreviewTemplate] = useState5(null);
  const [savedPreviewUrl, setSavedPreviewUrl] = useState5("");
  const [mobileInitialized, setMobileInitialized] = useState5(false);
  const [mobileLayoutMode, setMobileLayoutMode] = useState5("positioned");
  const [mobileBackgroundColor, setMobileBackgroundColor] = useState5("#ffffff");
  const [mobileBackgroundImageUrl, setMobileBackgroundImageUrl] = useState5("");
  const [canvasBackgroundColor, setCanvasBackgroundColor] = useState5("#ffffff");
  const [canvasBackgroundImageUrl, setCanvasBackgroundImageUrl] = useState5("");
  const [previewMode, setPreviewMode] = useState5(false);
  const [inboxMode, setInboxMode] = useState5("normal");
  const [preparedPreview, setPreparedPreview] = useState5(null);
  const latestTemplateSnapshotRef = useRef3("");
  const previewPreparationRef = useRef3(0);
  const editorMountedRef = useRef3(true);
  useEffect4(() => {
    editorMountedRef.current = true;
    return () => {
      editorMountedRef.current = false;
      previewPreparationRef.current++;
    };
  }, []);
  const [emailRenderRevision, setEmailRenderRevision] = useState5(0);
  const [activeEditorView, setActiveEditorView] = useState5(() => readEditorView(templateId));
  const activeEditorViewRef = useRef3(activeEditorView);
  const [imageDragMode, setImageDragMode] = useState5("box");
  const [previewWidth, setPreviewWidth] = useState5(null);
  const [previewSpace, setPreviewSpace] = useState5(0);
  const previewHolder = useRef3(null);
  const [designWarnings, setDesignWarnings] = useState5([]);
  const [saving, setSaving] = useState5(false);
  const [uploadingImage, setUploadingImage] = useState5(false);
  const uploadingImageRef = useRef3(false);
  const [uploadError, setUploadError] = useState5("");
  const [imageUploadStatus, setImageUploadStatus] = useState5("");
  const [imageUploadSummary, setImageUploadSummary] = useState5("");
  const [saveError, setSaveError] = useState5("");
  const failedSaveSnapshotRef = useRef3("");
  const [saveStateText, setSaveStateText] = useState5("Changes save automatically");
  const automaticTemplateId = useRef3("");
  const saveInFlight = useRef3(false);
  const justSavedRef = useRef3(false);
  const lastSavedSnapshotRef = useRef3("");
  const lastAutosaveCompletedSnapshotRef = useRef3("");
  const autosaveTimerRef = useRef3(null);
  const notifyEditor = showMessage;
  const [propertiesCollapsed, setPropertiesCollapsed] = useState5(false);
  const editingElementHtmlRef = useRef3(null);
  const [propertiesPanelWidth, setPropertiesPanelWidth] = useState5(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("helfiCampaigns:v2:templateEditorPanelWidth");
      const savedWidth = saved ? parseInt(saved, 10) : PROPERTIES_PANEL_MIN_WIDTH;
      return Math.max(PROPERTIES_PANEL_MIN_WIDTH, Number.isFinite(savedWidth) ? savedWidth : PROPERTIES_PANEL_MIN_WIDTH);
    }
    return PROPERTIES_PANEL_MIN_WIDTH;
  });
  const [leftSidebarWidth, setLeftSidebarWidth] = useState5(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("helfiCampaigns:v2:templateEditorLeftSidebarWidth");
      return saved ? parseInt(saved) : 256;
    }
    return 256;
  });
  const [isResizing, setIsResizing] = useState5(false);
  const [isLeftSidebarResizing, setIsLeftSidebarResizing] = useState5(false);
  const [headerCollapsed, setHeaderCollapsed] = useState5(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("helfiCampaigns:v2:templateEditorHeaderCollapsed");
      if (stored !== null) {
        return stored === "true";
      }
    }
    return false;
  });
  const [alignmentTarget, setAlignmentTarget] = useState5("canvas");
  const [snapToGrid, setSnapToGrid] = useState5(false);
  const [showGrid, setShowGrid] = useState5(true);
  const [gridSize, setGridSize] = useState5(10);
  const [showAlignmentGuides, setShowAlignmentGuides] = useState5([]);
  const [isDragging, setIsDragging] = useState5(false);
  const [draggedElement, setDraggedElement] = useState5(null);
  const [isResizingElement, setIsResizingElement] = useState5(null);
  const resizeSmoothRef = useRef3({});
  const resizeTargetRef = useRef3({});
  const resizeBypassRef = useRef3(false);
  const resizeFreeformRef = useRef3(false);
  const [resizeHint, setResizeHint] = useState5(null);
  const [canvasControlsCollapsed, setCanvasControlsCollapsed] = useState5(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("helfiCampaigns:v2:templateEditorCanvasControlsCollapsed");
      if (stored !== null) {
        return stored === "true";
      }
    }
    return true;
  });
  const [templateSettingsCollapsed, setTemplateSettingsCollapsed] = useState5(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("helfiCampaigns:v2:templateEditorTemplateSettingsCollapsed");
      if (stored !== null) {
        return stored === "true";
      }
    }
    return false;
  });
  const getMobileFallbackStyle = (element) => {
    const style = element.style;
    const isMedia = element.type === "image" || element.type === "graphic" || element.type === "video" || element.type === "button" || element.type === "divider";
    if (!isMedia) {
      const width2 = Math.min(style.width, MOBILE_EMAIL_SAFE_WIDTH - 32);
      return {
        ...style,
        width: width2,
        height: Math.max(40, style.height || 40),
        position: {
          ...style.position,
          x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width2) / 2))
        }
      };
    }
    const desktopWidth = Math.max(1, style.width || MOBILE_EMAIL_SAFE_WIDTH);
    const desktopHeight = Math.max(1, style.height || 200);
    const maxWidth = element.fullWidth ? MOBILE_EMAIL_SAFE_WIDTH : MOBILE_EMAIL_SAFE_WIDTH - 32;
    const width = Math.max(1, Math.min(maxWidth, desktopWidth));
    const height = Math.max(1, Math.round(width * (desktopHeight / desktopWidth)));
    return {
      ...style,
      width,
      height,
      position: {
        ...style.position,
        x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width) / 2))
      }
    };
  };
  const getElementForView = (element, view) => {
    if (view === "desktop") return element;
    if (element.mobile?.independent) return resolveIndependentEmailElement(element);
    const mobile = element.mobile;
    const fallbackStyle = getMobileFallbackStyle(element);
    const mobileStyle = mobile?.style;
    const style = {
      ...fallbackStyle,
      ...mobileStyle,
      position: {
        ...fallbackStyle.position,
        ...mobileStyle?.position || {}
      }
    };
    const benefitsList = element.benefitsList ? { ...element.benefitsList, ...mobile?.benefitsList } : void 0;
    return {
      ...element,
      sectionBackground: mobile?.sectionBackground === void 0 ? element.sectionBackground : mobile.sectionBackground || void 0,
      link: mobile?.link === void 0 ? element.link : mobile.link || void 0,
      graphicData: mobile?.graphicData ?? element.graphicData,
      buttonData: mobile?.buttonData ?? element.buttonData,
      headingLevel: mobile?.headingLevel ?? element.headingLevel,
      manualHeight: mobile?.manualHeight,
      layoutSpacing: mobile?.layoutSpacing,
      dividerDecoration: mobile?.dividerDecoration ?? element.dividerDecoration,
      imageAspectRatioLinked: mobile?.imageAspectRatioLinked ?? true,
      imageAspectRatio: mobile?.imageAspectRatio,
      benefitsList,
      content: benefitsList ? benefitsList.items.join("\n") : mobile?.content ?? element.content,
      contentHtml: benefitsList ? buildBenefitsListHtml2(benefitsList, style) : mobile?.contentHtml ?? (mobile?.content !== void 0 && mobile.content !== element.content ? void 0 : element.contentHtml),
      fullWidth: mobile?.fullWidth ?? element.fullWidth,
      imageCrop: mobile?.imageCrop ?? element.imageCrop,
      videoData: mobile?.videoData ? {
        platform: element.videoData?.platform || "custom",
        url: element.videoData?.url || "",
        ...element.videoData,
        ...mobile.videoData
      } : element.videoData,
      style
    };
  };
  const hasMobileOverride = (element) => {
    const mobile = element.mobile;
    return !!mobile && (mobile.sectionBackground !== void 0 || mobile.link !== void 0 || mobile.buttonData !== void 0 || mobile.headingLevel !== void 0 || mobile.layoutSpacing !== void 0 || mobile.manualHeight !== void 0 || mobile.benefitsList !== void 0 || mobile.dividerDecoration !== void 0 || mobile.imageAspectRatioLinked !== void 0 || mobile.imageAspectRatio !== void 0 || mobile.content !== void 0 || mobile.contentHtml !== void 0 || mobile.fullWidth !== void 0 || mobile.style !== void 0 || mobile.imageCrop !== void 0 || mobile.videoData !== void 0 || mobile.graphicData !== void 0);
  };
  const isElementVisibleInView = (element, view) => element.hiddenByUser?.[view] !== true && element.visibility?.[view] !== false;
  const needsLoadedLegacyPhoneFlow = (elements, follows) => Boolean(follows && host?.defaultMobileFollowsDesktop && !elements.some((element) => hasMobileOverride(element) || element.mobile?.independent || isElementVisibleInView(element, "desktop") !== isElementVisibleInView(element, "mobile")));
  const hasVisibilityInOtherView = (element, view) => isElementVisibleInView(element, view === "mobile" ? "desktop" : "mobile");
  const setElementVisibilityForView = (elementId, view, visible) => {
    const target = editorElements.find((el) => el.id === elementId);
    if (!target) return;
    if (!visible && !hasVisibilityInOtherView(target, view)) {
      notifyEditor("Keep at least one version visible.");
      return;
    }
    pushHistory("update", visible ? `Show ${view} version` : `Hide ${view} version`);
    setEditorElements(
      (prevElements) => prevElements.map(
        (element) => element.id === elementId ? {
          ...element,
          ...view === "mobile" && visible && element.deletedInMobile ? { deletedInMobile: void 0 } : {},
          visibility: {
            ...element.visibility || {},
            [view]: visible
          },
          hiddenByUser: {
            ...element.hiddenByUser || {},
            [view]: !visible
          }
        } : element
      )
    );
  };
  const measureBenefitsList = (list, style) => {
    const holder = document.createElement("div");
    holder.style.cssText = `position:absolute; visibility:hidden; pointer-events:none; width:${style.width}px; left:-10000px; top:0;`;
    holder.innerHTML = buildBenefitsListHtml2(list, style);
    document.body.appendChild(holder);
    const height = holder.getBoundingClientRect().height;
    holder.remove();
    return Math.max(24, Math.ceil(height || estimateBenefitsListHeight(list, style)));
  };
  const prepareBenefitsElement = (element) => {
    if (!element.benefitsList) return element;
    const list = normaliseBenefitsList(element.benefitsList);
    const mobileElement = getElementForView(element, "mobile");
    const mobileList = mobileElement.benefitsList;
    const style = { ...element.style, padding: 0, paddingY: 0, textAlign: "left" };
    const mobileStyle = { ...mobileElement.style, padding: 0, paddingY: 0, textAlign: "left" };
    style.height = measureBenefitsList(list, style);
    mobileStyle.height = measureBenefitsList(mobileList, mobileStyle);
    return { ...element, benefitsList: list, content: list.items.join("\n"), contentHtml: buildBenefitsListHtml2(list, style), manualHeight: false, style, mobile: { ...element.mobile, manualHeight: false, content: void 0, contentHtml: void 0, style: mobileStyle } };
  };
  const addBenefitsList = () => {
    const desktopPosition = getNextElementPosition("text");
    const mobilePosition = getNextMobileElementPosition(328);
    const prepared = prepareBenefitsElement({ id: `benefits-${generateId()}`, type: "text", content: "", benefitsList: { items: ["Describe your first benefit", "Describe another benefit", "Add one more reason to choose you"], iconUrl: new URL(BENEFITS_TICK_PATH, host?.iconOrigin || "https://helfi.ai").href, iconSize: 20, iconGap: 10, rowGap: 18, iconAppearance: { padding: DEFAULT_BENEFIT_ICON_PADDING } }, style: { position: desktopPosition, width: 360, height: 180, fontSize: editorDefaultFontSize("text", "desktop", 1, host) ?? 17, fontFamily: "Arial, sans-serif", color: "#526675", lineHeight: 1.45 }, mobile: { style: { position: mobilePosition, width: 328, height: 180, fontSize: editorDefaultFontSize("text", "mobile", 1, host) ?? 16 } } });
    const element = activeEditorView === "desktop" ? host?.textSizes ? prepareBenefitsElement(withInitialMobileLayout(prepared, mobilePosition, 328, prepared.style.height)) : copyDesktopEmailElementToMobile(prepared, canvasSize.width) : freezeMobileEmailElement({ ...prepared, visibility: { desktop: false, mobile: true } }, getElementForView(prepared, "mobile"));
    pushHistory("insert", "Inserted benefits list");
    const desktop = activeEditorView === "mobile" ? editorElements : shiftElementsForInsert(editorElements, desktopPosition.y, element.style.height);
    const phone = getElementForView(element, "mobile").style;
    const shifted = activeEditorView === "desktop" && mobileFollowsDesktopRef.current ? desktop : shiftMobileElementsForInsert(desktop, phone.position.y, phone.height);
    const next = [...shifted, element];
    setEditorElements(next);
    setSelectedElement(element.id);
    setSelectedIds([element.id]);
    ensureCanvasFits(next);
    ensureMobileCanvasFits(next);
  };
  const renderBenefitsListProperties = (element) => {
    if (!element.benefitsList) return null;
    const view = activeEditorView;
    const output = getElementForView(element, view);
    const list = normaliseBenefitsList(output.benefitsList);
    const iconAppearance = list.iconAppearance;
    const iconPadding = iconAppearance?.padding ?? DEFAULT_BENEFIT_ICON_PADDING;
    const changeAppearance = (appearance) => {
      const benefitsList = normaliseBenefitsList({ ...list, iconAppearance: appearance });
      const phoneList = getElementForView(element, "mobile").benefitsList;
      const next = view === "mobile" ? { ...element, mobile: { ...element.mobile, benefitsList } } : {
        ...element,
        benefitsList,
        contentHtml: buildBenefitsListHtml2(benefitsList, element.style),
        mobile: phoneList && !element.mobile?.independent ? { ...element.mobile, benefitsList: { ...phoneList, iconAppearance: phoneList.iconAppearance ?? null } } : element.mobile
      };
      pushHistory("update", "Edited benefit icon appearance");
      setEditorElements((previous) => previous.map((candidate) => candidate.id === next.id ? next : candidate));
    };
    const change = (items, settings, stylePatch, itemFormats = list.itemFormats, itemIcons = list.itemIcons) => {
      const benefitsList = { ...list, items, itemFormats, itemIcons, ...settings };
      const style = { ...output.style, ...stylePatch };
      style.height = measureBenefitsList(benefitsList, style);
      const next = view === "mobile" ? { ...element, mobile: { ...element.mobile, benefitsList, style } } : { ...element, benefitsList, content: items.join("\n"), contentHtml: buildBenefitsListHtml2(benefitsList, style), style };
      pushHistory("update", "Edited benefits list");
      const nextElements = reflowTextGrowth(editorElements, editorElements.map((candidate) => candidate.id === element.id ? next : candidate), element.id, view);
      setEditorElements(nextElements);
      ensureCanvasFits(nextElements);
      ensureMobileCanvasFits(nextElements);
    };
    return /* @__PURE__ */ jsxs4("div", { className: "space-y-3", children: [
      renderVisibilityControls(element),
      renderSectionBackgroundControls(element),
      renderLayoutSpacingControls(element),
      /* @__PURE__ */ jsxs4("div", { "data-benefits-properties": "true", style: { backgroundColor: "#f0fdf4", borderColor: "#bbf7d0" }, className: "rounded-lg border border-green-200 bg-green-50 p-3 space-y-3", children: [
        /* @__PURE__ */ jsx6("h4", { className: "font-medium text-gray-900", children: "Benefits list" }),
        /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-600", children: "Each icon stays beside its text. Changes apply only to the version you are editing." }),
        /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
            "Icon padding \xB7 ",
            iconPadding,
            "%",
            /* @__PURE__ */ jsx6("input", { "aria-label": "Benefit icon padding", type: "range", min: 15, max: 34, value: iconPadding, onChange: (event) => changeAppearance({ ...iconAppearance, padding: event.currentTarget.valueAsNumber }), className: "mt-1 w-full" })
          ] }),
          /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
            "Circle colour",
            /* @__PURE__ */ jsx6(EmailColorInput, { label: "Benefit icon circle colour", value: iconAppearance?.background ?? "#267245", onChange: (background) => changeAppearance({ padding: iconPadding, background }), className: "mt-1 w-full h-8 rounded border" }, `${element.id}-${view}-benefit-circle-colour`)
          ] }),
          /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => changeAppearance(iconAppearance ? null : { padding: iconPadding }), className: "col-span-2 w-fit rounded border px-2 py-1 text-xs", children: iconAppearance ? "Use original icon styling" : "Use adjustable icon styling" })
        ] }),
        list.items.map((item, index) => /* @__PURE__ */ jsxs4("div", { className: "rounded border border-gray-200 bg-white p-2 space-y-1", children: [
          /* @__PURE__ */ jsx6(BenefitIconPicker, { iconOrigin: host?.iconOrigin, number: index + 1, value: list.itemIcons?.[index], list, onChange: (key) => change(list.items, void 0, void 0, list.itemFormats, list.items.map((_, i) => i === index ? key : list.itemIcons?.[i] || "")) }),
          /* @__PURE__ */ jsx6(
            BenefitTextEditor,
            {
              id: `benefit-${element.id}-${index}`,
              number: index + 1,
              text: item,
              formats: list.itemFormats?.[index],
              baseStyle: output.style,
              onChange: (text, formats) => change(list.items.map((value, i) => i === index ? text : value), void 0, void 0, list.items.map((_, i) => i === index ? formats : list.itemFormats?.[i] || []))
            },
            `${element.id}-${activeEditorView}-${index}`
          ),
          /* @__PURE__ */ jsxs4("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsx6("button", { type: "button", "aria-label": `Move benefit ${index + 1} up`, disabled: index === 0, onClick: () => {
              const items = [...list.items], formats = list.items.map((_, i) => list.itemFormats?.[i] || []), icons = list.items.map((_, i) => list.itemIcons?.[i] || "");
              [items[index - 1], items[index]] = [items[index], items[index - 1]];
              [formats[index - 1], formats[index]] = [formats[index], formats[index - 1]];
              [icons[index - 1], icons[index]] = [icons[index], icons[index - 1]];
              change(items, void 0, void 0, formats, icons);
            }, className: "px-2 py-1 text-xs border rounded disabled:opacity-40", children: "\u2191" }),
            /* @__PURE__ */ jsx6("button", { type: "button", "aria-label": `Move benefit ${index + 1} down`, disabled: index === list.items.length - 1, onClick: () => {
              const items = [...list.items], formats = list.items.map((_, i) => list.itemFormats?.[i] || []), icons = list.items.map((_, i) => list.itemIcons?.[i] || "");
              [items[index + 1], items[index]] = [items[index], items[index + 1]];
              [formats[index + 1], formats[index]] = [formats[index], formats[index + 1]];
              [icons[index + 1], icons[index]] = [icons[index], icons[index + 1]];
              change(items, void 0, void 0, formats, icons);
            }, className: "px-2 py-1 text-xs border rounded disabled:opacity-40", children: "\u2193" }),
            /* @__PURE__ */ jsx6("button", { type: "button", "aria-label": `Remove benefit ${index + 1}`, disabled: list.items.length === 1, onClick: () => change(list.items.filter((_, i) => i !== index), void 0, void 0, list.items.filter((_, i) => i !== index).map((_, i) => list.itemFormats?.[i < index ? i : i + 1] || []), list.items.filter((_, i) => i !== index).map((_, i) => list.itemIcons?.[i < index ? i : i + 1] || "")), className: "px-2 py-1 text-xs border rounded text-red-700 disabled:opacity-40", children: "Remove" })
          ] })
        ] }, index)),
        /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => change([...list.items, "Add your next benefit"]), disabled: list.items.length >= 20, style: { backgroundColor: "#15803d", color: "#ffffff" }, className: "w-full rounded bg-green-700 px-3 py-2 text-sm text-white disabled:opacity-40", children: "Add benefit" }),
        /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
            "Text size",
            /* @__PURE__ */ jsx6("input", { "aria-label": "Benefits text size", type: "number", min: 10, max: 32, value: output.style.fontSize || 17, onChange: (event) => change(list.items, void 0, { fontSize: Math.max(10, Math.min(32, Number(event.target.value) || 17)) }), className: "mt-1 w-full rounded border px-2 py-1 text-sm" })
          ] }),
          /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
            "Text colour",
            /* @__PURE__ */ jsx6(EmailColorInput, { label: "Benefits text colour", value: output.style.color || "#526675", onChange: (chosenColor) => change(list.items, void 0, { color: chosenColor }), className: "mt-1 w-full h-8 rounded border" }, `${element.id}-${activeEditorView}-benefits-color`)
          ] }),
          /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
            "Gap between rows",
            /* @__PURE__ */ jsx6("input", { "aria-label": "Benefits row gap", type: "number", min: 0, max: 48, value: list.rowGap, onChange: (event) => change(list.items, { rowGap: Math.max(0, Math.min(48, Number(event.target.value) || 0)) }), className: "mt-1 w-full rounded border px-2 py-1 text-sm" })
          ] }),
          /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
            "Icon size",
            /* @__PURE__ */ jsx6("input", { "aria-label": "Benefits icon size", type: "number", min: 12, max: 32, value: list.iconSize, onChange: (event) => change(list.items, { iconSize: Math.max(12, Math.min(32, Number(event.target.value) || 20)) }), className: "mt-1 w-full rounded border px-2 py-1 text-sm" })
          ] }),
          /* @__PURE__ */ jsxs4("label", { className: "col-span-2 text-xs text-gray-600", children: [
            "Icon-to-text gap (px)",
            /* @__PURE__ */ jsx6("input", { "aria-label": "Benefits icon-to-text gap", type: "number", min: 0, max: 24, step: "any", value: list.iconGap, onChange: (event) => change(list.items, { iconGap: Math.max(0, Math.min(24, Number(event.target.value) || 0)) }), className: "mt-1 w-full rounded border px-2 py-1 text-sm" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs4("label", { className: "block text-xs text-gray-600", children: [
          "List width",
          /* @__PURE__ */ jsx6("input", { "aria-label": "Benefits list width", type: "number", min: 120, max: view === "mobile" ? 328 : canvasSize.width, value: output.style.width, onChange: (event) => change(list.items, void 0, { width: Math.max(120, Math.min(view === "mobile" ? 328 : canvasSize.width, Number(event.target.value) || 328)) }), className: "mt-1 w-full rounded border px-2 py-1 text-sm" })
        ] }),
        /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-600", children: "The items below move down as this list grows. Row spacing, icon-to-text gap and text size apply only to the version you are editing." })
      ] })
    ] });
  };
  const reconcileBenefitsLayout = () => {
    const current = editorElements;
    let changed = false;
    let next = current;
    for (const original of current) {
      if (!original.benefitsList) continue;
      const element = next.find((item) => item.id === original.id);
      const prepared = prepareBenefitsElement(element);
      if (prepared.style.height === element.style.height && prepared.mobile?.style?.height === element.mobile?.style?.height) continue;
      changed = true;
      const previous = next;
      next = next.map((item) => item.id === element.id ? prepared : item);
      next = reflowTextGrowth(previous, next, element.id, "desktop");
      next = reflowTextGrowth(previous, next, element.id, "mobile");
    }
    if (changed) {
      const desktopHeight = autoFitHeight ? getEmailAutoHeight(next.filter((item) => isElementVisibleInView(item, "desktop"))) ?? canvasSize.height : canvasSize.height;
      const phoneSource = mobileInitialized ? next : next.map((item) => copyDesktopEmailElementToMobile(item, canvasSize.width));
      const phoneHeight = mobileAutoFitHeight ? getEmailAutoHeight(phoneSource.filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"))) ?? mobileCanvasHeight : mobileCanvasHeight;
      acceptAutomaticLayoutBaseline(next, { ...currentCanvasSettings(), height: desktopHeight, mobileHeight: phoneHeight });
      setEditorElements((previous) => previous === current ? next : previous);
      if (autoFitHeight) setCanvasSize((previous) => ({ ...previous, height: desktopHeight }));
      if (mobileAutoFitHeight) setMobileCanvasHeight(phoneHeight);
    }
  };
  const reconcileBenefitsLayoutRef = useRef3(reconcileBenefitsLayout);
  useLayoutEffect(() => {
    reconcileBenefitsLayoutRef.current = reconcileBenefitsLayout;
  });
  useEffect4(() => {
    if (loadingTemplate || !editorElements.some((element) => element.benefitsList)) return;
    const observer = new ResizeObserver(() => reconcileBenefitsLayoutRef.current());
    document.querySelectorAll("[data-benefits-list]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [editorElements, loadingTemplate]);
  const updateSectionSpace = (id, side, raw) => {
    const value = sectionSpace(raw);
    if (value === void 0) return;
    const mobile = activeEditorView === "mobile";
    const rows = mobile ? getMobileSortedElements().map((item) => [getElementForView(item, "mobile")]) : getDesktopLayerRows(editorElements, true).map((row) => row.ids.map((id2) => editorElements.find((item) => item.id === id2)));
    const offsets = sectionSpaceOffsets(rows, id, side, value, mobile ? mobileCanvasHeight : canvasSize.height);
    const changed = rows.map((row) => row.map((item) => ({
      ...item,
      ...item.id === id && item.sectionBackground ? {
        sectionBackground: { ...item.sectionBackground, [side === "above" ? "spaceAbove" : "spaceBelow"]: value },
        layoutSpacing: { ...item.layoutSpacing, [side === "above" ? "sectionInsideAbove" : "sectionInsideBelow"]: void 0 }
      } : {},
      style: { ...item.style, position: { ...item.style.position, y: Math.max(0, item.style.position.y + (offsets.get(item.id) || 0)) } }
    })));
    applySectionRows(changed, `Changed ${mobile ? "mobile" : "desktop"} section space ${side}`);
  };
  const applySectionRows = (rows, description) => {
    const mobile = activeEditorView === "mobile";
    const byId = new Map(rows.flat().map((item) => [item.id, item]));
    pushHistory("format", description);
    const next = editorElements.map((item) => {
      const changed = byId.get(item.id);
      if (!changed) return item;
      return mobile ? { ...item, mobile: { ...item.mobile, sectionBackground: changed.sectionBackground ?? null, style: changed.style, layoutSpacing: changed.layoutSpacing } } : {
        ...item.mobile?.independent ? item : freezeMobileEmailElement(item, getElementForView(item, "mobile")),
        sectionBackground: changed.sectionBackground,
        style: changed.style,
        layoutSpacing: changed.layoutSpacing
      };
    });
    setEditorElements(next);
    if (mobile) ensureMobileCanvasFits(next);
    else ensureCanvasFits(next);
    const contentRows = rows.filter((row) => row.every((item) => item.type !== "background"));
    const bottom2 = Math.max(0, ...getSectionBackgroundBands(contentRows, mobile ? mobileCanvasHeight : canvasSize.height).map((band) => band.top + band.height));
    if (mobile) setMobileCanvasHeight((previous) => Math.max(previous, Math.ceil(bottom2)));
    else setCanvasSize((previous) => ({ ...previous, height: Math.max(previous.height, Math.ceil(bottom2)) }));
  };
  const moveSection = (id, direction, mode) => {
    const mobile = activeEditorView === "mobile";
    const rows = mobile ? getMobileSortedElements().map((item) => [getElementForView(item, "mobile")]) : getDesktopLayerRows(editorElements, true).map((row) => row.ids.map((id2) => editorElements.find((item) => item.id === id2)));
    const moved = moveEmailSection(rows, id, direction * sectionMoveAmount, mobile ? mobileCanvasHeight : canvasSize.height, mode);
    if (!moved.delta) {
      notifyEditor(mode === "items" ? "The items have reached the coloured edge. Add more inside space to move farther." : "The section has reached the outside spacing limit (0\u2013220 px).");
      return;
    }
    applySectionRows(moved.rows, mode === "section" ? "Moved colour and contents together" : "Moved items inside colour");
  };
  const getVisibleElementsForView = (view) => editorElements.filter((item) => isElementVisibleInView(item, view)).map((item) => getElementForView(item, view));
  const getBackgroundRows = (view) => {
    if (view === "mobile") return getMobileSortedElements().map((item) => [getElementForView(item, "mobile")]);
    return getDesktopLayerRows(editorElements, true).map((row) => row.ids.map((id) => editorElements.find((item) => item.id === id)));
  };
  const renderSectionItemGapControls = (element) => {
    const mobile = activeEditorView === "mobile";
    const sourceRows = getBackgroundRows(activeEditorView);
    const rows = mobile && mobileLayoutMode === "positioned" ? groupPositionedEmailRows(sourceRows.flat(), MOBILE_EMAIL_SAFE_WIDTH) : sourceRows;
    const backgrounds = getVisibleElementsForView(activeEditorView).filter((item) => item.type === "background");
    const height = mobile ? mobileCanvasHeight : canvasSize.height;
    const range = getSectionRanges(rows).find((range2) => rows.slice(range2.start, range2.end + 1).some((row) => row.some((item) => item.id === element.id)));
    const output = getElementForView(element, activeEditorView);
    const independent = getIndependentSectionBands([...rows.flat(), ...backgrounds], rows, height).filter((band) => output.style.position.y >= band.top && output.style.position.y + output.style.height <= band.top + band.height).at(-1);
    const ownerId = element.type === "background" ? element.id : range?.item.id ?? independent?.id;
    if (!ownerId) return null;
    const ranges = getSectionItemRanges(rows, backgrounds, ownerId, height);
    const enabled = ranges.some((range2) => range2.end > range2.start);
    const gap = getSectionItemGap(rows, backgrounds, ownerId, height);
    return /* @__PURE__ */ jsxs4("div", { "data-section-item-gap-controls": "true", className: "rounded border border-green-200 bg-white p-3 space-y-2", children: [
      /* @__PURE__ */ jsxs4("label", { className: "block text-sm font-medium text-slate-700", children: [
        "Gap between items (px)",
        /* @__PURE__ */ jsx6("input", { "aria-label": "Coloured section gap between items", type: "number", min: "0", max: "220", step: "any", disabled: !enabled, value: gap ?? "", placeholder: enabled ? "Mixed spacing" : "One item only", onChange: (event) => {
          if (event.target.value === "" || !Number.isFinite(event.target.valueAsNumber)) return;
          const value = Math.max(0, Math.min(220, event.target.valueAsNumber));
          const changed = setSectionItemGap(rows, backgrounds, ownerId, value, height);
          applySectionRows([...changed.rows, ...changed.backgrounds.map((item) => [item])], `Changed ${mobile ? "mobile" : "desktop"} gap between section items`);
        }, className: "mt-1 w-full rounded border border-slate-300 px-2 py-2 text-sm disabled:opacity-50" })
      ] }),
      /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-600", children: enabled ? `Spaces the items inside this coloured section. Keeps their sizes and the coloured space above and below. ${mobile ? "Mobile" : "Desktop"} only.` : "Include at least two items in this coloured section to set their gap." })
    ] });
  };
  const getBackgroundBands = (view) => {
    const items = getVisibleElementsForView(view);
    if (!items.some((item) => item.type === "background")) return [];
    return getIndependentSectionBands(items, getBackgroundRows(view), view === "mobile" ? mobileCanvasHeight : canvasSize.height);
  };
  const makeBackgroundSection = (top2, height, section) => {
    const item = {
      id: generateId(),
      type: "background",
      content: "",
      sectionBackground: section,
      fullWidth: true,
      style: { position: { x: 0, y: top2 }, width: canvasSize.width, height }
    };
    if (activeEditorView === "mobile") {
      return freezeMobileEmailElement(
        { ...item, visibility: { desktop: false, mobile: true } },
        { ...item, style: { ...item.style, width: MOBILE_EMAIL_SAFE_WIDTH } }
      );
    }
    const copied = copyDesktopEmailElementToMobile(item, canvasSize.width);
    return mobileInitialized ? { ...copied, visibility: { desktop: true, mobile: false } } : copied;
  };
  const selectBackgroundSection = (id) => {
    if (editingTextElement && editingTextElement !== id) finishEditingText();
    setSelectedElement(id);
    setSelectedIds([id]);
    setPropertiesCollapsed(false);
  };
  const openBackgroundPlacement = (element) => {
    const section = element && getElementForView(element, activeEditorView).sectionBackground;
    setBackgroundPlacement({
      id: element?.id,
      view: activeEditorView,
      start: section?.stickAboveId ? `${section.stickAboveEdge || "end"}:${section.stickAboveId}` : element ? "" : "email-start",
      end: section?.endAtEmail ? "email-end" : section?.stickBelowId ? `${section.stickBelowEdge || "start"}:${section.stickBelowId}` : element ? "" : "email-end"
    });
  };
  const renderBackgroundPlacement = (element) => {
    const section = element && getElementForView(element, activeEditorView).sectionBackground;
    if (element && backgroundPlacement && backgroundPlacement.view === activeEditorView && backgroundPlacement.id === void 0) return null;
    const placement = backgroundPlacement && backgroundPlacement.id === element?.id && backgroundPlacement.view === activeEditorView ? backgroundPlacement : element ? {
      id: element.id,
      view: activeEditorView,
      start: section?.stickAboveId ? `${section.stickAboveEdge || "end"}:${section.stickAboveId}` : "",
      end: section?.endAtEmail ? "email-end" : section?.stickBelowId ? `${section.stickBelowEdge || "start"}:${section.stickBelowId}` : ""
    } : null;
    if (!placement) return null;
    const rows = getBackgroundRows(activeEditorView);
    const items = rows.flat();
    const height = activeEditorView === "mobile" ? mobileCanvasHeight : canvasSize.height;
    const width = activeEditorView === "mobile" ? MOBILE_EMAIL_SAFE_WIDTH : canvasSize.width;
    const band = element && getBackgroundBands(activeEditorView).find((item) => item.id === element.id);
    const decode = (choice, fallback) => {
      if (choice === "email-start" || choice === "email-end") return { y: choice === "email-start" ? 0 : height, id: void 0, edge: void 0 };
      const [edge, id] = choice.split(":");
      const item = items.find((item2) => item2.id === id);
      if (!item || edge !== "start" && edge !== "end") return { y: fallback, id: void 0, edge: void 0 };
      return { y: Math.round(backgroundPlacementEdge(item, edge, rows, height)), id, edge };
    };
    const from = decode(placement.start, band?.top ?? 0);
    const to = decode(placement.end, band ? band.top + band.height : height);
    const apply = () => {
      if (to.y <= from.y) return;
      const existing = element && getElementForView(element, activeEditorView);
      const section2 = {
        color: "#eaf6ef",
        ...existing?.sectionBackground,
        stickAboveId: from.id,
        stickAboveEdge: from.edge,
        stickBelowId: to.id,
        stickBelowEdge: to.edge,
        endAtEmail: placement.end === "email-end"
      };
      if (existing) {
        updateElementInActiveView(existing.id, { sectionBackground: section2, style: {
          ...existing.style,
          position: { x: 0, y: from.y },
          height: to.y - from.y
        } });
        selectBackgroundSection(existing.id);
      } else {
        const item = makeBackgroundSection(from.y, to.y - from.y, section2);
        pushHistory("insert", "Added background section");
        setEditorElements((current) => [...current, item]);
        selectBackgroundSection(item.id);
      }
      if (activeEditorView === "mobile") setMobileCanvasHeight((previous) => Math.max(previous, to.y));
      else setCanvasSize((previous) => ({ ...previous, height: Math.max(previous.height, to.y) }));
      setBackgroundPlacement(null);
    };
    return /* @__PURE__ */ jsxs4("div", { className: "space-y-2 rounded border border-green-200 bg-green-50 p-2 text-xs", children: [
      /* @__PURE__ */ jsx6("h5", { className: "font-medium text-green-900", children: "Where should the background go?" }),
      ["start", "end"].map((side) => {
        const choice = placement[side];
        const [savedEdge, itemId] = choice.split(":");
        const itemSelected = savedEdge === "start" || savedEdge === "end";
        const edge = itemSelected ? savedEdge : side === "start" ? "end" : "start";
        return /* @__PURE__ */ jsxs4("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsxs4("label", { className: "block text-slate-700", children: [
            side === "start" ? "Start at" : "End at",
            /* @__PURE__ */ jsxs4(
              "select",
              {
                "aria-label": side === "start" ? "Background starts at" : "Background ends at",
                value: itemSelected ? `item:${itemId}` : choice,
                onChange: (event) => setBackgroundPlacement({ ...placement, [side]: event.target.value.startsWith("item:") ? `${edge}:${event.target.value.slice(5)}` : event.target.value }),
                className: "mt-1 w-full rounded border border-slate-300 bg-white p-1.5",
                children: [
                  element && /* @__PURE__ */ jsx6("option", { value: "", children: "Keep current position" }),
                  /* @__PURE__ */ jsx6("option", { value: side === "start" ? "email-start" : "email-end", children: side === "start" ? "Top of email" : "End of email" }),
                  itemSelected && !items.some((item) => item.id === itemId) && /* @__PURE__ */ jsx6("option", { value: `item:${itemId}`, children: "Previous item is hidden or missing" }),
                  items.map((item, index) => {
                    const label = item.type === "image" ? item.fullWidth || item.style.width >= width - 4 ? "Banner" : "Image" : getLayerLabel(item);
                    return /* @__PURE__ */ jsxs4("option", { value: `item:${item.id}`, children: [
                      index + 1,
                      ". ",
                      label
                    ] }, item.id);
                  })
                ]
              }
            )
          ] }),
          itemSelected && /* @__PURE__ */ jsx6("div", { className: "flex gap-1", role: "group", "aria-label": side === "start" ? "Background start position" : "Background end position", children: ["start", "end"].map((position) => /* @__PURE__ */ jsx6(
            "button",
            {
              type: "button",
              "aria-label": `Background ${side} ${position === "start" ? "before" : "after"} item`,
              "aria-pressed": edge === position,
              onClick: () => setBackgroundPlacement({ ...placement, [side]: `${position}:${itemId}` }),
              className: `flex-1 rounded border px-2 py-1.5 ${edge === position ? "border-green-600 bg-white text-green-800" : "border-slate-300 text-slate-600"}`,
              children: position === "start" ? "Before" : "After"
            },
            position
          )) })
        ] }, side);
      }),
      to.y <= from.y && /* @__PURE__ */ jsx6("p", { role: "status", children: "Choose an ending below the start." }),
      /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap gap-2", children: [
        /* @__PURE__ */ jsx6("button", { type: "button", onClick: apply, disabled: to.y <= from.y, className: "rounded bg-green-700 px-2 py-1.5 text-white disabled:opacity-50", children: "Place background" }),
        /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => setBackgroundPlacement(null), className: "rounded border border-slate-300 bg-white px-2 py-1.5", children: "Cancel" })
      ] })
    ] });
  };
  const detachBackgroundSection = (element) => {
    const mobile = activeEditorView === "mobile";
    const rows = mobile ? getMobileSortedElements().map((item) => [getElementForView(item, "mobile")]) : getDesktopLayerRows(editorElements, true).map((row) => row.ids.map((id) => editorElements.find((item) => item.id === id)));
    const bands = getSectionBackgroundBands(rows, mobile ? mobileCanvasHeight : canvasSize.height, element.id);
    if (!bands.length) return;
    const sections = bands.map(({ top: top2, height, color, topLine, bottomLine }) => makeBackgroundSection(top2, height, { color, topLine, bottomLine }));
    pushHistory("format", "Detached section background");
    setEditorElements((current) => [...current.map((item) => item.id !== element.id ? item : mobile ? { ...item, mobile: { ...item.mobile, sectionBackground: null } } : { ...item, sectionBackground: void 0 }), ...sections]);
    selectBackgroundSection(sections[0].id);
  };
  const renderIndependentBackgroundProperties = (element) => {
    const items = getVisibleElementsForView(activeEditorView);
    const output = getElementForView(element, activeEditorView);
    const section = output.sectionBackground;
    const band = getBackgroundBands(activeEditorView).find((item) => item.id === element.id);
    if (!band || !section) return renderVisibilityControls(element);
    const bottom2 = band.top + band.height;
    const edge = (top2, end) => ({
      ...output.style,
      position: { x: 0, y: top2 },
      height: Math.max(1, end - top2)
    });
    const commit = (top2, end, nextSection = section) => {
      const style = edge(top2, end);
      updateElementInActiveView(element.id, { style, sectionBackground: nextSection });
      if (activeEditorView === "mobile") setMobileCanvasHeight((previous) => Math.max(previous, top2 + style.height));
      else setCanvasSize((previous) => ({ ...previous, height: Math.max(previous.height, top2 + style.height) }));
    };
    return /* @__PURE__ */ jsxs4("div", { className: "space-y-3", children: [
      renderVisibilityControls(element),
      /* @__PURE__ */ jsxs4("div", { className: "space-y-3 rounded-md border border-green-200 bg-green-50 p-3", children: [
        /* @__PURE__ */ jsx6("div", { className: "text-sm font-medium text-green-800", children: "Background Section" }),
        /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-600", children: "Choose where the colour starts and ends, then press Place background. Your text and images stay in place." }),
        renderBackgroundPlacement(element),
        /* @__PURE__ */ jsxs4("label", { className: "block text-sm", children: [
          "Background colour",
          /* @__PURE__ */ jsx6(
            EmailColorInput,
            {
              label: "Background section colour",
              value: band.color,
              onChange: (chosenColor) => updateElementInActiveView(element.id, { sectionBackground: { ...section, color: chosenColor } }),
              className: "mt-1 h-9 w-full rounded border border-slate-300"
            },
            `${element.id}-${activeEditorView}-47589`
          )
        ] }),
        ["above", "below"].map((side) => {
          const above = side === "above";
          const field = above ? "stickAboveId" : "stickBelowId";
          const edgeField = above ? "stickAboveEdge" : "stickBelowEdge";
          const label = section[edgeField] ? `Keep ${above ? "top" : "bottom"} edge linked` : `Stick to content ${side}`;
          const candidate = findBackgroundAnchor(items, above ? band.top : bottom2, side);
          const anchor = items.find((item) => item.id === section[field] && item.type !== "background");
          return /* @__PURE__ */ jsxs4("div", { className: "space-y-1", children: [
            /* @__PURE__ */ jsxs4("label", { className: "block text-sm", children: [
              above ? "Top edge" : "Bottom edge",
              /* @__PURE__ */ jsx6(
                "input",
                {
                  "aria-label": above ? "Background top edge" : "Background bottom edge",
                  type: "number",
                  min: above ? 0 : band.top + 1,
                  max: above ? bottom2 - 1 : void 0,
                  disabled: !!anchor || !above && section.endAtEmail === true,
                  value: above ? band.top : bottom2,
                  onChange: (event) => {
                    if (!event.target.value) return;
                    const value = Number(event.target.value);
                    if (!Number.isFinite(value)) return;
                    if (above) commit(Math.max(0, Math.min(bottom2 - 1, Math.round(value))), bottom2);
                    else commit(band.top, Math.max(band.top + 1, Math.min(2e4, Math.round(value))), { ...section, endAtEmail: false });
                  },
                  className: "mt-1 w-full rounded border px-2 py-1 disabled:opacity-50"
                }
              )
            ] }),
            (above || !section.endAtEmail) && /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-2 text-sm", children: [
              /* @__PURE__ */ jsx6(
                "input",
                {
                  type: "checkbox",
                  checked: !!section[field],
                  disabled: !section[field] && !candidate,
                  onChange: (event) => commit(band.top, bottom2, { ...section, [field]: event.target.checked ? candidate?.id : void 0, [edgeField]: void 0, ...!above ? { endAtEmail: false } : {} })
                }
              ),
              label
            ] }),
            !above && section.endAtEmail && /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-600", children: "Follows the end of the email." }),
            anchor && /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-600", children: getLayerLabel(anchor) }),
            !anchor && !candidate && !section[field] && (above || !section.endAtEmail) && /* @__PURE__ */ jsxs4("p", { className: "text-xs text-slate-600", children: [
              "Place an item ",
              side,
              " this edge to use this option."
            ] })
          ] }, side);
        }),
        /* @__PURE__ */ jsxs4("div", { className: "rounded border border-green-200 bg-white p-3 space-y-2", children: [
          /* @__PURE__ */ jsx6("div", { className: "text-sm font-medium text-slate-700", children: "Space inside background" }),
          ["above", "below"].map((side) => {
            const mobile = activeEditorView === "mobile";
            const sourceRows = getBackgroundRows(activeEditorView);
            const rows = mobile && mobileLayoutMode === "positioned" ? groupPositionedEmailRows(sourceRows.flat(), MOBILE_EMAIL_SAFE_WIDTH) : sourceRows;
            const backgrounds = items.filter((item) => item.type === "background");
            const height = mobile ? mobileCanvasHeight : canvasSize.height;
            const value = getBackgroundInsideSpace(rows, backgrounds, element.id, side, height);
            return /* @__PURE__ */ jsxs4("label", { className: "block text-sm", children: [
              side === "above" ? "Above content (px)" : "Below content (px)",
              /* @__PURE__ */ jsx6(
                "input",
                {
                  "aria-label": `Background inside space ${side}`,
                  type: "number",
                  min: "0",
                  max: "500",
                  step: "any",
                  disabled: value === void 0,
                  value: value ?? "",
                  onChange: (event) => {
                    if (event.target.value === "" || !Number.isFinite(event.target.valueAsNumber)) return;
                    const changed = setBackgroundInsideSpace(rows, backgrounds, element.id, side, Math.max(0, Math.min(500, event.target.valueAsNumber)), height);
                    applySectionRows([...changed.rows, ...changed.backgrounds.map((item) => [item])], `Changed ${mobile ? "mobile" : "desktop"} space ${side} inside background`);
                  },
                  className: "mt-1 w-full rounded border border-slate-300 px-2 py-2 text-sm disabled:opacity-50"
                }
              )
            ] }, side);
          }),
          /* @__PURE__ */ jsxs4("p", { className: "text-xs text-slate-600", children: [
            "Above moves the contents down. Below adds room underneath. Following items move to make room; fonts and sizes stay the same. ",
            activeEditorView === "mobile" ? "Mobile" : "Desktop",
            " only."
          ] })
        ] }),
        /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-600", children: "Drag items onto this area, or select it before adding an item." }),
        renderSectionItemGapControls(element),
        /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => {
          deleteSelected();
          setSelectedElement(null);
        }, className: "rounded border border-slate-300 bg-white px-2 py-1 text-sm", children: "Remove background section" })
      ] })
    ] });
  };
  const renderSectionBackgroundControls = (element) => {
    const rows = activeEditorView === "mobile" ? getMobileSortedElements().map((item) => [item]) : getDesktopLayerRows(editorElements, true).map((row) => row.ids.map((id) => editorElements.find((item) => item.id === id)).filter(Boolean));
    const ordered = rows.flat();
    const start = ordered.findIndex((item) => item.id === element.id);
    const section = getElementForView(element, activeEditorView).sectionBackground;
    const options = ordered.slice(Math.max(0, start));
    const endMissing = section?.endId && !options.some((item) => item.id === section.endId);
    return /* @__PURE__ */ jsxs4("div", { "data-section-background-controls": "true", className: "rounded-md border border-green-200 bg-green-50 p-3 space-y-3", children: [
      /* @__PURE__ */ jsx6("div", { className: "text-sm font-medium text-green-800", children: "Section background" }),
      /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-600", children: "Colour the full width behind this item and the items below it. To start below a banner, select the first item underneath it." }),
      /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-2 text-sm", children: [
        /* @__PURE__ */ jsx6("input", { type: "checkbox", "aria-label": "Start a coloured section here", checked: !!section, onChange: (event) => updateElementInActiveView(element.id, { sectionBackground: event.target.checked ? { color: "#eaf6ef" } : void 0 }) }),
        "Start a coloured section here"
      ] }),
      renderSectionItemGapControls(element),
      section && /* @__PURE__ */ jsxs4(Fragment2, { children: [
        /* @__PURE__ */ jsxs4("label", { className: "block text-sm", children: [
          "Section colour",
          /* @__PURE__ */ jsx6(EmailColorInput, { label: "Section colour", value: /^#[a-f0-9]{6}$/i.test(section.color) ? section.color : "#eaf6ef", onChange: (chosenColor) => updateElementInActiveView(element.id, { sectionBackground: { ...section, color: chosenColor } }), className: "mt-1 h-9 w-full rounded border border-slate-300" }, `${element.id}-${activeEditorView}-51805`)
        ] }),
        /* @__PURE__ */ jsxs4("label", { className: "block text-sm", children: [
          "End after",
          /* @__PURE__ */ jsxs4("select", { "aria-label": "End coloured section after", value: section.endId || "", onChange: (event) => updateElementInActiveView(element.id, { sectionBackground: { ...section, endId: event.target.value || void 0 } }), className: "mt-1 w-full rounded border border-slate-300 px-2 py-2 text-sm", children: [
            /* @__PURE__ */ jsx6("option", { value: "", children: "End of email" }),
            endMissing && /* @__PURE__ */ jsx6("option", { value: section.endId, children: "End item moved or removed \u2014 this row only" }),
            options.map((item) => /* @__PURE__ */ jsx6("option", { value: item.id, children: item.id === element.id ? "This item only" : getLayerLabel(item) }, item.id))
          ] })
        ] }),
        /* @__PURE__ */ jsxs4("div", { "data-section-movement-controls": "true", className: "rounded-lg border border-slate-200 bg-white px-3", style: { display: "flex", flexDirection: "column", gap: 10, paddingTop: 10, paddingBottom: 10 }, children: [
          /* @__PURE__ */ jsxs4("label", { className: "flex items-center justify-between gap-3 text-xs font-medium text-slate-700", children: [
            /* @__PURE__ */ jsx6("span", { children: "Move background with contents" }),
            /* @__PURE__ */ jsxs4("span", { className: "relative inline-flex shrink-0", children: [
              /* @__PURE__ */ jsx6("input", { type: "checkbox", role: "switch", "aria-label": "Move background with contents", checked: sectionMoveTogether, onChange: (event) => setSectionMoveTogether(event.target.checked), className: "cursor-pointer", style: { appearance: "none", width: 36, height: 20, margin: 0, borderRadius: 999, backgroundColor: sectionMoveTogether ? "#267245" : "#cbd5e1", transition: "background-color 150ms" } }),
              /* @__PURE__ */ jsx6("span", { className: "pointer-events-none absolute rounded-full bg-white shadow-sm", style: { left: 2, top: 2, width: 16, height: 16, transform: `translateX(${sectionMoveTogether ? 16 : 0}px)`, transition: "transform 150ms" } })
            ] })
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between gap-3", children: [
            /* @__PURE__ */ jsxs4("div", { className: "inline-flex overflow-hidden rounded-md border border-slate-200 bg-white divide-x divide-slate-200", children: [
              /* @__PURE__ */ jsx6("button", { type: "button", "aria-label": sectionMoveTogether ? "Move section up" : "Move items up", title: sectionMoveTogether ? "Move colour and contents up" : "Move contents up inside the colour", onClick: () => moveSection(element.id, -1, sectionMoveTogether ? "section" : "items"), style: { height: 32, width: 36 }, className: "flex items-center justify-center text-slate-600 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-400", children: /* @__PURE__ */ jsx6(ChevronUp, { className: "h-4 w-4" }) }),
              /* @__PURE__ */ jsx6("button", { type: "button", "aria-label": sectionMoveTogether ? "Move section down" : "Move items down", title: sectionMoveTogether ? "Move colour and contents down" : "Move contents down inside the colour", onClick: () => moveSection(element.id, 1, sectionMoveTogether ? "section" : "items"), style: { height: 32, width: 36 }, className: "flex items-center justify-center text-slate-600 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-400", children: /* @__PURE__ */ jsx6(ChevronDown, { className: "h-4 w-4" }) })
            ] }),
            /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-1.5 text-xs text-slate-500", children: [
              "By ",
              /* @__PURE__ */ jsx6("input", { "aria-label": "Section move amount", type: "number", min: "1", max: "220", value: sectionMoveAmount, onChange: (event) => {
                if (event.target.value !== "") setSectionMoveAmount(Math.max(1, Math.min(220, Math.round(Number(event.target.value) || 1))));
              }, className: "h-8 w-16 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700 focus:border-green-400 focus:outline-none focus:ring-1 focus:ring-green-400" }),
              "px"
            ] })
          ] }),
          /* @__PURE__ */ jsxs4("p", { className: "text-[11px] leading-4 text-slate-500", children: [
            sectionMoveTogether ? "Colour, lines and contents move together." : "Contents move inside the colour; its edges stay still.",
            " ",
            activeEditorView === "mobile" ? "Mobile" : "Desktop",
            " only."
          ] })
        ] }),
        /* @__PURE__ */ jsx6("div", { className: "text-sm font-medium", children: "Coloured space inside" }),
        /* @__PURE__ */ jsx6("div", { className: "grid grid-cols-2 gap-2", children: ["above", "below"].map((side) => /* @__PURE__ */ jsxs4("label", { className: "block text-sm", children: [
          "Space ",
          side,
          " (px)",
          /* @__PURE__ */ jsx6("input", { "aria-label": `Section space ${side}`, type: "number", min: "0", max: "500", value: getSectionSpace(rows.map((row) => row.map((item) => activeEditorView === "mobile" ? getElementForView(item, "mobile") : item)), element.id, side, activeEditorView === "mobile" ? mobileCanvasHeight : canvasSize.height), onChange: (event) => {
            if (event.target.value !== "") updateSectionSpace(element.id, side, Number(event.target.value));
          }, className: "mt-1 w-full rounded border border-slate-300 px-2 py-2 text-sm" })
        ] }, side)) }),
        /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-600", children: "Adds coloured space above and below the section. Items move to make room; their size and wording stay the same." }),
        ["topLine", "bottomLine"].map((edge) => {
          const line = section[edge];
          const label = edge === "topLine" ? "Top line" : "Bottom line";
          return /* @__PURE__ */ jsxs4("div", { className: "rounded border border-green-200 bg-white p-2 space-y-2", children: [
            /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-2 text-sm", children: [
              /* @__PURE__ */ jsx6("input", { type: "checkbox", "aria-label": label, checked: !!line, onChange: (event) => updateElementInActiveView(element.id, { sectionBackground: { ...section, [edge]: event.target.checked ? { color: "#267245", width: 1 } : void 0 } }) }),
              label
            ] }),
            line && /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
              /* @__PURE__ */ jsxs4("label", { className: "text-xs", children: [
                "Colour",
                /* @__PURE__ */ jsx6(EmailColorInput, { label: `${label} colour`, value: /^#[a-f0-9]{6}$/i.test(line.color) ? line.color : "#267245", onChange: (chosenColor) => updateElementInActiveView(element.id, { sectionBackground: { ...section, [edge]: { ...line, color: chosenColor } } }), className: "mt-1 h-9 w-full rounded border border-slate-300" }, `${element.id}-${activeEditorView}-57662`)
              ] }),
              /* @__PURE__ */ jsxs4("label", { className: "text-xs", children: [
                "Thickness (px)",
                /* @__PURE__ */ jsx6("input", { "aria-label": `${label} thickness`, type: "number", min: "1", max: "12", value: line.width, onChange: (event) => {
                  if (event.target.value !== "") updateElementInActiveView(element.id, { sectionBackground: { ...section, [edge]: { ...line, width: Math.max(1, Math.min(12, Math.round(Number(event.target.value) || 1))) } } });
                }, className: "mt-1 w-full rounded border border-slate-300 px-2 py-2 text-sm" })
              ] })
            ] })
          ] }, edge);
        }),
        /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-600", children: "Applies to the version you are editing. Items beside each other share the same background." }),
        /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => detachBackgroundSection(element), className: "rounded border border-slate-300 bg-white px-2 py-1 text-sm", children: "Detach background from item" }),
        /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => updateElementInActiveView(element.id, { sectionBackground: void 0 }), className: "rounded border border-slate-300 bg-white px-2 py-1 text-sm", children: "Remove section background" })
      ] })
    ] });
  };
  const renderDividerDecorationControls = (element) => {
    if (element.type !== "divider") return null;
    const view = activeEditorView;
    const output = getElementForView(element, view);
    const appearance = getDividerAppearance(output.dividerDecoration, output.style.width, output.style.backgroundColor, output.style.height);
    const change = (patch) => {
      const decoration = { kind: appearance.id, size: output.dividerDecoration?.size || 20, color: appearance.color, lineThickness: output.dividerDecoration?.lineThickness || output.style.height || 2, ...patch };
      const height = decoration.kind === "none" ? decoration.lineThickness || 2 : (decoration.size || 20) + 4;
      if (view === "mobile") {
        updateMobileElement(element.id, { dividerDecoration: decoration, style: { ...element.mobile?.style, height } });
      } else {
        updateElement(element.id, {
          dividerDecoration: decoration,
          style: { ...element.style, height },
          ...!element.mobile?.independent && !element.mobile?.dividerDecoration ? { mobile: { ...element.mobile, style: { ...element.mobile?.style, height } } } : {}
        });
      }
    };
    return /* @__PURE__ */ jsxs4("div", { className: "rounded-lg border border-gray-200 p-3 space-y-3", children: [
      /* @__PURE__ */ jsx6("h4", { className: "text-sm font-medium text-gray-800", children: "Divider decorations" }),
      /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-500", children: "Choose matching decorations for both ends." }),
      /* @__PURE__ */ jsx6("div", { className: "grid grid-cols-2 gap-2", children: DIVIDER_DECORATIONS.map((choice) => /* @__PURE__ */ jsxs4("button", { type: "button", "aria-label": `Divider: ${choice.label}`, "aria-pressed": appearance.id === choice.id, onMouseDown: handlePanelControlMouseDown, onClick: () => change({ kind: choice.id }), className: `rounded-md border p-2 text-xs ${appearance.id === choice.id ? "border-green-600 bg-green-50 text-green-800" : "border-gray-200 hover:bg-gray-50"}`, children: [
        /* @__PURE__ */ jsxs4("span", { "aria-hidden": "true", className: "flex items-center gap-1 mb-1", style: { color: appearance.color }, children: [
          /* @__PURE__ */ jsx6("span", { children: choice.left }),
          /* @__PURE__ */ jsx6("span", { className: "h-px flex-1", style: { backgroundColor: appearance.lineColor } }),
          /* @__PURE__ */ jsx6("span", { children: choice.right })
        ] }),
        choice.label
      ] }, choice.id)) }),
      appearance.id !== "none" && /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
        /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
          "Decoration size",
          /* @__PURE__ */ jsx6("input", { "aria-label": "Decoration size", type: "number", min: 10, max: 36, value: output.dividerDecoration?.size || 20, onChange: (e) => change({ size: Math.max(10, Math.min(36, Number(e.target.value) || 20)) }), className: "mt-1 w-full border border-gray-300 rounded px-2 py-1 text-sm" })
        ] }),
        /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
          "Decoration colour",
          /* @__PURE__ */ jsx6(EmailColorInput, { label: "Decoration colour", value: appearance.color, onChange: (chosenColor) => change({ color: chosenColor }), className: "mt-1 w-full h-8 border border-gray-300 rounded" }, `${element.id}-${activeEditorView}-decoration-color`)
        ] })
      ] })
    ] });
  };
  const renderMobileBadgePairSize = (ids) => {
    if (activeEditorView !== "mobile" || ids.length < 1 || ids.length > 2) return null;
    const widthLimit = MOBILE_EMAIL_SAFE_WIDTH;
    const visible = editorElements.filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"));
    const badgeRow = mobileStoreBadgeRows(visible, widthLimit).find((row) => ids.every((id) => row.some((badge) => badge.id === id)));
    if (!badgeRow) return null;
    const badgeWidth = badgeRow.reduce((sum, badge) => sum + badge.style.width, 0);
    const gap = badgeRow[1].style.position.x - badgeRow[0].style.position.x - badgeRow[0].style.width;
    const resizeBadgePair = (width) => {
      if (!Number.isFinite(width) || width === badgeWidth) return;
      const resized = resizeMobileStoreBadgeRow(badgeRow, badgeRow.map((badge) => badge.style.width * width / badgeWidth), widthLimit);
      pushHistory("update", "Resized mobile store badges");
      const next = applyMobileBadgeRow(editorElements, resized).elements;
      setEditorElements(next);
      ensureMobileCanvasFits(next);
    };
    return /* @__PURE__ */ jsxs4("label", { className: "block text-sm text-gray-600", children: [
      "Mobile store badge pair size",
      /* @__PURE__ */ jsx6("input", { "aria-label": "Mobile store badge pair size", type: "range", min: Math.min(80, Math.floor(badgeWidth)), max: Math.floor(widthLimit - 32 - gap), value: Math.round(badgeWidth), onChange: (e) => resizeBadgePair(e.currentTarget.valueAsNumber), className: "block w-full mt-1" })
    ] });
  };
  const renderImageSizeAndCropControls = (element) => {
    if (element.type !== "image") return null;
    const view = activeEditorView;
    const output = getElementForView(element, view);
    const style = output.style;
    const linked = output.imageAspectRatioLinked !== false;
    const maxWidth = view === "mobile" ? MOBILE_EMAIL_SAFE_WIDTH : canvasSize.width;
    const maxHeight = view === "mobile" ? mobileCanvasHeight : canvasSize.height;
    const apply = (updates) => {
      if (view === "mobile") updateMobileElement(element.id, updates);
      else updateElement(element.id, updates);
    };
    const resize = (dimension, value) => {
      if (!Number.isFinite(value) || value <= 0) return;
      const ratio = output.imageAspectRatio || style.width / Math.max(1, style.height);
      let width = dimension === "width" ? value : linked ? value * ratio : style.width;
      let height = dimension === "height" ? value : linked ? value / ratio : style.height;
      const scale = Math.min(1, maxWidth / width, maxHeight / height);
      if (linked) {
        width *= scale;
        height *= scale;
      } else {
        width = Math.min(maxWidth, width);
        height = Math.min(maxHeight, height);
      }
      width = Math.max(1, Math.round(width));
      height = Math.max(1, Math.round(height));
      const frame = getImageCropFrame(output.imageCrop, style.width, style.height);
      const imageCrop = hasImageCrop(output.imageCrop) ? buildImageCropFromFrame(Math.round(frame.baseWidth * width / style.width), Math.round(frame.baseHeight * height / style.height), width, height, Math.round(frame.offsetX * width / style.width), Math.round(frame.offsetY * height / style.height)) : output.imageCrop;
      apply({ fullWidth: output.fullWidth === true && width === maxWidth, imageAspectRatio: linked ? ratio : width / height, imageCrop, style: { ...style, width, height, position: { x: view === "mobile" ? getResizedMobileX(style.position.x, style.width, width) : Math.min(style.position.x, Math.max(0, maxWidth - width)), y: Math.min(style.position.y, Math.max(0, maxHeight - height)) } } });
    };
    const cropValues = getImageCropValues(output.imageCrop);
    const trimEdge = (edge, value) => {
      if (!Number.isFinite(value)) return;
      const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" };
      const values = { ...cropValues, [edge]: Math.max(0, Math.min(80 - cropValues[opposite[edge]], value)) };
      const frame = getImageCropFrame(output.imageCrop, style.width, style.height);
      const width = Math.max(1, Math.round(frame.baseWidth * (100 - values.left - values.right) / 100));
      const height = Math.max(1, Math.round(frame.baseHeight * (100 - values.top - values.bottom) / 100));
      const offsetX = -Math.round(frame.baseWidth * values.left / 100), offsetY = -Math.round(frame.baseHeight * values.top / 100);
      apply({ fullWidth: false, imageAspectRatio: width / height, imageCrop: buildImageCropFromFrame(frame.baseWidth, frame.baseHeight, width, height, offsetX, offsetY), style: { ...style, width, height, position: { x: Math.max(0, Math.min(maxWidth - width, style.position.x + frame.offsetX - offsetX)), y: Math.max(0, Math.min(maxHeight - height, style.position.y + frame.offsetY - offsetY)) } } });
    };
    const resetCrop = () => {
      const frame = getImageCropFrame(output.imageCrop, style.width, style.height);
      const scale = Math.min(1, maxWidth / frame.baseWidth, maxHeight / frame.baseHeight);
      const width = Math.max(1, Math.round(frame.baseWidth * scale)), height = Math.max(1, Math.round(frame.baseHeight * scale));
      setImageDragMode("box");
      apply({ imageCrop: {}, imageAspectRatio: width / height, style: { ...style, width, height, position: { x: Math.max(0, Math.min(maxWidth - width, style.position.x + frame.offsetX)), y: Math.max(0, Math.min(maxHeight - height, style.position.y + frame.offsetY)) } } });
    };
    return /* @__PURE__ */ jsxs4("div", { className: "rounded-lg border border-gray-200 p-3 space-y-3", children: [
      /* @__PURE__ */ jsx6("h4", { className: "text-sm font-medium text-gray-800", children: "Image size & crop" }),
      output.link?.url && renderMobileBadgePairSize([element.id]),
      /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-2 text-sm text-gray-700", children: [
        /* @__PURE__ */ jsx6("input", { "aria-label": "Keep proportions", type: "checkbox", checked: linked, onChange: (e) => apply({ imageAspectRatioLinked: e.target.checked, imageAspectRatio: style.width / Math.max(1, style.height) }) }),
        "Keep proportions"
      ] }),
      /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-500", children: "When linked, changing either measurement resizes the whole image." }),
      /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
        /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
          "Width",
          /* @__PURE__ */ jsx6("input", { "aria-label": "Image width", type: "number", min: 1, max: maxWidth, value: style.width, onChange: (e) => resize("width", Number(e.target.value)), className: "mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm" })
        ] }),
        /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600", children: [
          "Height",
          /* @__PURE__ */ jsx6("input", { "aria-label": "Image height", type: "number", min: 1, max: maxHeight, value: style.height, onChange: (e) => resize("height", Number(e.target.value)), className: "mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs4("label", { className: "block text-xs text-gray-600", children: [
        "Image size",
        /* @__PURE__ */ jsx6("input", { "aria-label": "Image size", type: "range", min: 10, max: maxWidth, value: Math.max(10, style.width), onChange: (e) => resize("width", Number(e.target.value)), className: "block w-full mt-1" })
      ] }),
      /* @__PURE__ */ jsxs4("details", { className: "border-t border-gray-200 pt-2", children: [
        /* @__PURE__ */ jsx6("summary", { className: "cursor-pointer text-sm font-medium text-green-700", children: "Crop image" }),
        /* @__PURE__ */ jsx6("p", { className: "my-2 text-xs text-gray-500", children: "Trim the edges. The original image is kept." }),
        /* @__PURE__ */ jsx6("div", { className: "grid grid-cols-2 gap-2", children: ["top", "bottom", "left", "right"].map((edge) => /* @__PURE__ */ jsxs4("label", { className: "text-xs text-gray-600 capitalize", children: [
          edge,
          " (%)",
          /* @__PURE__ */ jsx6("input", { "aria-label": `Crop ${edge}`, type: "number", min: 0, max: 80, value: Math.round(cropValues[edge]), onChange: (e) => trimEdge(edge, Number(e.target.value)), className: "mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm" })
        ] }, edge)) }),
        /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelControlMouseDown, onClick: resetCrop, disabled: !hasImageCrop(output.imageCrop), className: "mt-2 w-full rounded border border-gray-300 px-2 py-1 text-xs disabled:opacity-50", children: "Restore uncropped image" })
      ] })
    ] });
  };
  const renderLayoutSpacingControls = (element) => {
    const mobile = activeEditorView === "mobile";
    const spacing = (mobile ? element.mobile?.layoutSpacing : element.layoutSpacing) || {};
    const change = (side, value, custom = false) => {
      const next = { ...spacing, [side]: tidySpacingValue(value), [side === "above" ? "aboveCustom" : "belowCustom"]: custom };
      const gapRows = getBackgroundRows(activeEditorView);
      const canvasHeight = mobile ? mobileCanvasHeight : canvasSize.height;
      const backgrounds = getVisibleElementsForView(activeEditorView).filter((item) => item.type === "background");
      const positionedRows = mobile && mobileLayoutMode === "positioned" ? groupPositionedEmailRows(gapRows.flat(), MOBILE_EMAIL_SAFE_WIDTH) : gapRows;
      const shifted = setEmailSectionOutsideGap(gapRows, element.id, side, value, canvasHeight, custom, backgrounds) ?? (!mobile || mobileLayoutMode === "positioned" || backgrounds.length ? setEmailPositionedGap(positionedRows, backgrounds, element.id, side, value, canvasHeight, custom) : void 0);
      if (shifted) {
        applySectionRows(shifted, `Changed outside space ${side}`);
        return;
      }
      if (mobile) {
        const ordered = getMobileSortedElements();
        const rows2 = mobileLayoutMode === "positioned" ? groupPositionedEmailRows(ordered.map((item) => getElementForView(item, "mobile")), MOBILE_EMAIL_SAFE_WIDTH) : ordered.map((item) => [item]);
        const index = rows2.findIndex((row) => row.some((item) => item.id === element.id));
        const sameRow2 = new Set(rows2[index]?.map((item) => item.id) || [element.id]);
        const adjoiningRow2 = new Set(rows2[index + (side === "above" ? -1 : 1)]?.map((item) => item.id) || []);
        const opposite2 = side === "above" ? "below" : "above";
        const source = editorElements.map((item) => {
          const field = sameRow2.has(item.id) ? side : adjoiningRow2.has(item.id) ? opposite2 : null;
          return field ? { ...item, mobile: { ...item.mobile, layoutSpacing: {
            ...item.mobile?.layoutSpacing,
            [field]: tidySpacingValue(value),
            [field === "above" ? "aboveCustom" : "belowCustom"]: custom
          } } } : item;
        });
        applyMobileFlowOrder(ordered.map((item) => item.id), `Changed mobile space ${side}`, true, source);
        return;
      }
      const rows = getDesktopLayerRows();
      const rowIndex = rows.findIndex((row) => row.ids.includes(element.id));
      const sameRow = new Set(rowIndex < 0 ? [element.id] : rows[rowIndex].ids);
      const adjoiningRow = new Set(rowIndex < 0 ? [] : rows[rowIndex + (side === "above" ? -1 : 1)]?.ids || []);
      const opposite = side === "above" ? "below" : "above";
      pushHistory("format", `Changed desktop space ${side}`);
      setEditorElements((previous) => previous.map((item) => {
        const field = sameRow.has(item.id) ? side : adjoiningRow.has(item.id) ? opposite : null;
        if (!field) return item;
        return { ...item, layoutSpacing: { ...item.layoutSpacing || {}, [field]: tidySpacingValue(value), [field === "above" ? "aboveCustom" : "belowCustom"]: custom } };
      }));
    };
    return /* @__PURE__ */ jsxs4("div", { className: "rounded border border-gray-200 p-3 space-y-2", children: [
      /* @__PURE__ */ jsxs4("div", { className: "text-sm font-medium text-gray-700", children: [
        "Section spacing \xB7 ",
        mobile ? "Mobile" : "Desktop"
      ] }),
      /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-500", children: mobile ? "Spacing moves mobile items immediately and leaves desktop unchanged." : "At a coloured section, spacing moves the whole coloured area immediately. Inside space stays the same. Use Tidy Layout for other spacing." }),
      isTopBannerElement(element) && /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-500", children: "Top banners stay at the top." }),
      ["above", "below"].map((side) => {
        const value = tidySpacingValue(spacing[side]);
        const custom = spacing[side === "above" ? "aboveCustom" : "belowCustom"] === true || value !== void 0 && ![8, 20, 40].includes(value);
        const label = `Space ${side}`;
        return /* @__PURE__ */ jsxs4("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsx6("label", { className: "block text-sm text-gray-700", htmlFor: `spacing-${side}`, children: label }),
          /* @__PURE__ */ jsxs4("select", { disabled: side === "above" && isTopBannerElement(element), id: `spacing-${side}`, "aria-label": label, className: "w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm", value: custom ? "custom" : value === void 0 ? "auto" : String(value), onChange: (event) => {
            const chosen = event.target.value;
            change(side, chosen === "auto" ? void 0 : chosen === "custom" ? value ?? 20 : Number(chosen), chosen === "custom");
          }, children: [
            /* @__PURE__ */ jsx6("option", { value: "auto", children: "Automatic" }),
            /* @__PURE__ */ jsx6("option", { value: "8", children: "Tight" }),
            /* @__PURE__ */ jsx6("option", { value: "20", children: "Normal" }),
            /* @__PURE__ */ jsx6("option", { value: "40", children: "Spacious" }),
            /* @__PURE__ */ jsx6("option", { value: "custom", children: "Custom" })
          ] }),
          custom && /* @__PURE__ */ jsxs4("label", { className: "block text-xs text-gray-500", children: [
            "Higher numbers add more space (0\u2013220).",
            /* @__PURE__ */ jsx6("input", { "aria-label": `${label} amount`, type: "number", min: "0", max: "220", step: "1", value: value ?? 20, className: "mt-1 w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm", onChange: (event) => {
              if (event.target.value !== "" && Number.isFinite(event.target.valueAsNumber)) change(side, event.target.valueAsNumber, true);
            } })
          ] })
        ] }, side);
      })
    ] });
  };
  const renderVisibilityControls = (element) => {
    const desktopVisible = isElementVisibleInView(element, "desktop");
    const mobileVisible = isElementVisibleInView(element, "mobile");
    return /* @__PURE__ */ jsxs4("div", { className: "rounded-md border border-gray-200 bg-gray-50 p-3", children: [
      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Visibility" }),
      /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-2 text-sm text-gray-700", children: [
          /* @__PURE__ */ jsx6("input", { type: "checkbox", checked: desktopVisible, onChange: (event) => setElementVisibilityForView(element.id, "desktop", event.target.checked), className: "w-4 h-4 text-green-600 rounded focus:ring-green-500" }),
          "Desktop visible"
        ] }),
        /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-2 text-sm text-gray-700", children: [
          /* @__PURE__ */ jsx6("input", { type: "checkbox", checked: mobileVisible, onChange: (event) => setElementVisibilityForView(element.id, "mobile", event.target.checked), className: "w-4 h-4 text-green-600 rounded focus:ring-green-500" }),
          "Mobile visible"
        ] })
      ] })
    ] });
  };
  const getImageCropValues = (crop) => {
    const top2 = Math.max(0, Math.min(80, crop?.top || 0));
    const bottom2 = Math.max(0, Math.min(80, crop?.bottom || 0));
    const left = Math.max(0, Math.min(80, crop?.left || 0));
    const right = Math.max(0, Math.min(80, crop?.right || 0));
    return { top: top2, bottom: bottom2, left, right };
  };
  const hasImageCrop = (crop) => {
    const values = getImageCropValues(crop);
    return values.top > 0 || values.bottom > 0 || values.left > 0 || values.right > 0;
  };
  const getImageCropFrame = (crop, boxWidth, boxHeight) => {
    if (!hasImageCrop(crop)) return { baseWidth: boxWidth, baseHeight: boxHeight, offsetX: 0, offsetY: 0 };
    const values = getImageCropValues(crop);
    const visibleWidth = Math.max(20, 100 - values.left - values.right);
    const visibleHeight = Math.max(20, 100 - values.top - values.bottom);
    const baseWidth = Math.max(boxWidth, Math.round(crop?.baseWidth ?? boxWidth * 100 / visibleWidth));
    const baseHeight = Math.max(boxHeight, Math.round(crop?.baseHeight ?? boxHeight * 100 / visibleHeight));
    const fallbackOffsetX = -Math.round(boxWidth * values.left / visibleWidth);
    const fallbackOffsetY = -Math.round(boxHeight * values.top / visibleHeight);
    const offsetX = Math.max(boxWidth - baseWidth, Math.min(0, Math.round(crop?.offsetX ?? fallbackOffsetX)));
    const offsetY = Math.max(boxHeight - baseHeight, Math.min(0, Math.round(crop?.offsetY ?? fallbackOffsetY)));
    return { baseWidth, baseHeight, offsetX, offsetY };
  };
  const getCroppedImageDisplayStyle = (crop, boxWidth, boxHeight) => {
    const frame = getImageCropFrame(crop, boxWidth, boxHeight);
    return {
      width: `${frame.baseWidth}px`,
      height: `${frame.baseHeight}px`,
      left: `${frame.offsetX}px`,
      top: `${frame.offsetY}px`,
      marginLeft: `${frame.offsetX}px`,
      marginTop: `${frame.offsetY}px`
    };
  };
  const buildImageCropFromFrame = (baseWidth, baseHeight, boxWidth, boxHeight, offsetX, offsetY) => ({
    top: Math.max(0, Math.min(80, -offsetY / Math.max(1, baseHeight) * 100)),
    bottom: Math.max(0, Math.min(80, (baseHeight + offsetY - boxHeight) / Math.max(1, baseHeight) * 100)),
    left: Math.max(0, Math.min(80, -offsetX / Math.max(1, baseWidth) * 100)),
    right: Math.max(0, Math.min(80, (baseWidth + offsetX - boxWidth) / Math.max(1, baseWidth) * 100)),
    baseWidth,
    baseHeight,
    offsetX,
    offsetY
  });
  const getImageZoomPercent = (crop, boxWidth, boxHeight) => {
    const frame = getImageCropFrame(crop, boxWidth, boxHeight);
    const zoom2 = Math.max(frame.baseWidth / Math.max(1, boxWidth), frame.baseHeight / Math.max(1, boxHeight));
    return Math.max(100, Math.min(300, Math.round(zoom2 * 100)));
  };
  const buildImageCropFromZoom = (crop, boxWidth, boxHeight, zoomPercent) => {
    const zoom2 = Math.max(100, Math.min(300, Math.round(zoomPercent || 100)));
    if (zoom2 <= 100) return {};
    const currentFrame = getImageCropFrame(crop, boxWidth, boxHeight);
    const nextBaseWidth = Math.round(boxWidth * (zoom2 / 100));
    const nextBaseHeight = Math.round(boxHeight * (zoom2 / 100));
    const currentCenterX = -currentFrame.offsetX + boxWidth / 2;
    const currentCenterY = -currentFrame.offsetY + boxHeight / 2;
    const centerRatioX = currentFrame.baseWidth > boxWidth ? currentCenterX / Math.max(1, currentFrame.baseWidth) : 0.5;
    const centerRatioY = currentFrame.baseHeight > boxHeight ? currentCenterY / Math.max(1, currentFrame.baseHeight) : 0.5;
    const nextOffsetX = Math.max(boxWidth - nextBaseWidth, Math.min(0, Math.round(boxWidth / 2 - nextBaseWidth * centerRatioX)));
    const nextOffsetY = Math.max(boxHeight - nextBaseHeight, Math.min(0, Math.round(boxHeight / 2 - nextBaseHeight * centerRatioY)));
    return buildImageCropFromFrame(nextBaseWidth, nextBaseHeight, boxWidth, boxHeight, nextOffsetX, nextOffsetY);
  };
  const buildCroppedEmailImage = (src, alt, boxWidth, boxHeight, crop, borderRadius) => {
    const frame = getImageCropFrame(crop, boxWidth, boxHeight);
    const isCropped = hasImageCrop(crop);
    const imageFit = isCropped ? "cover" : "contain";
    const safeSrc = escapeHtmlAttr(src);
    const safeAlt = escapeHtmlAttr(alt);
    const radiusStyle = borderRadius ? `border-radius:${borderRadius}px;` : "";
    if (!isCropped) {
      return `<div style="width:${boxWidth}px; max-width:100%; height:${boxHeight}px; overflow:hidden; margin:0 auto; display:block; ${radiusStyle}"><img src="${safeSrc}" alt="${safeAlt}" width="${frame.baseWidth}" height="${frame.baseHeight}" style="width:${frame.baseWidth}px; min-width:${frame.baseWidth}px; max-width:none; height:${frame.baseHeight}px; margin-left:${frame.offsetX}px; margin-top:${frame.offsetY}px; object-fit:${imageFit}; display:block; border:0; outline:none;"></div>`;
    }
    return `<div style="width:${boxWidth}px; max-width:100%; height:${boxHeight}px; overflow:hidden; margin:0 auto; display:block; font-size:0; line-height:0; background-image:url('${safeSrc}'); background-repeat:no-repeat; background-size:${frame.baseWidth}px ${frame.baseHeight}px; background-position:${frame.offsetX}px ${frame.offsetY}px; ${radiusStyle}"><!--[if mso]><img src="${safeSrc}" alt="${safeAlt}" width="${frame.baseWidth}" height="${frame.baseHeight}" style="width:${frame.baseWidth}px; min-width:${frame.baseWidth}px; max-width:none; height:${frame.baseHeight}px; margin-left:${frame.offsetX}px; margin-top:${frame.offsetY}px; object-fit:${imageFit}; display:block; border:0; outline:none;"><![endif]--><!--[if !mso]><!--><img src="${safeSrc}" alt="${safeAlt}" width="${boxWidth}" height="${boxHeight}" style="display:block; width:${boxWidth}px; max-width:100%; height:${boxHeight}px; opacity:0; border:0; outline:none;"><!--<![endif]--></div>`;
  };
  const reflowTextGrowth = (previous, next, id, view, allowShrink = false) => {
    const before = previous.find((item) => item.id === id);
    const after = next.find((item) => item.id === id);
    if (!before || !after || !isElementVisibleInView(before, view)) return next;
    const original = getElementForView(before, view);
    const height = getElementForView(after, view).style.height;
    if (height === original.style.height || height < original.style.height && !allowShrink) return next;
    const mobile = view === "mobile";
    const visible = previous.filter((item) => isElementVisibleInView(item, view)).map((item) => getElementForView(item, view));
    const rows = groupPositionedEmailRows(visible.filter((item) => item.type !== "background"), mobile ? MOBILE_EMAIL_SAFE_WIDTH : canvasSize.width);
    const styles = getTextGrowthStyles(rows, visible.filter((item) => item.type === "background"), original, height, mobile ? mobileCanvasHeight : canvasSize.height, allowShrink);
    return next.map((item) => {
      const style = styles.get(item.id);
      if (!style) return item;
      const independent = item.mobile?.independent ? item : freezeMobileEmailElement(item, getElementForView(item, "mobile"));
      return mobile ? { ...independent, mobile: { ...independent.mobile, style } } : { ...independent, style };
    });
  };
  const updateMobileElement = (id, updates, allowTextResize = false) => {
    const target = editorElements.find((el) => el.id === id);
    if (!target) return;
    const isTextEdit = (target.type === "text" || target.type === "heading") && updates.style?.height !== void 0 && (Object.prototype.hasOwnProperty.call(updates, "content") || Object.prototype.hasOwnProperty.call(updates, "contentHtml"));
    if (isTextEdit && !allowTextResize && target.mobile?.manualHeight === true) {
      updates = {
        ...updates,
        style: {
          ...updates.style,
          height: Math.max(getElementForView(target, "mobile").style.height, updates.style.height)
        }
      };
    }
    if (!interactionRef.current.active || !interactionRef.current.pushed) {
      pushHistory("update", `Updated mobile ${target.type}`, "mobile");
      if (interactionRef.current.active) interactionRef.current.pushed = true;
    }
    setEditorElements((prevElements) => {
      const next = prevElements.map((el) => {
        if (el.id !== id) return el;
        const mobileBase = el.mobile?.independent ? el.mobile : freezeMobileEmailElement(el, getElementForView(el, "mobile")).mobile;
        const nextMobile = {
          ...mobileBase,
          ...updates,
          style: updates.style ? {
            ...mobileBase.style || {},
            ...updates.style,
            position: updates.style.position ? {
              ...mobileBase.style?.position || {},
              ...updates.style.position
            } : mobileBase.style?.position
          } : mobileBase.style,
          videoData: updates.videoData ? {
            ...mobileBase.videoData || {},
            ...updates.videoData
          } : mobileBase.videoData
        };
        return { ...el, mobile: nextMobile };
      });
      return isTextEdit ? reflowTextGrowth(prevElements, next, id, "mobile") : next;
    });
  };
  const clearMobileElement = (id) => {
    const target = editorElements.find((el) => el.id === id);
    if (!target?.mobile) return;
    pushHistory("update", `Reset mobile ${target.type}`);
    setEditorElements(
      (prevElements) => prevElements.map((el) => {
        if (el.id !== id) return el;
        return copyDesktopEmailElementToMobile(el, canvasSize.width);
      })
    );
  };
  const renderMobileImageCropControls = (element, mobileElement) => {
    const mobileStyle = mobileElement.style;
    const mobileImageZoom = getImageZoomPercent(mobileElement.imageCrop, mobileStyle.width, mobileStyle.height);
    const canMoveMobileImage = mobileImageZoom > 100 || hasImageCrop(mobileElement.imageCrop);
    return /* @__PURE__ */ jsxs4("div", { className: "pt-2 border-t border-green-200 space-y-2", children: [
      /* @__PURE__ */ jsxs4("div", { children: [
        /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between mb-1", children: [
          /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700", children: "Image zoom" }),
          /* @__PURE__ */ jsxs4("span", { className: "text-xs text-gray-600", children: [
            mobileImageZoom,
            "%"
          ] })
        ] }),
        /* @__PURE__ */ jsx6(
          "input",
          {
            type: "range",
            min: 100,
            max: 300,
            step: 5,
            value: mobileImageZoom,
            onMouseDown: handlePanelControlMouseDown,
            onChange: (e) => {
              const zoom2 = parseInt(e.target.value, 10) || 100;
              updateMobileElement(element.id, {
                imageCrop: buildImageCropFromZoom(mobileElement.imageCrop, mobileStyle.width, mobileStyle.height, zoom2)
              });
              if (zoom2 > 100) {
                setImageDragMode("image");
              } else {
                setImageDragMode("box");
              }
            },
            className: "w-full"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs4("div", { children: [
        /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Mobile image drag" }),
        /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelControlMouseDown, onClick: () => setImageDragMode("box"), className: `px-3 py-1.5 text-xs rounded border ${imageDragMode === "box" ? "border-green-600 bg-white text-green-700" : "border-green-300 bg-green-50 text-gray-700 hover:bg-white"}`, children: "Move box" }),
          /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelControlMouseDown, onClick: () => setImageDragMode("image"), disabled: !canMoveMobileImage, className: `px-3 py-1.5 text-xs rounded border ${imageDragMode === "image" && canMoveMobileImage ? "border-green-600 bg-white text-green-700" : "border-green-300 bg-green-50 text-gray-700 hover:bg-white"} ${canMoveMobileImage ? "" : "opacity-50 cursor-not-allowed"}`, children: "Move image" })
        ] })
      ] }),
      canMoveMobileImage ? /* @__PURE__ */ jsx6(
        "button",
        {
          type: "button",
          onMouseDown: handlePanelControlMouseDown,
          onClick: () => {
            setImageDragMode("box");
            updateMobileElement(element.id, { imageCrop: {} });
          },
          className: "w-full px-3 py-1.5 text-xs border border-green-300 rounded hover:bg-white text-green-700",
          children: "Reset Mobile Cropping"
        }
      ) : null
    ] });
  };
  useEffect4(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("helfiCampaigns:v2:templateEditorPropertiesCollapsed", "false");
    }
  }, [propertiesCollapsed]);
  useEffect4(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("helfiCampaigns:v2:templateEditorHeaderCollapsed", headerCollapsed ? "true" : "false");
    }
  }, [headerCollapsed]);
  useEffect4(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("helfiCampaigns:v2:templateEditorCanvasControlsCollapsed", canvasControlsCollapsed ? "true" : "false");
    }
  }, [canvasControlsCollapsed]);
  useEffect4(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("helfiCampaigns:v2:templateEditorTemplateSettingsCollapsed", templateSettingsCollapsed ? "true" : "false");
    }
  }, [templateSettingsCollapsed]);
  useLayoutEffect(() => {
    editorElementsRef.current = editorElements;
  }, [editorElements]);
  useLayoutEffect(() => {
    activeEditorViewRef.current = activeEditorView;
    rememberEditorView(templateId, activeEditorView);
  }, [activeEditorView, templateId]);
  const currentCanvasSettings = () => ({
    width: canvasSize.width,
    height: canvasSize.height,
    mobileHeight: mobileCanvasHeight,
    autoFitHeight,
    mobileAutoFitHeight,
    mobileFollowsDesktop,
    mobileInitialized,
    mobileLayoutMode,
    mobileBackgroundColor,
    mobileBackgroundImageUrl,
    backgroundColor: canvasBackgroundColor,
    backgroundImageUrl: canvasBackgroundImageUrl.trim() || void 0
  });
  const acceptAutomaticLayoutBaseline = (elements, canvasSettings = currentCanvasSettings()) => {
    if (saving || saveInFlight.current || latestTemplateSnapshotRef.current !== lastSavedSnapshotRef.current) return;
    const snapshot = buildTemplateSnapshot({ ...templateForm, elements, canvasSettings });
    lastSavedSnapshotRef.current = snapshot;
    lastAutosaveCompletedSnapshotRef.current = snapshot;
    followingDesktopSnapshotRef.current = desktopFollowSnapshot(elements, canvasSettings.width, canvasSettings.backgroundColor, canvasSettings.backgroundImageUrl);
    followingMobileSnapshotRef.current = mobileFollowSnapshot(elements, canvasSettings.mobileHeight ?? canvasSettings.height, canvasSettings.mobileBackgroundColor || "#ffffff", canvasSettings.mobileBackgroundImageUrl || "");
  };
  const buildTemplateData = (source = editorElements) => ({
    id: templateId || Date.now().toString(),
    name: templateForm.name,
    subject: templateForm.subject,
    type: templateForm.type,
    htmlContent: generateHtmlFromElements(source),
    textContent: generatePlainTextFromElements(source),
    elements: source,
    canvasSettings: currentCanvasSettings(),
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  });
  const buildTemplateSnapshot = (template) => JSON.stringify({
    emailRenderRevision,
    metadataSnapshot,
    name: template.name,
    subject: template.subject,
    type: template.type,
    elements: template.elements,
    canvasSettings: {
      width: template.canvasSettings.width,
      height: template.canvasSettings.height,
      mobileHeight: template.canvasSettings.mobileHeight ?? template.canvasSettings.height,
      autoFitHeight: loadedEmailAutoFit(template.canvasSettings.autoFitHeight),
      mobileAutoFitHeight: loadedEmailAutoFit(template.canvasSettings.mobileAutoFitHeight),
      mobileFollowsDesktop: template.canvasSettings.mobileFollowsDesktop ?? false,
      mobileInitialized: template.canvasSettings.mobileInitialized ?? true,
      mobileLayoutMode: template.canvasSettings.mobileLayoutMode || "stacked",
      mobileBackgroundColor: template.canvasSettings.mobileBackgroundColor ?? template.canvasSettings.backgroundColor ?? "#ffffff",
      mobileBackgroundImageUrl: template.canvasSettings.mobileBackgroundImageUrl ?? template.canvasSettings.backgroundImageUrl ?? "",
      backgroundColor: template.canvasSettings.backgroundColor || "#ffffff",
      backgroundImageUrl: template.canvasSettings.backgroundImageUrl?.trim() || void 0
    }
  });
  useEffect4(() => {
    editorElements.forEach((el) => {
      releaseContentLock(el.id, getElementForView(el, activeEditorView).contentHtml, "state-sync");
    });
  }, [editorElements, activeEditorView]);
  const lastSelectedTypeRef = useRef3(null);
  useEffect4(() => {
    const prevType = lastSelectedTypeRef.current;
    const currentElement = selectedElement ? editorElements.find((el) => el.id === selectedElement) || null : null;
    const currentType = currentElement?.type ?? null;
    if (!selectedElement) {
      lastSelectedTypeRef.current = currentType;
      return;
    } else if (currentType === "video") {
      const url = (currentElement?.videoData?.url || currentElement?.content || "").toString().trim();
      if (!url) setPropertiesCollapsed(false);
    } else if (currentType === "button") {
      const url = currentElement?.buttonData?.url || "";
      if (!String(url || "").trim()) setPropertiesCollapsed(false);
    }
    lastSelectedTypeRef.current = currentType;
  }, [selectedElement, editorElements]);
  const PLACEHOLDER_TEXT = "Click to start typing";
  const contentLocksRef = useRef3({});
  const placeholderClearedRef = useRef3(/* @__PURE__ */ new Set());
  const clearedByUserRef = useRef3(/* @__PURE__ */ new Set());
  const normalizeHtml = (value) => (value || "").replace(/\u00a0/g, " ").replace(/\r\n/g, "\n").trim();
  const logTextDebug = (elementId, phase, payload) => {
    if (typeof window === "undefined") return;
    const flag = window.__TEXT_BOX_DEBUG;
    if (flag === false) return;
    void 0;
  };
  const setContentLock = (elementId, html, reason) => {
    const clean = normalizeHtml(html);
    if (!clean) return;
    contentLocksRef.current[elementId] = {
      html: html || "",
      reason,
      setAt: Date.now()
    };
    logTextDebug(elementId, "lock-set", { reason, html: clean });
  };
  const releaseContentLock = (elementId, stateHtml, phase) => {
    const lock = contentLocksRef.current[elementId];
    if (lock && normalizeHtml(stateHtml) === normalizeHtml(lock.html)) {
      delete contentLocksRef.current[elementId];
      logTextDebug(elementId, "lock-cleared", {
        phase,
        html: normalizeHtml(stateHtml)
      });
    }
  };
  const ensurePlaceholderCleared = (element, target, phase = "focus") => {
    if (placeholderClearedRef.current.has(element.id)) return;
    if (element.content === PLACEHOLDER_TEXT) {
      placeholderClearedRef.current.add(element.id);
      logTextDebug(element.id, "placeholder-focused", { phase });
    }
  };
  const [editingTextElement, setEditingTextElement] = useState5(null);
  const [tempTextContent, setTempTextContent] = useState5("");
  const editingTextElementRef = useRef3(null);
  const richTextMutationObserversRef = useRef3({});
  const richTextMutationFrameRef = useRef3({});
  const richTextRecentlyEditingRef = useRef3({});
  const richTextBlurExitTimeoutsRef = useRef3({});
  useLayoutEffect(() => {
    editingTextElementRef.current = editingTextElement;
    if (editingTextElement) richTextRecentlyEditingRef.current[editingTextElement] = Date.now() + 1e4;
    return () => {
      Object.values(richTextBlurExitTimeoutsRef.current).forEach(clearTimeout);
      richTextBlurExitTimeoutsRef.current = {};
    };
  }, [editingTextElement, activeEditorView]);
  useEffect4(() => {
    return () => {
      Object.values(richTextMutationObserversRef.current).forEach((observer) => observer.disconnect());
      Object.values(richTextMutationFrameRef.current).forEach((frame) => cancelAnimationFrame(frame));
      Object.values(richTextBlurExitTimeoutsRef.current).forEach((timeout) => clearTimeout(timeout));
      richTextMutationObserversRef.current = {};
      richTextMutationFrameRef.current = {};
      richTextBlurExitTimeoutsRef.current = {};
    };
  }, []);
  const validateGmailDesign = () => {
    setDesignWarnings([]);
  };
  useEffect4(() => {
    validateGmailDesign();
  }, [editorElements, canvasSize, mobileCanvasHeight]);
  const dragStateRef = useRef3({
    isDragging: false,
    dragStarted: false,
    elementId: null
  });
  const dragTimeoutRef = useRef3(null);
  const lastElementInteractionRef = useRef3(0);
  useEffect4(() => {
    return () => {
      if (dragTimeoutRef.current) {
        clearTimeout(dragTimeoutRef.current);
        dragTimeoutRef.current = null;
      }
    };
  }, []);
  const textEditRef = useRef3(null);
  const propertiesTextAreaRef = useRef3(null);
  const inlineLogoSelectionRef = useRef3(null);
  const logoSizingRef = useRef3(false);
  const [logoSizeDraft, setLogoSizeDraft] = useState5(null);
  const lastPropertiesTextSelectionRef = useRef3(null);
  const propertiesTextFormatSourceRef = useRef3("canvas");
  const textColorSelectionRef = useRef3(null);
  useEffect4(() => {
    textColorSelectionRef.current = null;
    lastPropertiesTextSelectionRef.current = null;
  }, [activeEditorView, selectedElement]);
  const isEditingTextFlagRef = useRef3(false);
  useEffect4(() => {
    if (typeof window !== "undefined") {
      window.__templateEditorIsEditingText = false;
    }
    return () => {
      if (typeof window !== "undefined") {
        window.__templateEditorIsEditingText = false;
      }
    };
  }, []);
  const setTextEditingActive = (value) => {
    isEditingTextFlagRef.current = value;
    if (typeof window !== "undefined") {
      window.__templateEditorIsEditingText = value;
    }
  };
  const markRichTextRecentlyEdited = (elementId) => {
    if (!elementId) return;
    richTextRecentlyEditingRef.current[elementId] = Date.now() + 1e4;
  };
  const scheduleRichTextEditingExit = (elementId) => {
    focusedContentEditableRef.current = null;
    const existingTimeout = richTextBlurExitTimeoutsRef.current[elementId];
    if (existingTimeout) clearTimeout(existingTimeout);
    const view = activeEditorView;
    const timeout = window.setTimeout(() => {
      if (richTextBlurExitTimeoutsRef.current[elementId] !== timeout) return;
      delete richTextBlurExitTimeoutsRef.current[elementId];
      if (editingTextElementRef.current !== elementId || activeEditorViewRef.current !== view) return;
      exitTextEditingMode(elementId);
    }, 750);
    richTextBlurExitTimeoutsRef.current[elementId] = timeout;
  };
  const exitTextEditingMode = (elementId) => {
    const current = editingTextElementRef.current;
    if (!current || elementId && current !== elementId) return;
    const pendingExit = richTextBlurExitTimeoutsRef.current[current];
    if (pendingExit) {
      clearTimeout(pendingExit);
      delete richTextBlurExitTimeoutsRef.current[current];
    }
    editingTextElementRef.current = null;
    setTextEditingActive(false);
    suppressHistoryRef.current = false;
    interactionRef.current = { active: false, pushed: false };
    markRichTextRecentlyEdited(current);
    setEditingTextElement(null);
    setTempTextContent("");
    setTimeout(() => {
      if (!editingTextElementRef.current && canvasWrapperRef.current) {
        canvasWrapperRef.current.focus({ preventScroll: true });
      }
    }, 0);
  };
  useEffect4(() => {
    if (!editingTextElement || !textEditRef.current) return;
    const el = editorElements.find((el2) => el2.id === editingTextElement);
    if (!el) return;
    const onPaste = async (ev) => {
      if (document.activeElement !== textEditRef.current) return;
      ev.preventDefault();
      const dt = ev.clipboardData;
      if (!dt) return;
      const html = dt.getData("text/html") || "";
      let text = "";
      if (html) {
        text = htmlToPlainWithParagraphBreaks(html);
      } else {
        text = dt.getData("text/plain") || "";
      }
      text = (text || "").replace(/\u00a0/g, " ").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
      const target = textEditRef.current;
      const currentValue = target?.value ?? tempTextContent;
      const selStart = target && typeof target.selectionStart === "number" ? target.selectionStart : currentValue.length;
      const selEnd = target && typeof target.selectionEnd === "number" ? target.selectionEnd : selStart;
      const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
      const nextValue = currentValue.slice(0, selStart) + text + currentValue.slice(selEnd);
      const nextHtml = normalizeHtmlForSave(toSimpleHtml(nextValue, viewElement.contentHtml), getElementParagraphSpacing(viewElement));
      const styleRef = { ...viewElement.style, width: viewElement.style.width };
      const nextHeight = nextHtml.trim().length > 0 ? measureHtmlHeight(nextHtml, styleRef) : measureAutoHeight(nextValue, styleRef, el.type);
      setTempTextContent(nextValue);
      if (el && (el.type === "text" || el.type === "heading" || el.type === "button")) {
        updateElementInActiveView(editingTextElement, {
          content: nextValue,
          contentHtml: nextHtml,
          style: { ...viewElement.style, height: nextHeight }
        });
      }
      requestAnimationFrame(() => {
        if (textEditRef.current) {
          const cursor = selStart + text.length;
          textEditRef.current.setSelectionRange(cursor, cursor);
        }
      });
    };
    textEditRef.current.addEventListener("paste", onPaste);
    return () => {
      textEditRef.current && textEditRef.current.removeEventListener("paste", onPaste);
    };
  }, [editingTextElement, editorElements]);
  useEffect4(() => {
    if (!editingTextElement) return;
    if (!textEditRef.current) return;
    const el = editorElements.find((el2) => el2.id === editingTextElement);
    if (!el || el.type !== "text" && el.type !== "heading" && el.type !== "button") return;
    const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
    const newH = measureAutoHeight(tempTextContent, viewElement.style, el.type);
    updateElementInActiveView(editingTextElement, {
      style: { ...viewElement.style, height: newH }
    });
  }, [tempTextContent]);
  useEffect4(() => {
    const handleMouseMove = (e) => {
      if (isResizing) {
        const newWidth = window.innerWidth - e.clientX;
        const clampedWidth = Math.max(PROPERTIES_PANEL_MIN_WIDTH, Math.min(EMAIL_SAFE_WIDTH, newWidth));
        setPropertiesPanelWidth(clampedWidth);
      }
    };
    const handleMouseUp = () => {
      setIsResizing(false);
    };
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isResizing]);
  useEffect4(() => {
    const handleMouseMove = (e) => {
      if (!isLeftSidebarResizing) return;
      const leftEdge = leftSidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - leftEdge;
      const clampedWidth = Math.max(256, Math.min(480, newWidth));
      setLeftSidebarWidth(clampedWidth);
    };
    const handleMouseUp = () => {
      setIsLeftSidebarResizing(false);
    };
    if (isLeftSidebarResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isLeftSidebarResizing]);
  useEffect4(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("helfiCampaigns:v2:templateEditorPanelWidth", propertiesPanelWidth.toString());
    }
  }, [propertiesPanelWidth]);
  useEffect4(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("helfiCampaigns:v2:templateEditorLeftSidebarWidth", leftSidebarWidth.toString());
    }
  }, [leftSidebarWidth]);
  useEffect4(() => {
    if (editingTextElement && textEditRef.current) {
      textEditRef.current.focus();
      textEditRef.current.setSelectionRange(textEditRef.current.value.length, textEditRef.current.value.length);
    }
  }, [editingTextElement]);
  const handleResizeStart = (e) => {
    e.preventDefault();
    setIsResizing(true);
  };
  const handleResizeDoubleClick = () => {
    setPropertiesPanelWidth(PROPERTIES_PANEL_MIN_WIDTH);
  };
  const handleLeftSidebarResizeStart = (e) => {
    e.preventDefault();
    setIsLeftSidebarResizing(true);
  };
  const handleLeftSidebarResizeDoubleClick = () => {
    setLeftSidebarWidth(256);
  };
  const beginTextInteraction = () => {
    interactionRef.current = { active: true, pushed: false };
  };
  const recordTextEditHistoryOnce = (description = "Edited text") => {
    if (!interactionRef.current.active) {
      beginTextInteraction();
    }
    if (interactionRef.current.pushed) return;
    const previousSuppress = suppressHistoryRef.current;
    suppressHistoryRef.current = false;
    pushHistory("update", description);
    suppressHistoryRef.current = previousSuppress;
    interactionRef.current.pushed = true;
  };
  const startEditingText = (elementId) => {
    const element = editorElements.find((el) => el.id === elementId);
    if (element?.benefitsList) {
      setSelectedElement(elementId);
      setSelectedIds([elementId]);
      return;
    }
    if (element && (element.type === "text" || element.type === "heading" || element.type === "button")) {
      const editableElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
      setContextMenu({ open: false, x: 0, y: 0 });
      suppressHistoryRef.current = true;
      const shouldSelectPlaceholder = editableElement.content === PLACEHOLDER_TEXT;
      if (editableElement.content === PLACEHOLDER_TEXT) {
        setTempTextContent(editableElement.content);
      } else {
        setTempTextContent(editableElement.content);
      }
      editingTextElementRef.current = elementId;
      setEditingTextElement(elementId);
      setTextEditingActive(true);
      suppressHistoryRef.current = false;
      beginTextInteraction();
      setTimeout(() => {
        if (element.type === "button") {
          if (textEditRef.current) {
            textEditRef.current.focus();
            textEditRef.current.select();
            textEditRef.current.setSelectionRange(textEditRef.current.value.length, textEditRef.current.value.length);
          }
          return;
        }
        const container = getTextContainer(elementId);
        if (container) {
          container.focus({ preventScroll: true });
          const coords = lastClickCoordinatesRef.current;
          if (coords && coords.elementId === elementId && Date.now() - coords.timestamp < 1e3) {
            restoreSelectionFromPoint(container, coords.x, coords.y);
          } else {
            const range = document.createRange();
            range.selectNodeContents(container);
            if (!shouldSelectPlaceholder) {
              range.collapse(false);
            }
            const sel = window.getSelection();
            if (sel) {
              sel.removeAllRanges();
              sel.addRange(range);
            }
          }
        }
      }, 5);
    }
  };
  const finishEditingText = () => {
    if (!editingTextElement) return;
    if (!textEditRef.current) {
      const container = getTextContainer(editingTextElement);
      if (container && container.isContentEditable) {
        container.blur();
        exitTextEditingMode();
        return;
      }
    }
    const el = editorElements.find((el2) => el2.id === editingTextElement);
    let htmlContent = void 0;
    const livePlainFromTextarea = textEditRef.current ? textEditRef.current.value : void 0;
    let plainContent = typeof livePlainFromTextarea === "string" ? livePlainFromTextarea : tempTextContent;
    const normalizePlainForCompare = (value) => (value || "").replace(/\u00a0/g, " ").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/^\n+/, "").replace(/\n{3,}/g, "\n\n").trimEnd();
    const plainCompare = normalizePlainForCompare(plainContent || "");
    if (editingElementHtmlRef.current && editingElementHtmlRef.current.elementId === editingTextElement) {
      const refPlain = editingElementHtmlRef.current.plain;
      const refNorm = normalizePlainForCompare(refPlain || "");
      if (plainCompare === refNorm) {
        htmlContent = editingElementHtmlRef.current.html;
      }
    }
    const isIntentionalClear = (plainContent || "").trim().length === 0;
    if (isIntentionalClear) {
      plainContent = "";
      htmlContent = "";
    } else {
      if (!htmlContent && el?.contentHtml) {
        const htmlPlain = htmlToPlainWithParagraphBreaks(el.contentHtml);
        const htmlNorm = normalizePlainForCompare(htmlPlain);
        if (plainCompare === htmlNorm) {
          htmlContent = el.contentHtml;
        }
      }
      if (!htmlContent) {
        htmlContent = toSimpleHtml(plainContent, el ? getElementForView(el, activeEditorView).contentHtml : void 0);
      }
    }
    if (el && (el.type === "text" || el.type === "heading" || el.type === "button")) {
      const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
      const textChanged = viewElement.content !== plainContent || htmlContent && viewElement.contentHtml !== htmlContent;
      if (htmlContent !== void 0) {
        const sanitized = sanitizeMinimalHtml(htmlContent || "", getElementParagraphSpacing(viewElement));
        htmlContent = sanitized && sanitized.trim().length > 0 ? sanitized : (plainContent || "").trim().length > 0 ? toSimpleHtml(plainContent, viewElement.contentHtml) : "";
      }
      const hasListMarkup = htmlContent ? /<[uo]l|<li/i.test(htmlContent) : false;
      const newH = hasListMarkup && htmlContent ? measureHtmlHeight(htmlContent, viewElement.style) : measureAutoHeight(plainContent, viewElement.style, el.type);
      suppressHistoryRef.current = textChanged ? false : true;
      currentActionRef.current = textChanged ? { type: "update", description: "Edited text" } : null;
      updateElementInActiveView(editingTextElement, {
        content: plainContent,
        contentHtml: htmlContent,
        style: { ...viewElement.style, height: newH }
      });
    } else {
      suppressHistoryRef.current = false;
      currentActionRef.current = { type: "update", description: "Edited text" };
      updateElement(editingTextElement, {
        content: plainContent,
        contentHtml: htmlContent
      });
    }
    currentActionRef.current = null;
    suppressHistoryRef.current = false;
    interactionRef.current = { active: false, pushed: false };
    setTextEditingActive(false);
    if (textEditRef.current) {
      textEditRef.current.blur();
      if (typeof document !== "undefined" && document.activeElement === textEditRef.current) {
        ;
        document.activeElement.blur();
      }
    }
    setEditingTextElement(null);
    setTempTextContent("");
    setTimeout(() => {
      if (canvasWrapperRef.current) {
        canvasWrapperRef.current.focus({ preventScroll: true });
      }
    }, 0);
  };
  const cancelEditingText = () => {
    setTextEditingActive(false);
    if (textEditRef.current) {
      textEditRef.current.blur();
      if (typeof document !== "undefined" && document.activeElement === textEditRef.current) {
        ;
        document.activeElement.blur();
      }
    }
    const container = editingTextElement ? getTextContainer(editingTextElement) : null;
    if (container && container.isContentEditable) {
      container.blur();
    }
    exitTextEditingMode();
  };
  const handleTextEditKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      cancelEditingText();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const target = e.target;
      const start = target && typeof target.selectionStart === "number" ? target.selectionStart : tempTextContent.length;
      const end = target && typeof target.selectionEnd === "number" ? target.selectionEnd : start;
      const before = tempTextContent.slice(0, start);
      const after = tempTextContent.slice(end);
      const next = before + "\n" + after;
      setTempTextContent(next);
      setTimeout(() => {
        if (textEditRef.current) {
          const pos = start + 1;
          textEditRef.current.setSelectionRange(pos, pos);
        }
      }, 0);
      if (editingTextElement) {
        const el = editorElements.find((el2) => el2.id === editingTextElement);
        if (el) {
          const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
          const newH = measureAutoHeight(next, viewElement.style, el.type);
          updateElementInActiveView(editingTextElement, {
            content: next,
            contentHtml: toSimpleHtml(next, viewElement.contentHtml),
            style: { ...viewElement.style, height: newH }
          });
        }
      }
    }
  };
  const extractVideoData = (url) => {
    const youtubeVideoId = getYoutubeVideoId(url);
    if (youtubeVideoId) {
      return {
        platform: "youtube",
        url,
        videoId: youtubeVideoId,
        thumbnailUrl: getYoutubeThumbnailUrl(youtubeVideoId),
        title: ""
      };
    }
    const vimeoRegex = /vimeo\.com\/(\d+)/;
    const vimeoMatch = url.match(vimeoRegex);
    if (vimeoMatch) {
      return {
        platform: "vimeo",
        url,
        videoId: vimeoMatch[1],
        thumbnailUrl: `https://helfi.ai/brands/helfi-300.png`,
        title: ""
      };
    }
    const facebookRegex = /facebook\.com\/.*\/videos\/(\d+)/;
    const facebookMatch = url.match(facebookRegex);
    if (facebookMatch) {
      return {
        platform: "facebook",
        url,
        videoId: facebookMatch[1],
        title: ""
      };
    }
    return {
      platform: "custom",
      url,
      title: ""
    };
  };
  const updateVideoElement = (elementId, videoUrl, platform) => {
    const baseElement = editorElements.find((el) => el.id === elementId);
    const videoData = platform ? { platform, url: videoUrl, title: "" } : extractVideoData(videoUrl);
    if (!baseElement) {
      updateElementInActiveView(elementId, {
        content: videoUrl,
        videoData: activeEditorView === "mobile" ? { videoId: "", thumbnailUrl: "", customThumbnail: "", ...videoData } : videoData
      });
      return;
    }
    const output = getElementForView(baseElement, activeEditorView);
    const targetWidth = output.style.width;
    const targetHeight = Math.round(targetWidth * 9 / 16);
    updateElementInActiveView(elementId, {
      content: videoUrl,
      videoData: { ...preserveEditorVideoAppearance(output.videoData), ...activeEditorView === "mobile" ? { videoId: "", thumbnailUrl: "", customThumbnail: "", ...videoData } : videoData },
      style: {
        ...output.style,
        height: targetHeight
      }
    });
  };
  const getBackgroundInsertY = (section, view) => {
    const elements = getVisibleElementsForView(view);
    const band = getBackgroundBands(view).find((item) => item.id === section.id);
    if (!band) return 0;
    const occupied = elements.filter((item) => item.type !== "background" && item.style.position.y >= band.top && item.style.position.y < band.top + band.height);
    return Math.max(band.top, ...occupied.map((item) => item.style.position.y + item.style.height)) + 10;
  };
  const afterRow = (bottom2, view) => {
    let y = bottom2 + 20;
    for (const item of editorElements) {
      if (!isElementVisibleInView(item, view)) continue;
      const top2 = getElementForView(item, view).style.position.y;
      if (top2 >= bottom2 && top2 < y) y = top2;
    }
    return y;
  };
  const getNextElementPosition = (elementType, anchorElementId = selectedElement) => {
    const defaultWidth = Math.min(canvasSize.width, elementType === "divider" ? 500 : elementType === "button" ? 200 : elementType === "video" ? 510 : 470);
    if (editorElements.length === 0) {
      return {
        x: (canvasSize.width - defaultWidth) / 2,
        y: 0
      };
    }
    if (anchorElementId) {
      const selectedEl = editorElements.find((el) => el.id === anchorElementId);
      if (selectedEl) {
        if (selectedEl.type === "background") {
          return { x: (canvasSize.width - defaultWidth) / 2, y: getBackgroundInsertY(selectedEl, "desktop") };
        }
        const selectedStyle = getDesktopLayoutStyle(selectedEl);
        return {
          x: (canvasSize.width - defaultWidth) / 2,
          y: afterRow(selectedStyle.position.y + selectedStyle.height, "desktop")
        };
      }
    }
    const logo = editorElements.find((element) => element.id === "helfi-logo");
    return {
      x: (canvasSize.width - defaultWidth) / 2,
      y: logo ? afterRow(logo.style.position.y + logo.style.height, "desktop") : 0
    };
  };
  const getNextMobileElementPosition = (width, anchorElementId = selectedElement) => {
    const selectedEl = anchorElementId ? editorElements.find((el) => el.id === anchorElementId && isElementVisibleInView(el, "mobile")) : null;
    if (selectedEl) {
      if (selectedEl.type === "background") {
        return { x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width) / 2)), y: getBackgroundInsertY(selectedEl, "mobile") };
      }
      const selectedMobile = getElementForView(selectedEl, "mobile");
      const row = mobileLayoutMode === "positioned" ? groupPositionedEmailRows(editorElements.filter((item) => item.type !== "background" && isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile")), MOBILE_EMAIL_SAFE_WIDTH).find((items) => items.some((item) => item.id === selectedEl.id)) : void 0;
      const bottom3 = row ? Math.max(...row.map((item) => item.style.position.y + item.style.height)) : selectedMobile.style.position.y + selectedMobile.style.height;
      return {
        x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width) / 2)),
        y: afterRow(bottom3, "mobile")
      };
    }
    if (activeEditorView === "desktop" && !anchorElementId && mobileInitialized && !mobileFollowsDesktopRef.current) {
      const brand = editorElements.find((item) => item.id === "helfi-logo" && isElementVisibleInView(item, "mobile"));
      const logo = brand && getElementForView(brand, "mobile").style;
      return { x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width) / 2)), y: logo ? afterRow(logo.position.y + logo.height, "mobile") : 0 };
    }
    const bottom2 = editorElements.reduce((maxBottom, element) => {
      if (element.type === "background" || !isElementVisibleInView(element, "mobile")) return maxBottom;
      const mobileStyle = getElementForView(element, "mobile").style;
      return Math.max(maxBottom, mobileStyle.position.y + mobileStyle.height);
    }, 0);
    return {
      x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width) / 2)),
      y: bottom2 > 0 ? bottom2 + 20 : 0
    };
  };
  const snapToGridValue = (value) => {
    if (!snapToGrid) return value;
    return Math.round(value / gridSize) * gridSize;
  };
  const disableSnapRef = useRef3(false);
  const [angleHint, setAngleHint] = useState5(null);
  const [measureOverlays, setMeasureOverlays] = useState5([]);
  const [neighborHighlights, setNeighborHighlights] = useState5([]);
  const lastGapRef = useRef3({ vertical: null, horizontal: null });
  const MAX_NEIGHBORS_FOR_SNAP2 = 40;
  const [zoom, setZoom] = useState5(100);
  const [autoFitCanvas, setAutoFitCanvas] = useState5(true);
  const canvasScale = zoom / 100;
  const clientToCanvasPoint = (clientX, clientY) => {
    const rect = canvasWrapperRef.current?.getBoundingClientRect();
    if (!rect || canvasScale === 0) {
      return { x: clientX, y: clientY };
    }
    return {
      x: (clientX - rect.left) / canvasScale,
      y: (clientY - rect.top) / canvasScale
    };
  };
  const [fadeTick, setFadeTick] = useState5(0);
  const resizeLockRef = useRef3({
    x: null,
    y: null
  });
  useEffect4(() => {
    if (measureOverlays.length === 0) return;
    const t = setTimeout(() => setFadeTick((v) => v + 1), 800);
    return () => clearTimeout(t);
  }, [measureOverlays]);
  const spatialRef = useRef3(new SpatialIndex(GRID_CELL_SIZE));
  useEffect4(() => {
    try {
      spatialRef.current.build(editorElements);
    } catch {
    }
  }, [editorElements]);
  useEffect4(() => {
    if (typeof document === "undefined") return;
    requestAnimationFrame(() => {
      editorElements.forEach((el) => {
        if (el.type === "text" || el.type === "heading") {
          const container = document.querySelector(`[data-element-text="${el.id}"]`);
          if (container && container.innerHTML.trim().length > 0) {
            initiallyRenderedRef.current.add(el.id);
          }
        }
      });
      const currentIds = new Set(editorElements.map((el) => el.id));
      initiallyRenderedRef.current.forEach((id) => {
        if (!currentIds.has(id)) {
          initiallyRenderedRef.current.delete(id);
        }
      });
    });
  }, [editorElements]);
  useEffect4(() => {
    const handler = (event) => {
      if (event.target instanceof Element && event.target.closest("[data-editor-color-picker]")) return;
      if (toolbarInteractionRef.current) {
        toolbarInteractionRef.current = false;
        return;
      }
      const wrapper = canvasWrapperRef.current;
      const properties = propertiesPanelRef.current;
      if (!wrapper) return;
      const target = event.target;
      const textMenu = document.getElementById("editor-text-context-menu");
      if (textMenu && target instanceof Node && textMenu.contains(target)) return;
      const elementMenu = document.getElementById("editor-context-menu");
      if (elementMenu && target instanceof Node && elementMenu.contains(target)) return;
      if (properties && target instanceof Node && properties.contains(target)) return;
      if (!wrapper.contains(target)) {
        if (editingTextElement) finishEditingText();
        const ae = document.activeElement;
        if (ae && ae.isContentEditable) ae.blur();
      }
    };
    document.addEventListener("mousedown", handler, true);
    return () => document.removeEventListener("mousedown", handler, true);
  }, [editingTextElement]);
  const historyRef = useRef3([]);
  const futureRef = useRef3([]);
  const interactionRef = useRef3({
    active: false,
    pushed: false
  });
  const clipboardRef = useRef3(null);
  const sectionBackgroundClipboardRef = useRef3(null);
  const [hasSectionBackgroundClipboard, setHasSectionBackgroundClipboard] = useState5(false);
  const sizeStyleClipboardRef = useRef3(null);
  const [hasSizeStyleClipboard, setHasSizeStyleClipboard] = useState5(false);
  const [contextMenu, setContextMenu] = useState5({ open: false, x: 0, y: 0 });
  const [textContextMenu, setTextContextMenu] = useState5({ open: false, x: 0, y: 0 });
  const textContextTargetRef = useRef3(null);
  const textContextSelectionRef = useRef3(null);
  const pasteIntentRef = useRef3(null);
  const historyEntriesRef = useRef3([]);
  const [historyOpen, setHistoryOpen] = useState5(false);
  const [historyVersion, setHistoryVersion] = useState5(0);
  const [canUndo, setCanUndo] = useState5(false);
  const [canRedo, setCanRedo] = useState5(false);
  const currentActionRef = useRef3(null);
  const suppressHistoryRef = useRef3(false);
  useEffect4(() => {
    const hasUndo = historyRef.current.length > 0;
    const hasRedo = futureRef.current.length > 0;
    setCanUndo(hasUndo);
    setCanRedo(hasRedo);
  }, [editorElements, canvasBackgroundColor, canvasBackgroundImageUrl, historyVersion]);
  const closeContextMenu = () => setContextMenu({ open: false, x: 0, y: 0 });
  const closeTextContextMenu = () => {
    setTextContextMenu({ open: false, x: 0, y: 0 });
    textContextTargetRef.current = null;
    textContextSelectionRef.current = null;
  };
  const htmlToPlainWithParagraphBreaks = (html) => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(inlineLogoHtmlToTokens(html, EMAIL_INLINE_BRAND2, document), "text/html");
      const out = [];
      const appendText = (t) => {
        if (!t) return;
        const normalized = t.replace(/\u00a0/g, " ").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
        if (!normalized.trim()) {
          const previous = out.at(-1);
          if (previous && !/\s$/.test(previous)) out.push(" ");
          return;
        }
        out.push(normalized);
      };
      const walk = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          appendText(node.nodeValue || "");
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const el = node;
        const tag = el.tagName.toUpperCase();
        if (tag === "BR") {
          out.push("\n");
          return;
        }
        const isGapLine = el.classList.contains("email-text-gap");
        const isBlock = tag === "P" || tag === "DIV";
        const isListItem = tag === "LI";
        if (isBlock) {
          el.childNodes.forEach(walk);
          out.push("\n\n");
          return;
        }
        if (isListItem) {
          el.childNodes.forEach(walk);
          out.push("\n");
          return;
        }
        el.childNodes.forEach(walk);
        if (isGapLine) out.push("\n");
      };
      doc.body.childNodes.forEach(walk);
      const joined = out.join("");
      return joined.replace(/[ \t]+\n/g, "\n").replace(/^\n+/, "").replace(/\n{3,}/g, "\n\n").trimEnd();
    } catch {
      return "";
    }
  };
  const readClipboardHtml = async () => {
    try {
      const anyNav = navigator;
      if (anyNav?.clipboard?.read) {
        const items = await anyNav.clipboard.read();
        for (const item of items) {
          if (item.types && item.types.includes("text/html")) {
            const blob = await item.getType("text/html");
            return await blob.text();
          }
        }
      }
    } catch {
    }
    return "";
  };
  const insertTextIntoTextarea = (ta, insertText) => {
    const current = typeof tempTextContent === "string" ? tempTextContent : ta.value || "";
    const sel = textContextSelectionRef.current;
    const start = sel?.start ?? (typeof ta.selectionStart === "number" ? ta.selectionStart : current.length);
    const end = sel?.end ?? (typeof ta.selectionEnd === "number" ? ta.selectionEnd : start);
    const before = current.slice(0, start);
    const after = current.slice(end);
    const next = before + insertText + after;
    setTempTextContent(next);
    if (editingTextElement) {
      const el = editorElements.find((el2) => el2.id === editingTextElement);
      if (el && (el.type === "text" || el.type === "heading" || el.type === "button")) {
        const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
        const newH = measureAutoHeight(next, viewElement.style, el.type);
        updateElementInActiveView(editingTextElement, {
          content: next,
          contentHtml: toSimpleHtml(next, viewElement.contentHtml),
          style: { ...viewElement.style, height: newH }
        });
      }
    }
    const nextPos = start + insertText.length;
    setTimeout(() => {
      try {
        ta.focus();
        ta.setSelectionRange(nextPos, nextPos);
      } catch {
      }
    }, 0);
  };
  const generateId = () => `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const getElementSelectionIds = (elementId, source = editorElementsRef.current) => {
    const element = source.find((el) => el.id === elementId);
    if (!element?.groupId) return [elementId];
    return source.filter((el) => el.groupId === element.groupId).map((el) => el.id);
  };
  const expandSelectionWithGroups = (ids, source = editorElementsRef.current) => {
    const expanded = ids.flatMap((id) => getElementSelectionIds(id, source));
    return Array.from(new Set(expanded));
  };
  const selectElementOrGroup = (elementId) => {
    if (editingTextElement && editingTextElement !== elementId) finishEditingText();
    setSelectedElement(elementId);
    setSelectedIds(getElementSelectionIds(elementId));
  };
  const toggleElementOrGroup = (elementId) => {
    const ids = getElementSelectionIds(elementId);
    setSelectedElement(elementId);
    setSelectedIds((prev) => {
      const allSelected = ids.every((id) => prev.includes(id));
      if (allSelected) return prev.filter((id) => !ids.includes(id));
      return Array.from(/* @__PURE__ */ new Set([...prev, ...ids]));
    });
  };
  const getElementIdsInSelectionBox = (x, y, right, bottom2) => editorElementsRef.current.filter((el) => isElementVisibleInView(el, activeEditorViewRef.current)).filter((el) => {
    const viewStyle = activeEditorView === "mobile" ? getElementForView(el, "mobile").style : el.style;
    const elLeft = viewStyle.position.x;
    const elTop = viewStyle.position.y;
    const elRight = elLeft + viewStyle.width;
    const elBottom = elTop + viewStyle.height;
    const overlapWidth = Math.max(0, Math.min(elRight, right) - Math.max(elLeft, x));
    const overlapHeight = Math.max(0, Math.min(elBottom, bottom2) - Math.max(elTop, y));
    const overlapArea = overlapWidth * overlapHeight;
    if (overlapArea <= 0) return false;
    const centerX = elLeft + viewStyle.width / 2;
    const centerY = elTop + viewStyle.height / 2;
    const centerInside = centerX >= x && centerX <= right && centerY >= y && centerY <= bottom2;
    if (centerInside) return true;
    const elementArea = Math.max(1, viewStyle.width * viewStyle.height);
    const coverage = overlapArea / elementArea;
    const isWideText = (el.type === "text" || el.type === "heading") && viewStyle.width > overlapWidth * 1.75;
    return coverage >= (isWideText ? 0.55 : 0.25);
  }).map((el) => el.id);
  const beginSelectionBox = (start, additive, initialMoveEvent) => {
    selectionDragRef.current = {
      active: true,
      dragged: false,
      additive,
      baseIds: additive ? selectedIds : []
    };
    setSelectionBox({
      active: true,
      x: start.x,
      y: start.y,
      width: 0,
      height: 0
    });
    const updateSelection = (moveEvent) => {
      const current = clientToCanvasPoint(moveEvent.clientX, moveEvent.clientY);
      const x = Math.max(0, Math.min(start.x, current.x));
      const y = Math.max(0, Math.min(start.y, current.y));
      const maxSelectionWidth = activeEditorView === "mobile" ? MOBILE_EMAIL_SAFE_WIDTH : canvasSize.width;
      const maxSelectionHeight = activeEditorView === "mobile" ? mobileCanvasHeight : canvasSize.height;
      const right = Math.min(maxSelectionWidth, Math.max(start.x, current.x));
      const bottom2 = Math.min(maxSelectionHeight, Math.max(start.y, current.y));
      const width = Math.max(0, right - x);
      const height = Math.max(0, bottom2 - y);
      const dragged = width > 4 || height > 4;
      selectionDragRef.current.dragged = selectionDragRef.current.dragged || dragged;
      setSelectionBox({ active: true, x, y, width, height });
      if (!dragged) return;
      const selectedByBox = getElementIdsInSelectionBox(x, y, right, bottom2);
      const nextIds = expandSelectionWithGroups(selectionDragRef.current.additive ? [...selectionDragRef.current.baseIds, ...selectedByBox] : selectedByBox);
      setSelectedIds(nextIds);
      setSelectedElement(nextIds[0] || null);
    };
    const stopSelection = () => {
      document.removeEventListener("mousemove", updateSelection);
      document.removeEventListener("mouseup", stopSelection);
      setSelectionBox(null);
      setTimeout(() => {
        selectionDragRef.current = {
          active: false,
          dragged: false,
          additive: false,
          baseIds: []
        };
      }, 0);
    };
    document.addEventListener("mousemove", updateSelection);
    document.addEventListener("mouseup", stopSelection);
    if (initialMoveEvent) updateSelection(initialMoveEvent);
  };
  const startCanvasSelectionBox = (event) => {
    if (event.button !== 0 || editingTextElement || previewMode) return;
    const target = event.target;
    if (target?.closest("[data-editor-element-id]")) return;
    event.preventDefault();
    beginSelectionBox(clientToCanvasPoint(event.clientX, event.clientY), event.shiftKey || event.metaKey || event.ctrlKey);
  };
  const sanitizeForCopy = (elements) => JSON.parse(JSON.stringify(elements));
  const copySelected = async () => {
    const selected = editorElements.filter((el) => selectedIds.includes(el.id));
    if (selected.length === 0) return;
    const payload = sanitizeForCopy(selected);
    clipboardRef.current = payload;
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload));
    } catch {
    }
  };
  const cloneCopiedElements = (payload, view = activeEditorView) => {
    const source = JSON.parse(JSON.stringify(payload));
    const types = ["text", "heading", "image", "video", "button", "divider", "background", "graphic"];
    if (!source.length || !source.every((item) => item && types.includes(item.type) && typeof item.content === "string" && item.style && [item.style.width, item.style.height, item.style.position?.x, item.style.position?.y].every(Number.isFinite))) return [];
    const ids = source.map(() => generateId());
    const idMap = new Map(source.flatMap((item, index) => item.id ? [[item.id, ids[index]]] : []));
    const groups = /* @__PURE__ */ new Map();
    const group = (key) => {
      if (!key) return void 0;
      if (!groups.has(key)) groups.set(key, `group_${generateId()}`);
      return groups.get(key);
    };
    const section = (value, ownId) => {
      if (!value) return value;
      const result = { ...value };
      if (value.endId) result.endId = idMap.get(value.endId) || ownId;
      for (const [idKey, edgeKey] of [["stickAboveId", "stickAboveEdge"], ["stickBelowId", "stickBelowEdge"]]) {
        const mapped = value[idKey] ? idMap.get(value[idKey]) : void 0;
        if (mapped) result[idKey] = mapped;
        else {
          delete result[idKey];
          delete result[edgeKey];
        }
      }
      return result;
    };
    return source.map((src, index) => {
      const id = ids[index];
      const x = Math.max(0, src.style.position.x + 10), y = Math.max(0, src.style.position.y + 10);
      const mobileSource = getElementForView(src, "mobile"), mobileStyle = mobileSource.style;
      const mobileX = Math.max(0, Math.min(MOBILE_EMAIL_SAFE_WIDTH - mobileStyle.width, mobileStyle.position.x + 10));
      const mobileY = Math.max(0, Math.min(mobileCanvasHeight - mobileStyle.height, mobileStyle.position.y + 10));
      const mobile = src.mobile ? { ...src.mobile, groupId: group(src.mobile.groupId), sectionBackground: section(src.mobile.sectionBackground, id) } : void 0;
      return {
        ...src,
        id,
        groupId: group(src.groupId),
        sectionBackground: section(src.sectionBackground, id) || void 0,
        mobile: view === "mobile" ? { ...mobile, style: { ...mobile?.style, ...mobileStyle, position: { ...mobile?.style?.position, x: mobileX, y: mobileY } } } : mobile,
        style: { ...src.style, position: { x, y } }
      };
    });
  };
  const applyClipboardElementsRef = useRef3(() => {
  });
  const applyClipboardElements = (payload, view) => {
    if (!editorMountedRef.current) return;
    const clones = cloneCopiedElements(payload, view);
    if (!clones.length) return;
    pushHistory("insert", `Pasted ${clones.length} element(s)`, view);
    setEditorElements((prev) => [...prev, ...clones]);
    setSelectedIds(clones.map((item) => item.id));
    setSelectedElement(clones[0].id);
  };
  useLayoutEffect(() => {
    applyClipboardElementsRef.current = applyClipboardElements;
  });
  const pasteFromClipboard = async () => {
    const view = activeEditorView;
    let payload = clipboardRef.current;
    try {
      const txt = await navigator.clipboard.readText();
      if (txt && txt.startsWith("[")) payload = JSON.parse(txt);
    } catch {
    }
    if (Array.isArray(payload)) applyClipboardElementsRef.current(payload, view);
  };
  const duplicateSelected = async () => {
    const selected = editorElements.filter((el) => selectedIds.includes(el.id));
    if (selected.length === 0) return;
    const payload = sanitizeForCopy(selected);
    clipboardRef.current = payload;
    const clones = cloneCopiedElements(payload);
    if (!clones.length) return;
    pushHistory("insert", `Duplicated ${clones.length} element(s)`);
    setEditorElements((prev) => [...prev, ...clones]);
    setSelectedIds(clones.map((c) => c.id));
    setSelectedElement(clones[0]?.id || null);
  };
  const copySizeStyleFromSelected = () => {
    const targetId = selectedElement || selectedIds[0];
    const element = targetId ? editorElements.find((el) => el.id === targetId) : null;
    if (!element) return;
    const sourceElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    const { position, ...styleWithoutPosition } = sourceElement.style;
    sizeStyleClipboardRef.current = {
      sourceType: sourceElement.type,
      dividerDecoration: sourceElement.type === "divider" ? { ...sourceElement.dividerDecoration || { kind: "none" } } : void 0,
      view: activeEditorView,
      style: JSON.parse(JSON.stringify(styleWithoutPosition)),
      fullWidth: sourceElement.fullWidth,
      imageCrop: sourceElement.imageCrop ? { ...sourceElement.imageCrop } : void 0,
      videoAspectRatioLinked: sourceElement.videoData?.aspectRatioLinked
    };
    setHasSizeStyleClipboard(true);
    notifyEditor("Size and style copied.");
  };
  const copySectionBackgroundFromSelected = () => {
    const id = selectedElement || selectedIds[0];
    const element = editorElements.find((item) => item.id === id), section = element ? getElementForView(element, activeEditorView).sectionBackground : void 0;
    if (!element || !section) return;
    const desktopRows = getDesktopLayerRows(editorElements, true).map((row) => row.ids.map((id2) => editorElements.find((item) => item.id === id2)));
    const mobileRows = getMobileSortedElements().map((item) => [getElementForView(item, "mobile")]);
    sectionBackgroundClipboardRef.current = {
      background: {
        color: section.color,
        ...section.topLine ? { topLine: { ...section.topLine } } : {},
        ...section.bottomLine ? { bottomLine: { ...section.bottomLine } } : {}
      },
      desktop: { above: getSectionSpace(desktopRows, id, "above", canvasSize.height), below: getSectionSpace(desktopRows, id, "below", canvasSize.height) },
      mobile: { above: getSectionSpace(mobileRows, id, "above", mobileCanvasHeight), below: getSectionSpace(mobileRows, id, "below", mobileCanvasHeight) }
    };
    setHasSectionBackgroundClipboard(true);
    notifyEditor("Section background and settings copied.");
  };
  const pasteSectionBackgroundToSelected = () => {
    const copied = sectionBackgroundClipboardRef.current, id = selectedElement || selectedIds[0];
    if (!copied || !editorElements.some((item) => item.id === id)) return;
    pushHistory("format", "Pasted section background");
    const mobile = activeEditorView === "mobile";
    const next = editorElements.map((item) => {
      if (item.id !== id) return item;
      const output = getElementForView(item, activeEditorView);
      const spacing = mobile ? copied.mobile : copied.desktop;
      const sectionBackground = {
        ...copied.background,
        ...copied.background.topLine ? { topLine: { ...copied.background.topLine } } : {},
        ...copied.background.bottomLine ? { bottomLine: { ...copied.background.bottomLine } } : {},
        endId: output.sectionBackground ? output.sectionBackground.endId : item.id,
        spaceAbove: spacing.above,
        spaceBelow: spacing.below
      };
      const layoutSpacing = { ...output.layoutSpacing, sectionInsideAbove: spacing.above, sectionInsideBelow: spacing.below };
      return mobile ? { ...item, mobile: { ...item.mobile, sectionBackground, layoutSpacing } } : { ...item, sectionBackground, layoutSpacing };
    });
    setEditorElements(next);
    const rows = mobile ? getMobileSortedElements(next).map((item) => [getElementForView(item, "mobile")]) : getDesktopLayerRows(next, true).map((row) => row.ids.map((id2) => next.find((item) => item.id === id2)));
    const bottom2 = Math.max(0, ...getSectionBackgroundBands(rows, mobile ? mobileCanvasHeight : canvasSize.height).map((band) => band.top + band.height));
    if (mobile) setMobileCanvasHeight((previous) => Math.max(previous, Math.ceil(bottom2)));
    else setCanvasSize((previous) => ({ ...previous, height: Math.max(previous.height, Math.ceil(bottom2)) }));
    notifyEditor("Section background applied. The section keeps its own end point.");
  };
  const pasteSizeStyleToSelected = () => {
    const copied = sizeStyleClipboardRef.current;
    if (!copied || selectedIds.length === 0) return;
    pushHistory("format", `Pasted size/style to ${selectedIds.length} element(s)`);
    setEditorElements(
      (prev) => prev.map((el) => {
        if (!selectedIds.includes(el.id)) return el;
        if (activeEditorView === "mobile") {
          const currentMobileElement = getElementForView(el, "mobile");
          const currentMobilePosition = currentMobileElement.style.position;
          const nextMobileVideoData = el.type === "video" ? {
            ...el.mobile?.videoData || {},
            aspectRatioLinked: copied.videoAspectRatioLinked ?? el.mobile?.videoData?.aspectRatioLinked ?? el.videoData?.aspectRatioLinked
          } : el.mobile?.videoData;
          return {
            ...el,
            mobile: {
              ...el.mobile || {},
              fullWidth: copied.fullWidth ?? currentMobileElement.fullWidth,
              dividerDecoration: el.type === "divider" && copied.sourceType === "divider" ? { ...copied.dividerDecoration } : el.mobile?.dividerDecoration,
              imageCrop: el.type === "image" && copied.imageCrop ? { ...copied.imageCrop } : el.mobile?.imageCrop,
              videoData: nextMobileVideoData,
              style: {
                ...el.mobile?.style || {},
                ...JSON.parse(JSON.stringify(copied.style)),
                position: {
                  ...el.mobile?.style?.position || {},
                  x: currentMobilePosition.x,
                  y: currentMobilePosition.y
                }
              }
            }
          };
        }
        const nextVideoData = el.videoData ? {
          ...el.videoData,
          aspectRatioLinked: copied.videoAspectRatioLinked ?? el.videoData.aspectRatioLinked
        } : el.videoData;
        return {
          ...el,
          fullWidth: copied.fullWidth ?? el.fullWidth,
          dividerDecoration: el.type === "divider" && copied.sourceType === "divider" ? { ...copied.dividerDecoration } : el.dividerDecoration,
          imageCrop: el.type === "image" && copied.imageCrop ? { ...copied.imageCrop } : el.imageCrop,
          videoData: nextVideoData,
          style: {
            ...el.style,
            ...JSON.parse(JSON.stringify(copied.style)),
            position: el.style.position
          }
        };
      })
    );
    notifyEditor("Size and style applied.");
  };
  const deleteSelected = (targetIds = selectedIds) => {
    if (targetIds.length === 0) return;
    pushHistory("delete", `Deleted ${targetIds.length} element(s)`);
    setEditorElements(
      (prev) => prev.map((el) => {
        if (!targetIds.includes(el.id)) return el;
        if (!hasVisibilityInOtherView(el, activeEditorView)) return null;
        return {
          ...el,
          ...activeEditorView === "mobile" ? { deletedInMobile: true } : {},
          visibility: {
            ...el.visibility || {},
            [activeEditorView]: false
          },
          hiddenByUser: {
            ...el.hiddenByUser || {},
            [activeEditorView]: true
          }
        };
      }).filter((el) => Boolean(el))
    );
    setSelectedIds([]);
  };
  const groupSelected = () => {
    if (selectedIds.length < 2) return;
    const groupId = `group_${generateId()}`;
    pushHistory("format", `Grouped ${selectedIds.length} element(s)`);
    setEditorElements((prev) => prev.map((el) => selectedIds.includes(el.id) ? { ...el, groupId } : el));
  };
  const ungroupSelected = () => {
    const groupedIds = selectedIds.filter((id) => editorElements.some((el) => el.id === id && el.groupId));
    if (groupedIds.length === 0) return;
    pushHistory("format", `Ungrouped ${groupedIds.length} element(s)`);
    setEditorElements((prev) => prev.map((el) => selectedIds.includes(el.id) ? { ...el, groupId: void 0 } : el));
  };
  useEffect4(() => {
    const handleKeyDown = (event) => {
      if (event.target instanceof Element && event.target.closest("[data-editor-color-picker]")) return;
      if (event.key !== "Backspace" && event.key !== "Delete") return;
      const target = event.target;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (editingTextElement) return;
      if (selectedIds.length === 0) return;
      event.preventDefault();
      deleteSelected();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [deleteSelected, editingTextElement, selectedIds]);
  const mobilePageHistoryRef = useRef3(/* @__PURE__ */ new WeakMap());
  const rememberMobilePage = (snapshot) => mobilePageHistoryRef.current.set(snapshot, {
    autoFit: autoFitHeight,
    mobileAutoFit: mobileAutoFitHeight,
    followsDesktop: mobileFollowsDesktopRef.current,
    desktopHeight: canvasSize.height,
    desktopColor: canvasBackgroundColor,
    desktopImage: canvasBackgroundImageUrl,
    initialized: mobileInitialized,
    mode: mobileLayoutMode,
    height: mobileCanvasHeight,
    color: mobileBackgroundColor,
    image: mobileBackgroundImageUrl
  });
  const restoreMobilePage = (snapshot) => {
    const saved = mobilePageHistoryRef.current.get(snapshot);
    if (!saved) return;
    setAutoFitHeight(saved.autoFit);
    setMobileAutoFitHeight(saved.mobileAutoFit);
    mobileFollowsDesktopRef.current = saved.followsDesktop;
    setMobileFollowsDesktop(saved.followsDesktop);
    followingDesktopSnapshotRef.current = desktopFollowSnapshot(snapshot, canvasSize.width, saved.desktopColor, saved.desktopImage);
    followingMobileSnapshotRef.current = mobileFollowSnapshot(snapshot, saved.height, saved.color, saved.image);
    setCanvasSize((previous) => ({ ...previous, height: saved.desktopHeight }));
    setCanvasBackgroundColor(saved.desktopColor);
    setCanvasBackgroundImageUrl(saved.desktopImage);
    setMobileInitialized(saved.initialized);
    setMobileLayoutMode(saved.mode);
    setMobileCanvasHeight(saved.height);
    setMobileBackgroundColor(saved.color);
    setMobileBackgroundImageUrl(saved.image);
  };
  const recordHistory = (type, description, editingView = activeEditorView) => {
    if (suppressHistoryRef.current) return;
    const snapshot = JSON.parse(JSON.stringify(editorElements));
    rememberMobilePage(snapshot);
    if (editingView === "mobile") setMobileInitialized(true);
    if (editingView === "mobile" && mobileFollowsDesktopRef.current) {
      mobileFollowsDesktopRef.current = false;
      setMobileFollowsDesktop(false);
    }
    historyRef.current.push(snapshot);
    if (historyRef.current.length > 100) historyRef.current.shift();
    futureRef.current = [];
    setCanUndo(true);
    setCanRedo(false);
    const entry = {
      id: generateId(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      type: type || "update",
      description: description || "Update",
      snapshot
    };
    historyEntriesRef.current.unshift(entry);
    if (historyEntriesRef.current.length > 200) historyEntriesRef.current.pop();
    setHistoryVersion((v) => v + 1);
  };
  const recordHistoryRef = useRef3(recordHistory);
  useLayoutEffect(() => {
    recordHistoryRef.current = recordHistory;
  });
  const pushHistory = (type, description, editingView = activeEditorView) => recordHistoryRef.current(type, description, editingView);
  const undo = () => {
    if (historyRef.current.length === 0) return;
    const prev = historyRef.current.pop();
    if (!prev) return;
    const current = JSON.parse(JSON.stringify(editorElements));
    rememberMobilePage(current);
    futureRef.current.push(current);
    restoreMobilePage(prev);
    setEditorElements(prev);
    setSelectedElement(null);
    setSelectedIds([]);
    setTextEditingActive(false);
    setEditingTextElement(null);
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
    requestAnimationFrame(() => syncRichTextDomRef.current());
  };
  const redo = () => {
    if (futureRef.current.length === 0) return;
    const next = futureRef.current.pop();
    if (!next) return;
    const current = JSON.parse(JSON.stringify(editorElements));
    rememberMobilePage(current);
    historyRef.current.push(current);
    restoreMobilePage(next);
    setEditorElements(next);
    setSelectedElement(null);
    setSelectedIds([]);
    setTextEditingActive(false);
    setEditingTextElement(null);
    setCanUndo(historyRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
    requestAnimationFrame(() => syncRichTextDomRef.current());
  };
  const historyActionsRef = useRef3({ undo, redo });
  useLayoutEffect(() => {
    historyActionsRef.current = { undo, redo };
  });
  useEffect4(() => {
    const onKeyDown = (e) => {
      if (e.target instanceof Element && e.target.closest("[data-editor-color-picker]")) return;
      const isMod = e.metaKey || e.ctrlKey;
      const ae = document.activeElement;
      const isOverlayTextarea = !!textEditRef.current && ae === textEditRef.current;
      const isUndoKey = isMod && e.key.toLowerCase() === "z" && !e.shiftKey;
      const isRedoKey = isMod && (e.key.toLowerCase() === "z" && e.shiftKey || e.key.toLowerCase() === "y");
      if ((isUndoKey || isRedoKey) && isEditingTextFlagRef.current && editingTextElement) {
        e.preventDefault();
        finishEditingText();
        setTimeout(() => {
          if (isUndoKey) historyActionsRef.current.undo();
          else if (isRedoKey) historyActionsRef.current.redo();
        }, 10);
        return;
      }
      if ((isUndoKey || isRedoKey) && isOverlayTextarea && !isEditingTextFlagRef.current && textEditRef.current) {
        textEditRef.current.blur();
        if (typeof document !== "undefined" && document.activeElement === textEditRef.current) {
          ;
          document.activeElement.blur();
        }
      }
      const isOtherTextarea = !!ae && ae.tagName === "TEXTAREA" && !isOverlayTextarea;
      const isInput = !!ae && ae.tagName === "INPUT";
      const isCanvasEditable = !!ae && ae.isContentEditable && !!ae.closest(".editor-richtext");
      if (isOtherTextarea || isInput || isCanvasEditable) return;
      if (isUndoKey) {
        e.preventDefault();
        undo();
        return;
      }
      if (isRedoKey) {
        e.preventDefault();
        redo();
        return;
      }
      if (isMod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateSelected();
        return;
      }
      if (isMod && e.key.toLowerCase() === "c") {
        e.preventDefault();
        copySelected();
        return;
      }
      if (isMod && e.key.toLowerCase() === "v") {
        if (selectedIds.length === 1) {
          const targetId = selectedIds[0];
          const targetEl = editorElementsRef.current.find((el) => el.id === targetId);
          if (targetEl && (targetEl.type === "text" || targetEl.type === "heading" || targetEl.type === "button")) {
            return;
          }
        }
        e.preventDefault();
        pasteFromClipboard();
        return;
      }
      const nudgeKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
      if (nudgeKeys.includes(e.key) && selectedIds.length > 0) {
        e.preventDefault();
        const delta = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -delta : e.key === "ArrowRight" ? delta : 0;
        const dy = e.key === "ArrowUp" ? -delta : e.key === "ArrowDown" ? delta : 0;
        pushHistory("move", `Nudged ${selectedIds.length} element(s) by ${delta}px`);
        setEditorElements(
          (prev) => prev.map((el) => {
            if (!selectedIds.includes(el.id)) return el;
            if (activeEditorView === "mobile") {
              const mobileStyle = getElementForView(el, "mobile").style;
              const nx2 = Math.max(0, Math.min(MOBILE_EMAIL_SAFE_WIDTH - mobileStyle.width, mobileStyle.position.x + dx));
              const ny2 = Math.max(0, Math.min(mobileCanvasHeight - mobileStyle.height, mobileStyle.position.y + dy));
              return {
                ...el,
                mobile: {
                  ...el.mobile || {},
                  style: {
                    ...el.mobile?.style || {},
                    position: {
                      ...el.mobile?.style?.position || {},
                      x: nx2,
                      y: ny2
                    }
                  }
                }
              };
            }
            const nx = Math.max(0, Math.min(canvasSize.width - el.style.width, el.style.position.x + dx));
            const ny = Math.max(0, Math.min(canvasSize.height - el.style.height, el.style.position.y + dy));
            return {
              ...el,
              style: { ...el.style, position: { x: nx, y: ny } }
            };
          })
        );
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [editorElements, selectedIds, canvasSize, activeEditorView, mobileCanvasHeight]);
  useEffect4(() => {
    const onPaste = (e) => {
      if (isEditingTextFlagRef.current) return;
      const target = e.target;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      if (selectedIds.length !== 1) return;
      const targetId = selectedIds[0];
      const el = editorElementsRef.current.find((x) => x.id === targetId);
      if (!el || el.type !== "text" && el.type !== "heading" && el.type !== "button") return;
      const dt = e.clipboardData;
      if (!dt) return;
      e.preventDefault();
      const mode = pasteIntentRef.current || "rich";
      pasteIntentRef.current = null;
      const html = dt.getData("text/html") || "";
      const text = dt.getData("text/plain") || "";
      let plain = "";
      if (mode === "rich" && html) {
        plain = htmlToPlainWithParagraphBreaks(html);
      } else {
        plain = text;
      }
      plain = (plain || "").replace(/\u00a0/g, " ").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
      const nextPlain = plain.trimEnd();
      const isIntentionalClear = nextPlain.trim().length === 0;
      const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
      const nextHtml = isIntentionalClear ? "" : normalizeHtmlForSave(toSimpleHtml(nextPlain, viewElement.contentHtml), getElementParagraphSpacing(viewElement));
      const newH = isIntentionalClear ? viewElement.style.height : measureAutoHeight(nextPlain, viewElement.style, el.type);
      updateElementInActiveView(targetId, {
        content: isIntentionalClear ? "" : nextPlain,
        contentHtml: nextHtml,
        style: { ...viewElement.style, height: newH }
      });
    };
    document.addEventListener("paste", onPaste, true);
    return () => document.removeEventListener("paste", onPaste, true);
  }, [selectedIds]);
  const alignSelected = (mode) => {
    if (selectedIds.length < 2) return;
    const label = mode === "centerX" ? "center" : mode === "middle" ? "middle" : mode;
    pushHistory("format", `Aligned ${selectedIds.length} element(s) ${label}`);
    const selected = editorElements.filter((el) => selectedIds.includes(el.id)).map((el) => getElementForView(el, activeEditorView));
    const minX = Math.min(...selected.map((e) => e.style.position.x));
    const maxRight = Math.max(...selected.map((e) => e.style.position.x + e.style.width));
    const minY = Math.min(...selected.map((e) => e.style.position.y));
    const maxBottom = Math.max(...selected.map((e) => e.style.position.y + e.style.height));
    const centerX = (minX + maxRight) / 2;
    const centerY = (minY + maxBottom) / 2;
    setEditorElements(
      (prev) => prev.map((el) => {
        if (!selectedIds.includes(el.id)) return el;
        const current = getElementForView(el, activeEditorView);
        let x = current.style.position.x;
        let y = current.style.position.y;
        if (mode === "left") x = minX;
        if (mode === "right") x = maxRight - current.style.width;
        if (mode === "centerX") x = Math.round(centerX - current.style.width / 2);
        if (mode === "top") y = minY;
        if (mode === "bottom") y = maxBottom - current.style.height;
        if (mode === "middle") y = Math.round(centerY - current.style.height / 2);
        return activeEditorView === "mobile" ? { ...el, mobile: { ...el.mobile, style: { ...el.mobile?.style, ...current.style, position: { x, y } } } } : { ...el, style: { ...el.style, position: { x, y } } };
      })
    );
  };
  const centerSelectionOnCanvas = (axis) => {
    if (selectedIds.length === 0) return;
    const selected = editorElements.filter((el) => selectedIds.includes(el.id));
    if (selected.length === 0) return;
    if (activeEditorView === "mobile") {
      const selectedWithMobileStyle = selected.map((element) => ({
        element,
        style: getElementForView(element, "mobile").style
      }));
      const startPositions2 = selectedWithMobileStyle.reduce((acc, item) => {
        acc[item.element.id] = {
          x: item.style.position.x,
          y: item.style.position.y
        };
        return acc;
      }, {});
      const minX2 = Math.min(...selectedWithMobileStyle.map((item) => item.style.position.x));
      const maxRight2 = Math.max(...selectedWithMobileStyle.map((item) => item.style.position.x + item.style.width));
      const minY2 = Math.min(...selectedWithMobileStyle.map((item) => item.style.position.y));
      const maxBottom2 = Math.max(...selectedWithMobileStyle.map((item) => item.style.position.y + item.style.height));
      const groupWidth2 = maxRight2 - minX2;
      const groupHeight2 = maxBottom2 - minY2;
      const clampDelta2 = (desired, min, max) => max < min ? desired : Math.max(min, Math.min(max, desired));
      const desiredDx2 = Math.round((MOBILE_EMAIL_SAFE_WIDTH - groupWidth2) / 2 - minX2);
      const desiredDy2 = Math.round((mobileCanvasHeight - groupHeight2) / 2 - minY2);
      const dx2 = axis === "vertical" ? 0 : clampDelta2(desiredDx2, -minX2, MOBILE_EMAIL_SAFE_WIDTH - maxRight2);
      const dy2 = axis === "horizontal" ? 0 : clampDelta2(desiredDy2, -minY2, mobileCanvasHeight - maxBottom2);
      if (dx2 === 0 && dy2 === 0) return;
      pushHistory("move", `Centered mobile ${selected.length} selected element(s)`);
      setEditorElements(
        (prev) => prev.map((element) => {
          const start = startPositions2[element.id];
          if (!start) return element;
          return {
            ...element,
            mobile: {
              ...element.mobile || {},
              style: {
                ...element.mobile?.style || {},
                position: {
                  ...element.mobile?.style?.position || {},
                  x: start.x + dx2,
                  y: start.y + dy2
                }
              }
            }
          };
        })
      );
      return;
    }
    const startPositions = selected.reduce((acc, el) => {
      acc[el.id] = { x: el.style.position.x, y: el.style.position.y };
      return acc;
    }, {});
    const minX = Math.min(...selected.map((e) => e.style.position.x));
    const maxRight = Math.max(...selected.map((e) => e.style.position.x + e.style.width));
    const minY = Math.min(...selected.map((e) => e.style.position.y));
    const maxBottom = Math.max(...selected.map((e) => e.style.position.y + e.style.height));
    const groupWidth = maxRight - minX;
    const groupHeight = maxBottom - minY;
    const clampDelta = (desired, min, max) => max < min ? desired : Math.max(min, Math.min(max, desired));
    const desiredDx = Math.round((canvasSize.width - groupWidth) / 2 - minX);
    const desiredDy = Math.round((canvasSize.height - groupHeight) / 2 - minY);
    const dx = axis === "vertical" ? 0 : clampDelta(desiredDx, -minX, canvasSize.width - maxRight);
    const dy = axis === "horizontal" ? 0 : clampDelta(desiredDy, -minY, canvasSize.height - maxBottom);
    if (dx === 0 && dy === 0) return;
    pushHistory("move", `Centered ${selected.length} selected element(s)`);
    setEditorElements(
      (prev) => prev.map((el) => {
        const start = startPositions[el.id];
        if (!start) return el;
        return {
          ...el,
          style: {
            ...el.style,
            position: {
              x: start.x + dx,
              y: start.y + dy
            }
          }
        };
      })
    );
  };
  const getAlignmentGuides = (draggedElement2, newX, newY) => {
    const guides = [];
    const threshold = SNAP_TOLERANCE;
    const addGuide = (guide) => {
      const exists = guides.some((existing) => existing.type === guide.type && Math.abs(existing.position - guide.position) < 0.5 && existing.label === guide.label);
      if (!exists) guides.push(guide);
    };
    const neighborhood = spatialRef.current.queryNeighbors(
      {
        x: newX - 300,
        y: newY - 300,
        width: draggedElement2.style.width + 600,
        height: draggedElement2.style.height + 600
      },
      MAX_NEIGHBORS_FOR_SNAP2
    );
    const otherElements = neighborhood.filter((el) => el.id !== draggedElement2.id);
    const canvasCenterX = canvasSize.width / 2;
    const canvasCenterY = canvasSize.height / 2;
    const elementCenterX = newX + draggedElement2.style.width / 2;
    const elementCenterY = newY + draggedElement2.style.height / 2;
    if (Math.abs(elementCenterX - canvasCenterX) < threshold) {
      addGuide({
        type: "vertical",
        position: canvasCenterX,
        label: "Canvas Center"
      });
    }
    if (Math.abs(elementCenterY - canvasCenterY) < threshold) {
      addGuide({
        type: "horizontal",
        position: canvasCenterY,
        label: "Canvas Middle"
      });
    }
    otherElements.forEach((element) => {
      const elLeft = element.style.position.x;
      const elRight = element.style.position.x + element.style.width;
      const elTop = element.style.position.y;
      const elBottom = element.style.position.y + element.style.height;
      const elCenterX = element.style.position.x + element.style.width / 2;
      const elCenterY = element.style.position.y + element.style.height / 2;
      if (Math.abs(newX - elLeft) < threshold) {
        addGuide({ type: "vertical", position: elLeft, label: "Left Edge" });
      }
      if (Math.abs(newX + draggedElement2.style.width - elRight) < threshold) {
        addGuide({ type: "vertical", position: elRight, label: "Right Edge" });
      }
      if (Math.abs(elementCenterX - elCenterX) < threshold) {
        addGuide({ type: "vertical", position: elCenterX, label: "Centre" });
      }
      if (Math.abs(newY - elTop) < threshold) {
        addGuide({ type: "horizontal", position: elTop, label: "Top Edge" });
      }
      if (Math.abs(newY + draggedElement2.style.height - elBottom) < threshold) {
        addGuide({
          type: "horizontal",
          position: elBottom,
          label: "Bottom Edge"
        });
      }
      if (Math.abs(elementCenterY - elCenterY) < threshold) {
        addGuide({ type: "horizontal", position: elCenterY, label: "Middle" });
      }
    });
    return guides;
  };
  const getHorizontalNeighbors = (dragged) => {
    const candidates = editorElements.filter((el) => el.id !== dragged.id).filter((el) => {
      const aTop = dragged.style.position.y;
      const aBottom = dragged.style.position.y + dragged.style.height;
      const bTop = el.style.position.y;
      const bBottom = el.style.position.y + el.style.height;
      return !(aBottom < bTop || aTop > bBottom);
    }).slice(0, MAX_NEIGHBORS_FOR_SNAP2);
    const left = candidates.filter((el) => el.style.position.x + el.style.width <= dragged.style.position.x).sort((a, b) => dragged.style.position.x - (a.style.position.x + a.style.width) - (dragged.style.position.x - (b.style.position.x + b.style.width)))[0];
    const right = candidates.filter((el) => el.style.position.x >= dragged.style.position.x + dragged.style.width).sort((a, b) => a.style.position.x - (dragged.style.position.x + dragged.style.width) - (b.style.position.x - (dragged.style.position.x + dragged.style.width)))[0];
    return { left, right };
  };
  const getVerticalNeighbors = (dragged) => {
    const candidates = editorElements.filter((el) => el.id !== dragged.id).filter((el) => {
      const aLeft = dragged.style.position.x;
      const aRight = dragged.style.position.x + dragged.style.width;
      const bLeft = el.style.position.x;
      const bRight = el.style.position.x + el.style.width;
      const overlap = Math.min(aRight, bRight) - Math.max(aLeft, bLeft);
      return overlap >= -200;
    }).slice(0, MAX_NEIGHBORS_FOR_SNAP2);
    const above = candidates.filter((el) => el.style.position.y + el.style.height <= dragged.style.position.y).sort((a, b) => dragged.style.position.y - (a.style.position.y + a.style.height) - (dragged.style.position.y - (b.style.position.y + b.style.height)))[0];
    const below = candidates.filter((el) => el.style.position.y >= dragged.style.position.y + dragged.style.height).sort((a, b) => a.style.position.y - (dragged.style.position.y + dragged.style.height) - (b.style.position.y - (dragged.style.position.y + dragged.style.height)))[0];
    return { above, below };
  };
  const getHorizontalSpacingReference = (neighbor, side, draggedId) => {
    const candidates = editorElements.filter((el) => el.id !== neighbor.id && el.id !== draggedId).filter((el) => {
      const aTop = neighbor.style.position.y;
      const aBottom = neighbor.style.position.y + neighbor.style.height;
      const bTop = el.style.position.y;
      const bBottom = el.style.position.y + el.style.height;
      return !(aBottom < bTop || aTop > bBottom);
    });
    if (side === "left") {
      const reference2 = candidates.filter((el) => el.style.position.x + el.style.width <= neighbor.style.position.x).sort((a, b) => neighbor.style.position.x - (a.style.position.x + a.style.width) - (neighbor.style.position.x - (b.style.position.x + b.style.width)))[0];
      if (!reference2) return null;
      return {
        gap: Math.max(0, neighbor.style.position.x - (reference2.style.position.x + reference2.style.width)),
        rect: {
          x: reference2.style.position.x,
          y: reference2.style.position.y,
          w: reference2.style.width,
          h: reference2.style.height
        }
      };
    }
    const reference = candidates.filter((el) => el.style.position.x >= neighbor.style.position.x + neighbor.style.width).sort((a, b) => a.style.position.x - (neighbor.style.position.x + neighbor.style.width) - (b.style.position.x - (neighbor.style.position.x + neighbor.style.width)))[0];
    if (!reference) return null;
    return {
      gap: Math.max(0, reference.style.position.x - (neighbor.style.position.x + neighbor.style.width)),
      rect: {
        x: reference.style.position.x,
        y: reference.style.position.y,
        w: reference.style.width,
        h: reference.style.height
      }
    };
  };
  const getVerticalSpacingReference = (neighbor, side, draggedId) => {
    const candidates = editorElements.filter((el) => el.id !== neighbor.id && el.id !== draggedId).filter((el) => {
      const aLeft = neighbor.style.position.x;
      const aRight = neighbor.style.position.x + neighbor.style.width;
      const bLeft = el.style.position.x;
      const bRight = el.style.position.x + el.style.width;
      const overlap = Math.min(aRight, bRight) - Math.max(aLeft, bLeft);
      return overlap >= -200;
    });
    if (side === "above") {
      const reference2 = candidates.filter((el) => el.style.position.y + el.style.height <= neighbor.style.position.y).sort((a, b) => neighbor.style.position.y - (a.style.position.y + a.style.height) - (neighbor.style.position.y - (b.style.position.y + b.style.height)))[0];
      if (!reference2) return null;
      return {
        gap: Math.max(0, neighbor.style.position.y - (reference2.style.position.y + reference2.style.height)),
        rect: {
          x: reference2.style.position.x,
          y: reference2.style.position.y,
          w: reference2.style.width,
          h: reference2.style.height
        }
      };
    }
    const reference = candidates.filter((el) => el.style.position.y >= neighbor.style.position.y + neighbor.style.height).sort((a, b) => a.style.position.y - (neighbor.style.position.y + neighbor.style.height) - (b.style.position.y - (neighbor.style.position.y + neighbor.style.height)))[0];
    if (!reference) return null;
    return {
      gap: Math.max(0, reference.style.position.y - (neighbor.style.position.y + neighbor.style.height)),
      rect: {
        x: reference.style.position.x,
        y: reference.style.position.y,
        w: reference.style.width,
        h: reference.style.height
      }
    };
  };
  const getVerticalEdgeCandidates = (x, y, w, h, selfId) => {
    const neighbors = spatialRef.current.queryNeighbors({ x: x - 400, y: y - 400, width: w + 800, height: h + 800 }, MAX_NEIGHBORS_FOR_SNAP2);
    const positions = [];
    for (const el of neighbors) {
      if (el.id === selfId) continue;
      positions.push(el.style.position.x);
      positions.push(el.style.position.x + el.style.width);
      positions.push(el.style.position.x + Math.round(el.style.width / 2));
    }
    positions.push(0);
    positions.push(canvasSize.width);
    positions.push(Math.round(canvasSize.width / 2));
    return positions;
  };
  const getHorizontalEdgeCandidates = (x, y, w, h, selfId) => {
    const neighbors = spatialRef.current.queryNeighbors({ x: x - 400, y: y - 400, width: w + 800, height: h + 800 }, MAX_NEIGHBORS_FOR_SNAP2);
    const positions = [];
    for (const el of neighbors) {
      if (el.id === selfId) continue;
      positions.push(el.style.position.y);
      positions.push(el.style.position.y + el.style.height);
      positions.push(el.style.position.y + Math.round(el.style.height / 2));
    }
    positions.push(0);
    positions.push(canvasSize.height);
    positions.push(Math.round(canvasSize.height / 2));
    return positions;
  };
  const snapPosition = (draggedElement2, newX, newY) => {
    let snappedX = newX;
    let snappedY = newY;
    const guides = disableSnapRef.current ? [] : getAlignmentGuides(draggedElement2, snappedX, snappedY);
    const threshold = SNAP_TOLERANCE;
    const equalTolerance = 1;
    const measurements = [];
    const neighborRects = [];
    let eqX = false;
    let eqY = false;
    if (!disableSnapRef.current) {
      const hr1 = getHorizontalNeighbors({
        ...draggedElement2,
        style: {
          ...draggedElement2.style,
          position: { x: snappedX, y: snappedY }
        }
      });
      const left1 = hr1.left;
      const right1 = hr1.right;
      if (left1 || right1) {
        const memH = lastGapRef.current.horizontal;
        if (memH != null) {
          if (left1 && Math.abs(snappedX - (left1.style.position.x + left1.style.width) - memH) <= threshold) {
            snappedX = left1.style.position.x + left1.style.width + memH;
            eqX = true;
          }
          if (!eqX && right1 && Math.abs(right1.style.position.x - (snappedX + draggedElement2.style.width) - memH) <= threshold) {
            snappedX = right1.style.position.x - draggedElement2.style.width - memH;
            eqX = true;
          }
        }
      }
      const hr2 = getHorizontalNeighbors({
        ...draggedElement2,
        style: {
          ...draggedElement2.style,
          position: { x: snappedX, y: snappedY }
        }
      });
      const left = hr2.left;
      const right = hr2.right;
      if (left && right) {
        const targetCenterX = (left.style.position.x + left.style.width + right.style.position.x) / 2 - draggedElement2.style.width / 2;
        const nearEqualSpacing = Math.abs(snappedX - targetCenterX) <= threshold;
        if (nearEqualSpacing) {
          snappedX = targetCenterX;
          eqX = true;
        }
        const gapLeft = snappedX - (left.style.position.x + left.style.width);
        const gapRight = right.style.position.x - (snappedX + draggedElement2.style.width);
        const equalVisual = Math.abs(gapLeft - gapRight) <= Math.max(equalTolerance, threshold);
        const memH = lastGapRef.current.horizontal;
        const matchLeftMem = memH != null && Math.abs(gapLeft - memH) <= threshold;
        const matchRightMem = memH != null && Math.abs(gapRight - memH) <= threshold;
        measurements.push({
          x1: left.style.position.x + left.style.width,
          y1: snappedY - 12,
          x2: snappedX,
          y2: snappedY - 12,
          label: `${Math.round(gapLeft)}px`,
          color: nearEqualSpacing || equalVisual || matchLeftMem ? "#10b981" : "#267245"
        });
        measurements.push({
          x1: snappedX + draggedElement2.style.width,
          y1: snappedY - 12,
          x2: right.style.position.x,
          y2: snappedY - 12,
          label: `${Math.round(gapRight)}px`,
          color: nearEqualSpacing || equalVisual || matchRightMem ? "#10b981" : "#267245"
        });
        neighborRects.push(
          {
            x: left.style.position.x,
            y: left.style.position.y,
            w: left.style.width,
            h: left.style.height
          },
          {
            x: right.style.position.x,
            y: right.style.position.y,
            w: right.style.width,
            h: right.style.height
          }
        );
      } else if (left || right) {
        const memH = lastGapRef.current.horizontal;
        if (left) {
          const reference = getHorizontalSpacingReference(left, "left", draggedElement2.id);
          const targetGap = memH ?? reference?.gap ?? null;
          let gapLeft = snappedX - (left.style.position.x + left.style.width);
          const matchGap = targetGap != null && Math.abs(gapLeft - targetGap) <= threshold;
          if (matchGap) {
            snappedX = left.style.position.x + left.style.width + targetGap;
            gapLeft = targetGap;
            eqX = true;
          }
          measurements.push({
            x1: left.style.position.x + left.style.width,
            y1: snappedY - 12,
            x2: snappedX,
            y2: snappedY - 12,
            label: `${Math.round(gapLeft)}px`,
            color: matchGap ? "#10b981" : "#267245"
          });
          neighborRects.push({
            x: left.style.position.x,
            y: left.style.position.y,
            w: left.style.width,
            h: left.style.height
          });
          if (matchGap && reference?.rect) neighborRects.push(reference.rect);
        } else if (right) {
          const reference = getHorizontalSpacingReference(right, "right", draggedElement2.id);
          const targetGap = memH ?? reference?.gap ?? null;
          let gapRight = right.style.position.x - (snappedX + draggedElement2.style.width);
          const matchGap = targetGap != null && Math.abs(gapRight - targetGap) <= threshold;
          if (matchGap) {
            snappedX = right.style.position.x - draggedElement2.style.width - targetGap;
            gapRight = targetGap;
            eqX = true;
          }
          measurements.push({
            x1: snappedX + draggedElement2.style.width,
            y1: snappedY - 12,
            x2: right.style.position.x,
            y2: snappedY - 12,
            label: `${Math.round(gapRight)}px`,
            color: matchGap ? "#10b981" : "#267245"
          });
          neighborRects.push({
            x: right.style.position.x,
            y: right.style.position.y,
            w: right.style.width,
            h: right.style.height
          });
          if (matchGap && reference?.rect) neighborRects.push(reference.rect);
        }
      }
      const vr1 = getVerticalNeighbors({
        ...draggedElement2,
        style: {
          ...draggedElement2.style,
          position: { x: snappedX, y: snappedY }
        }
      });
      const above1 = vr1.above;
      const below1 = vr1.below;
      if (above1 || below1) {
        const memV = lastGapRef.current.vertical;
        if (memV != null) {
          if (above1 && Math.abs(snappedY - (above1.style.position.y + above1.style.height) - memV) <= threshold) {
            snappedY = above1.style.position.y + above1.style.height + memV;
            eqY = true;
          }
          if (!eqY && below1 && Math.abs(below1.style.position.y - (snappedY + draggedElement2.style.height) - memV) <= threshold) {
            snappedY = below1.style.position.y - draggedElement2.style.height - memV;
            eqY = true;
          }
        }
      }
      const vr2 = getVerticalNeighbors({
        ...draggedElement2,
        style: {
          ...draggedElement2.style,
          position: { x: snappedX, y: snappedY }
        }
      });
      const above = vr2.above;
      const below = vr2.below;
      if (above && below) {
        const targetCenterY = (above.style.position.y + above.style.height + below.style.position.y) / 2 - draggedElement2.style.height / 2;
        const nearEqualSpacingV = Math.abs(snappedY - targetCenterY) <= threshold;
        if (nearEqualSpacingV) {
          snappedY = targetCenterY;
          eqY = true;
        }
        const gapTop = snappedY - (above.style.position.y + above.style.height);
        const gapBottom = below.style.position.y - (snappedY + draggedElement2.style.height);
        const equalVisualV = Math.abs(gapTop - gapBottom) <= Math.max(equalTolerance, threshold);
        const memV = lastGapRef.current.vertical;
        const matchTopMem = memV != null && Math.abs(gapTop - memV) <= threshold;
        const matchBottomMem = memV != null && Math.abs(gapBottom - memV) <= threshold;
        measurements.push({
          x1: snappedX - 12,
          y1: above.style.position.y + above.style.height,
          x2: snappedX - 12,
          y2: snappedY,
          label: `${Math.round(gapTop)}px`,
          color: nearEqualSpacingV || equalVisualV || matchTopMem ? "#10b981" : "#267245"
        });
        measurements.push({
          x1: snappedX - 12,
          y1: snappedY + draggedElement2.style.height,
          x2: snappedX - 12,
          y2: below.style.position.y,
          label: `${Math.round(gapBottom)}px`,
          color: nearEqualSpacingV || equalVisualV || matchBottomMem ? "#10b981" : "#267245"
        });
        neighborRects.push(
          {
            x: above.style.position.x,
            y: above.style.position.y,
            w: above.style.width,
            h: above.style.height
          },
          {
            x: below.style.position.x,
            y: below.style.position.y,
            w: below.style.width,
            h: below.style.height
          }
        );
      } else if (above || below) {
        const memV = lastGapRef.current.vertical;
        if (above) {
          const reference = getVerticalSpacingReference(above, "above", draggedElement2.id);
          const targetGap = memV ?? reference?.gap ?? null;
          let gapTop = snappedY - (above.style.position.y + above.style.height);
          const matchGap = targetGap != null && Math.abs(gapTop - targetGap) <= threshold;
          if (matchGap) {
            snappedY = above.style.position.y + above.style.height + targetGap;
            gapTop = targetGap;
            eqY = true;
          }
          measurements.push({
            x1: snappedX - 12,
            y1: above.style.position.y + above.style.height,
            x2: snappedX - 12,
            y2: snappedY,
            label: `${Math.round(gapTop)}px`,
            color: matchGap ? "#10b981" : "#267245"
          });
          neighborRects.push({
            x: above.style.position.x,
            y: above.style.position.y,
            w: above.style.width,
            h: above.style.height
          });
          if (matchGap && reference?.rect) neighborRects.push(reference.rect);
        } else if (below) {
          const reference = getVerticalSpacingReference(below, "below", draggedElement2.id);
          const targetGap = memV ?? reference?.gap ?? null;
          let gapBottom = below.style.position.y - (snappedY + draggedElement2.style.height);
          const matchGap = targetGap != null && Math.abs(gapBottom - targetGap) <= threshold;
          if (matchGap) {
            snappedY = below.style.position.y - draggedElement2.style.height - targetGap;
            gapBottom = targetGap;
            eqY = true;
          }
          measurements.push({
            x1: snappedX - 12,
            y1: snappedY + draggedElement2.style.height,
            x2: snappedX - 12,
            y2: below.style.position.y,
            label: `${Math.round(gapBottom)}px`,
            color: matchGap ? "#10b981" : "#267245"
          });
          neighborRects.push({
            x: below.style.position.x,
            y: below.style.position.y,
            w: below.style.width,
            h: below.style.height
          });
          if (matchGap && reference?.rect) neighborRects.push(reference.rect);
        }
      }
    }
    const elementCenterX = snappedX + draggedElement2.style.width / 2;
    const elementCenterY = snappedY + draggedElement2.style.height / 2;
    const vCandidates = guides.filter((g) => g.type === "vertical");
    const hCandidates = guides.filter((g) => g.type === "horizontal");
    const distX = (pos) => Math.min(Math.abs(elementCenterX - pos), Math.abs(snappedX - pos), Math.abs(snappedX + draggedElement2.style.width - pos));
    const distY = (pos) => Math.min(Math.abs(elementCenterY - pos), Math.abs(snappedY - pos), Math.abs(snappedY + draggedElement2.style.height - pos));
    let bestV = vCandidates.sort((a, b) => distX(a.position) - distX(b.position))[0];
    if (!eqX && bestV && distX(bestV.position) < threshold) {
      const dCenter = Math.abs(elementCenterX - bestV.position);
      const dLeft = Math.abs(snappedX - bestV.position);
      const dRight = Math.abs(snappedX + draggedElement2.style.width - bestV.position);
      if (dCenter <= dLeft && dCenter <= dRight) {
        snappedX = bestV.position - draggedElement2.style.width / 2;
      } else if (dLeft <= dRight) {
        snappedX = bestV.position;
      } else {
        snappedX = bestV.position - draggedElement2.style.width;
      }
    } else if (eqX) {
      bestV = void 0;
    } else {
      bestV = void 0;
    }
    let bestH = hCandidates.sort((a, b) => distY(a.position) - distY(b.position))[0];
    if (!eqY && bestH && distY(bestH.position) < threshold) {
      const dCenter = Math.abs(elementCenterY - bestH.position);
      const dTop = Math.abs(snappedY - bestH.position);
      const dBottom = Math.abs(snappedY + draggedElement2.style.height - bestH.position);
      if (dCenter <= dTop && dCenter <= dBottom) {
        snappedY = bestH.position - draggedElement2.style.height / 2;
      } else if (dTop <= dBottom) {
        snappedY = bestH.position;
      } else {
        snappedY = bestH.position - draggedElement2.style.height;
      }
    } else if (eqY) {
      bestH = void 0;
    } else {
      bestH = void 0;
    }
    const edgeThreshold = SNAP_TOLERANCE;
    if (snappedX <= edgeThreshold) {
      snappedX = 0;
      bestV = { type: "vertical", position: 0, label: "Left Edge" };
      measurements.push({
        x1: 0,
        y1: snappedY - 12,
        x2: snappedX,
        y2: snappedY - 12,
        label: `${Math.round(snappedX)}px`,
        color: "#10b981"
      });
    } else if (snappedX + draggedElement2.style.width >= canvasSize.width - edgeThreshold) {
      snappedX = canvasSize.width - draggedElement2.style.width;
      bestV = {
        type: "vertical",
        position: canvasSize.width,
        label: "Right Edge"
      };
    }
    if (snappedY <= edgeThreshold) {
      snappedY = 0;
      bestH = { type: "horizontal", position: 0, label: "Top Edge" };
    } else if (snappedY + draggedElement2.style.height >= canvasSize.height - edgeThreshold) {
      snappedY = canvasSize.height - draggedElement2.style.height;
      bestH = {
        type: "horizontal",
        position: canvasSize.height,
        label: "Bottom Edge"
      };
    }
    snappedX = snapToGridValue(snappedX);
    snappedY = snapToGridValue(snappedY);
    snappedX = Math.max(0, Math.min(canvasSize.width - draggedElement2.style.width, snappedX));
    snappedY = Math.max(0, Math.min(canvasSize.height - draggedElement2.style.height, snappedY));
    const finalGuides = [bestV, bestH].filter(Boolean);
    return {
      x: snappedX,
      y: snappedY,
      guides: finalGuides,
      measurements,
      neighborRects
    };
  };
  const createResizeHandler = (elementId, handle) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    const startPoint = clientToCanvasPoint(e.clientX, e.clientY);
    setIsResizingElement({ elementId, handle });
    interactionRef.current = { active: true, pushed: false };
    const target = editorElementsRef.current.find((el) => el.id === elementId);
    currentActionRef.current = {
      type: "resize",
      description: `Resized ${target?.type || "element"}`
    };
    const startElement = editorElementsRef.current.find((el) => el.id === elementId);
    const baseStyle = startElement ? {
      ...startElement.style,
      position: { ...startElement.style.position }
    } : void 0;
    const baseBounds = baseStyle ? {
      left: baseStyle.position.x,
      top: baseStyle.position.y,
      right: baseStyle.position.x + baseStyle.width,
      bottom: baseStyle.position.y + baseStyle.height
    } : void 0;
    const baseCenter = baseBounds ? {
      x: (baseBounds.left + baseBounds.right) / 2,
      y: (baseBounds.top + baseBounds.bottom) / 2
    } : void 0;
    if (baseBounds) {
      const initialState = {
        width: baseBounds.right - baseBounds.left,
        height: baseBounds.bottom - baseBounds.top,
        x: baseBounds.left,
        y: baseBounds.top
      };
      resizeSmoothRef.current[elementId] = initialState;
      resizeTargetRef.current[elementId] = initialState;
    }
    resizeBypassRef.current = false;
    resizeFreeformRef.current = false;
    let animationFrameId;
    const handleMouseMove = (moveEvent) => {
      moveEvent.preventDefault();
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      animationFrameId = requestAnimationFrame(() => {
        const pointer = clientToCanvasPoint(moveEvent.clientX, moveEvent.clientY);
        const dx = pointer.x - startPoint.x;
        const dy = pointer.y - startPoint.y;
        const element = editorElementsRef.current.find((el) => el.id === elementId);
        if (!element) return;
        const newStyle = { ...element.style };
        const referenceBounds = baseBounds ?? {
          left: element.style.position.x,
          top: element.style.position.y,
          right: element.style.position.x + element.style.width,
          bottom: element.style.position.y + element.style.height
        };
        const referenceCenter = baseCenter ?? {
          x: referenceBounds.left + (referenceBounds.right - referenceBounds.left) / 2,
          y: referenceBounds.top + (referenceBounds.bottom - referenceBounds.top) / 2
        };
        const startWidth = referenceBounds.right - referenceBounds.left;
        const startHeight = referenceBounds.bottom - referenceBounds.top;
        const isVideoLinked = startElement?.type === "video" && startElement.videoData?.aspectRatioLinked !== false;
        const startAspect = isVideoLinked ? 16 / 9 : startWidth / Math.max(1, startHeight);
        let newLeft = referenceBounds.left;
        let newRight = referenceBounds.right;
        let newTop = referenceBounds.top;
        let newBottom = referenceBounds.bottom;
        const isCorner = /(nw|ne|sw|se)/.test(handle);
        const isTextOrHeading = startElement ? startElement.type === "text" || startElement.type === "heading" : false;
        const aspectEligible = startElement ? startElement.type === "image" && startElement.imageAspectRatioLinked !== false || startElement.type === "video" && startElement.videoData?.aspectRatioLinked !== false || isTextOrHeading && isCorner : false;
        const keepAspect = aspectEligible && isCorner && !moveEvent.shiftKey;
        resizeFreeformRef.current = !keepAspect;
        const resizeFromCenter = moveEvent.altKey;
        const bypassSnap = moveEvent.metaKey || moveEvent.ctrlKey;
        resizeBypassRef.current = bypassSnap;
        const resizeMinSize = getMinResizeSizeForType(startElement?.type);
        if (handle.includes("e")) newRight = referenceBounds.right + dx;
        if (handle.includes("w")) newLeft = referenceBounds.left + dx;
        if (handle.includes("s")) newBottom = referenceBounds.bottom + dy;
        if (handle.includes("n")) newTop = referenceBounds.top + dy;
        const enforceMinSize = () => {
          if (newRight - newLeft < resizeMinSize) {
            if (resizeFromCenter && !(handle.includes("w") && handle.includes("e"))) {
              const mid = (newLeft + newRight) / 2;
              newLeft = mid - resizeMinSize / 2;
              newRight = mid + resizeMinSize / 2;
            } else if (handle.includes("w") && !handle.includes("e")) {
              newLeft = newRight - resizeMinSize;
            } else if (handle.includes("e") && !handle.includes("w")) {
              newRight = newLeft + resizeMinSize;
            } else {
              const mid = (newLeft + newRight) / 2;
              newLeft = mid - resizeMinSize / 2;
              newRight = mid + resizeMinSize / 2;
            }
          }
          if (newBottom - newTop < resizeMinSize) {
            if (resizeFromCenter && !(handle.includes("n") && handle.includes("s"))) {
              const mid = (newTop + newBottom) / 2;
              newTop = mid - resizeMinSize / 2;
              newBottom = mid + resizeMinSize / 2;
            } else if (handle.includes("n") && !handle.includes("s")) {
              newTop = newBottom - resizeMinSize;
            } else if (handle.includes("s") && !handle.includes("n")) {
              newBottom = newTop + resizeMinSize;
            } else {
              const mid = (newTop + newBottom) / 2;
              newTop = mid - resizeMinSize / 2;
              newBottom = mid + resizeMinSize / 2;
            }
          }
        };
        enforceMinSize();
        if (resizeFromCenter) {
          const halfWidth = (newRight - newLeft) / 2;
          const halfHeight = (newBottom - newTop) / 2;
          newLeft = referenceCenter.x - halfWidth;
          newRight = referenceCenter.x + halfWidth;
          newTop = referenceCenter.y - halfHeight;
          newBottom = referenceCenter.y + halfHeight;
          enforceMinSize();
        }
        if (keepAspect) {
          const widthChange = Math.abs(newRight - newLeft - startWidth);
          const heightChange = Math.abs(newBottom - newTop - startHeight);
          if (widthChange > heightChange) {
            const targetHeight = (newRight - newLeft) / startAspect;
            if (resizeFromCenter) {
              const mid = (newTop + newBottom) / 2;
              newTop = mid - targetHeight / 2;
              newBottom = mid + targetHeight / 2;
            } else if (handle.includes("n") && !handle.includes("s")) {
              newTop = newBottom - targetHeight;
            } else {
              newBottom = newTop + targetHeight;
            }
          } else {
            const targetWidth = (newBottom - newTop) * startAspect;
            if (resizeFromCenter) {
              const mid = (newLeft + newRight) / 2;
              newLeft = mid - targetWidth / 2;
              newRight = mid + targetWidth / 2;
            } else if (handle.includes("w") && !handle.includes("e")) {
              newLeft = newRight - targetWidth;
            } else {
              newRight = newLeft + targetWidth;
            }
          }
          enforceMinSize();
        }
        newStyle.position = { x: newLeft, y: newTop };
        newStyle.width = newRight - newLeft;
        newStyle.height = newBottom - newTop;
        if (isTextOrHeading && isCorner && keepAspect && startElement) {
          const scale = newStyle.width / startWidth;
          const startFontSize = baseStyle?.fontSize || (startElement.type === "heading" ? startElement.headingLevel === 1 ? 28 : startElement.headingLevel === 2 ? 24 : 20 : 16);
          newStyle.fontSize = Math.max(10, startFontSize * scale);
        }
        if (startWidth < SMALL_ELEMENT_THRESHOLD) {
          const maxAllowed = Math.max(MIN_RESIZE_SIZE, startWidth + SMALL_ELEMENT_DELTA_LIMIT);
          const minAllowed = Math.max(MIN_RESIZE_SIZE, startWidth - SMALL_ELEMENT_DELTA_LIMIT);
          const desiredWidth = newStyle.width;
          const limitedWidth = Math.max(minAllowed, Math.min(maxAllowed, desiredWidth));
          if (limitedWidth !== desiredWidth) {
            if (handle.includes("w") && !handle.includes("e")) {
              newStyle.position = {
                ...newStyle.position,
                x: newStyle.position.x + (desiredWidth - limitedWidth)
              };
            } else if (resizeFromCenter) {
              newStyle.position = {
                ...newStyle.position,
                x: newStyle.position.x + (desiredWidth - limitedWidth) / 2
              };
            }
            newStyle.width = limitedWidth;
          }
        }
        if (startHeight < SMALL_ELEMENT_THRESHOLD) {
          const maxAllowed = Math.max(MIN_RESIZE_SIZE, startHeight + SMALL_ELEMENT_DELTA_LIMIT);
          const minAllowed = Math.max(MIN_RESIZE_SIZE, startHeight - SMALL_ELEMENT_DELTA_LIMIT);
          const desiredHeight = newStyle.height;
          const limitedHeight = Math.max(minAllowed, Math.min(maxAllowed, desiredHeight));
          if (limitedHeight !== desiredHeight) {
            if (handle.includes("n") && !handle.includes("s")) {
              newStyle.position = {
                ...newStyle.position,
                y: newStyle.position.y + (desiredHeight - limitedHeight)
              };
            } else if (resizeFromCenter) {
              newStyle.position = {
                ...newStyle.position,
                y: newStyle.position.y + (desiredHeight - limitedHeight) / 2
              };
            }
            newStyle.height = limitedHeight;
          }
        }
        {
          const maxRight = canvasSize.width + CANVAS_OVERSHOOT;
          const maxBottom = canvasSize.height + CANVAS_OVERSHOOT;
          const minLeft = -CANVAS_OVERSHOOT;
          const minTop = -CANVAS_OVERSHOOT;
          let nextX = newStyle.position.x;
          let nextY = newStyle.position.y;
          let nextWidth = newStyle.width;
          let nextHeight = newStyle.height;
          if (nextX < minLeft) {
            const shift = minLeft - nextX;
            nextX = minLeft;
            if (handle.includes("w") && !handle.includes("e")) {
              nextWidth = Math.max(MIN_RESIZE_SIZE, nextWidth - shift);
            }
          }
          const rightEdge = nextX + nextWidth;
          if (rightEdge > maxRight) {
            const over = rightEdge - maxRight;
            if (handle.includes("e") && !handle.includes("w")) {
              nextWidth = Math.max(MIN_RESIZE_SIZE, nextWidth - over);
            } else {
              nextX = Math.max(minLeft, nextX - over);
            }
          }
          if (nextY < minTop) {
            const shiftY = minTop - nextY;
            nextY = minTop;
            if (handle.includes("n") && !handle.includes("s")) {
              nextHeight = Math.max(MIN_RESIZE_SIZE, nextHeight - shiftY);
            }
          }
          const bottomEdge = nextY + nextHeight;
          if (bottomEdge > maxBottom) {
            const overY = bottomEdge - maxBottom;
            if (handle.includes("s") && !handle.includes("n")) {
              nextHeight = Math.max(MIN_RESIZE_SIZE, nextHeight - overY);
            } else {
              nextY = Math.max(minTop, nextY - overY);
            }
          }
          newStyle.position = { x: nextX, y: nextY };
          newStyle.width = Math.max(MIN_RESIZE_SIZE, nextWidth);
          newStyle.height = Math.max(MIN_RESIZE_SIZE, nextHeight);
        }
        let guides = [];
        if (!bypassSnap) {
          const candidatesV = getVerticalEdgeCandidates(newStyle.position.x, newStyle.position.y, newStyle.width, newStyle.height, elementId);
          const candidatesH = getHorizontalEdgeCandidates(newStyle.position.x, newStyle.position.y, newStyle.width, newStyle.height, elementId);
          const tolV = RESIZE_SNAP_TOLERANCE;
          const tolH = RESIZE_SNAP_TOLERANCE;
          const edgeTolV = RESIZE_SNAP_TOLERANCE;
          const edgeTolH = RESIZE_SNAP_TOLERANCE;
          if (handle.includes("e")) {
            const moving = newStyle.position.x + newStyle.width;
            const edgeTargets = [0, canvasSize.width, Math.round(canvasSize.width / 2)];
            const nearestEdge = edgeTargets.reduce((b, p) => Math.abs(p - moving) < Math.abs(b - moving) ? p : b, edgeTargets[0]);
            if (Math.abs(nearestEdge - moving) <= edgeTolV) {
              newStyle.width = Math.max(MIN_RESIZE_SIZE, nearestEdge - newStyle.position.x);
              guides.push({
                type: "vertical",
                position: nearestEdge,
                label: "Snap Right (Edge)"
              });
              resizeLockRef.current.x = nearestEdge;
            } else {
              const best = candidatesV.reduce((b, p) => Math.abs(p - moving) < Math.abs(b - moving) ? p : b, candidatesV[0]);
              if (Math.abs(best - moving) <= tolV) {
                newStyle.width = Math.max(MIN_RESIZE_SIZE, best - newStyle.position.x);
                guides.push({
                  type: "vertical",
                  position: best,
                  label: "Snap Right"
                });
                resizeLockRef.current.x = best;
              } else if (resizeLockRef.current.x !== null && Math.abs(newStyle.position.x + newStyle.width - resizeLockRef.current.x) <= tolV * RESIZE_SNAP_RELEASE_FACTOR) {
                newStyle.width = Math.max(MIN_RESIZE_SIZE, resizeLockRef.current.x - newStyle.position.x);
                guides.push({
                  type: "vertical",
                  position: resizeLockRef.current.x,
                  label: "Snap Right"
                });
              } else {
                resizeLockRef.current.x = null;
              }
            }
          }
          if (handle.includes("w")) {
            const rightEdge = newStyle.position.x + newStyle.width;
            const moving = newStyle.position.x;
            const edgeTargets = [0, canvasSize.width, Math.round(canvasSize.width / 2)];
            const nearestEdge = edgeTargets.reduce((b, p) => Math.abs(p - moving) < Math.abs(b - moving) ? p : b, edgeTargets[0]);
            if (Math.abs(nearestEdge - moving) <= edgeTolV) {
              newStyle.position = { ...newStyle.position, x: nearestEdge };
              newStyle.width = Math.max(MIN_RESIZE_SIZE, rightEdge - nearestEdge);
              guides.push({
                type: "vertical",
                position: nearestEdge,
                label: "Snap Left (Edge)"
              });
              resizeLockRef.current.x = nearestEdge;
            } else {
              const best = candidatesV.reduce((b, p) => Math.abs(p - moving) < Math.abs(b - moving) ? p : b, candidatesV[0]);
              if (Math.abs(best - moving) <= tolV) {
                newStyle.position = { ...newStyle.position, x: best };
                newStyle.width = Math.max(MIN_RESIZE_SIZE, rightEdge - best);
                guides.push({
                  type: "vertical",
                  position: best,
                  label: "Snap Left"
                });
                resizeLockRef.current.x = best;
              } else if (resizeLockRef.current.x !== null && Math.abs(newStyle.position.x - resizeLockRef.current.x) <= tolV * RESIZE_SNAP_RELEASE_FACTOR) {
                newStyle.position = {
                  ...newStyle.position,
                  x: resizeLockRef.current.x
                };
                newStyle.width = Math.max(MIN_RESIZE_SIZE, rightEdge - resizeLockRef.current.x);
                guides.push({
                  type: "vertical",
                  position: resizeLockRef.current.x,
                  label: "Snap Left"
                });
              } else {
                resizeLockRef.current.x = null;
              }
            }
          }
          if (handle.includes("s")) {
            const moving = newStyle.position.y + newStyle.height;
            const edgeTargets = [0, canvasSize.height, Math.round(canvasSize.height / 2)];
            const nearestEdge = edgeTargets.reduce((b, p) => Math.abs(p - moving) < Math.abs(b - moving) ? p : b, edgeTargets[0]);
            if (Math.abs(nearestEdge - moving) <= edgeTolH) {
              newStyle.height = Math.max(MIN_RESIZE_SIZE, nearestEdge - newStyle.position.y);
              guides.push({
                type: "horizontal",
                position: nearestEdge,
                label: "Snap Bottom (Edge)"
              });
              resizeLockRef.current.y = nearestEdge;
            } else {
              const best = candidatesH.reduce((b, p) => Math.abs(p - moving) < Math.abs(b - moving) ? p : b, candidatesH[0]);
              if (Math.abs(best - moving) <= tolH) {
                newStyle.height = Math.max(MIN_RESIZE_SIZE, best - newStyle.position.y);
                guides.push({
                  type: "horizontal",
                  position: best,
                  label: "Snap Bottom"
                });
                resizeLockRef.current.y = best;
              } else if (resizeLockRef.current.y !== null && Math.abs(newStyle.position.y + newStyle.height - resizeLockRef.current.y) <= tolH * RESIZE_SNAP_RELEASE_FACTOR) {
                newStyle.height = Math.max(MIN_RESIZE_SIZE, resizeLockRef.current.y - newStyle.position.y);
                guides.push({
                  type: "horizontal",
                  position: resizeLockRef.current.y,
                  label: "Snap Bottom"
                });
              } else {
                resizeLockRef.current.y = null;
              }
            }
          }
          if (handle.includes("n")) {
            const bottomEdge = newStyle.position.y + newStyle.height;
            const moving = newStyle.position.y;
            const edgeTargets = [0, canvasSize.height, Math.round(canvasSize.height / 2)];
            const nearestEdge = edgeTargets.reduce((b, p) => Math.abs(p - moving) < Math.abs(b - moving) ? p : b, edgeTargets[0]);
            if (Math.abs(nearestEdge - moving) <= edgeTolH) {
              newStyle.position = { ...newStyle.position, y: nearestEdge };
              newStyle.height = Math.max(MIN_RESIZE_SIZE, bottomEdge - nearestEdge);
              guides.push({
                type: "horizontal",
                position: nearestEdge,
                label: "Snap Top (Edge)"
              });
              resizeLockRef.current.y = nearestEdge;
            } else {
              const best = candidatesH.reduce((b, p) => Math.abs(p - moving) < Math.abs(b - moving) ? p : b, candidatesH[0]);
              if (Math.abs(best - moving) <= tolH) {
                newStyle.position = { ...newStyle.position, y: best };
                newStyle.height = Math.max(MIN_RESIZE_SIZE, bottomEdge - best);
                guides.push({
                  type: "horizontal",
                  position: best,
                  label: "Snap Top"
                });
                resizeLockRef.current.y = best;
              } else if (resizeLockRef.current.y !== null && Math.abs(newStyle.position.y - resizeLockRef.current.y) <= tolH * RESIZE_SNAP_RELEASE_FACTOR) {
                newStyle.position = {
                  ...newStyle.position,
                  y: resizeLockRef.current.y
                };
                newStyle.height = Math.max(MIN_RESIZE_SIZE, bottomEdge - resizeLockRef.current.y);
                guides.push({
                  type: "horizontal",
                  position: resizeLockRef.current.y,
                  label: "Snap Top"
                });
              } else {
                resizeLockRef.current.y = null;
              }
            }
          }
          const others = spatialRef.current.queryNeighbors(
            {
              x: newStyle.position?.x ?? element.style.position.x,
              y: newStyle.position?.y ?? element.style.position.y,
              width: newStyle.width,
              height: newStyle.height
            },
            MAX_NEIGHBORS_FOR_SNAP2
          ).filter((el) => el.id !== elementId);
          for (const other of others) {
            if (Math.abs(other.style.width - newStyle.width) <= SIZE_MATCH_TOLERANCE) {
              newStyle.width = other.style.width;
              const matchEdge = handle.includes("w") && !handle.includes("e") ? newStyle.position.x : newStyle.position.x + newStyle.width;
              guides.push({
                type: "vertical",
                position: matchEdge,
                label: "Match width"
              });
              break;
            }
          }
          for (const other of others) {
            if (Math.abs(other.style.height - newStyle.height) <= SIZE_MATCH_TOLERANCE) {
              newStyle.height = other.style.height;
              const matchEdge = handle.includes("n") && !handle.includes("s") ? newStyle.position.y : newStyle.position.y + newStyle.height;
              guides.push({
                type: "horizontal",
                position: matchEdge,
                label: "Match height"
              });
              break;
            }
          }
          const addGuide = (guide) => {
            if (!guides.some((g) => g.type === guide.type && Math.abs(g.position - guide.position) < 0.5)) {
              guides.push(guide);
            }
          };
          const edgePriorityTol = CANVAS_EDGE_PRIORITY_TOLERANCE;
          if (Math.abs(newStyle.position.x) <= edgePriorityTol) {
            newStyle.position = { ...newStyle.position, x: 0 };
            addGuide({ type: "vertical", position: 0, label: "Canvas Left" });
            resizeLockRef.current.x = 0;
          }
          const updatedRightEdge = newStyle.position.x + newStyle.width;
          if (Math.abs(canvasSize.width - updatedRightEdge) <= edgePriorityTol) {
            const snappedRight = canvasSize.width;
            newStyle.width = Math.max(MIN_RESIZE_SIZE, snappedRight - newStyle.position.x);
            addGuide({
              type: "vertical",
              position: snappedRight,
              label: "Canvas Right"
            });
            resizeLockRef.current.x = snappedRight;
          }
          if (Math.abs(newStyle.position.y) <= edgePriorityTol) {
            newStyle.position = { ...newStyle.position, y: 0 };
            addGuide({
              type: "horizontal",
              position: 0,
              label: "Canvas Top"
            });
            resizeLockRef.current.y = 0;
          }
          const updatedBottomEdge = newStyle.position.y + newStyle.height;
          if (Math.abs(canvasSize.height - updatedBottomEdge) <= edgePriorityTol) {
            const snappedBottom = canvasSize.height;
            newStyle.height = Math.max(MIN_RESIZE_SIZE, snappedBottom - newStyle.position.y);
            addGuide({
              type: "horizontal",
              position: snappedBottom,
              label: "Canvas Bottom"
            });
            resizeLockRef.current.y = snappedBottom;
          }
        } else {
          resizeLockRef.current = { x: null, y: null };
        }
        setShowAlignmentGuides(bypassSnap ? [] : guides);
        if (resizeFromCenter) {
          const minLeft = -CANVAS_OVERSHOOT;
          const maxLeft = canvasSize.width + CANVAS_OVERSHOOT - newStyle.width;
          const minTop = -CANVAS_OVERSHOOT;
          const maxTop = canvasSize.height + CANVAS_OVERSHOOT - newStyle.height;
          const centeredX = referenceCenter.x - newStyle.width / 2;
          const centeredY = referenceCenter.y - newStyle.height / 2;
          newStyle.position = {
            x: Math.min(Math.max(centeredX, minLeft), maxLeft),
            y: Math.min(Math.max(centeredY, minTop), maxTop)
          };
        }
        let targetState = {
          width: newStyle.width,
          height: newStyle.height,
          x: newStyle.position?.x ?? element.style.position.x,
          y: newStyle.position?.y ?? element.style.position.y
        };
        if (snapToGrid && !bypassSnap) {
          targetState = {
            width: Math.max(MIN_RESIZE_SIZE, snapToGridValue(targetState.width)),
            height: Math.max(MIN_RESIZE_SIZE, snapToGridValue(targetState.height)),
            x: snapToGridValue(targetState.x),
            y: snapToGridValue(targetState.y)
          };
        }
        resizeTargetRef.current[elementId] = targetState;
        setResizeHint((prev) => {
          const roundedWidth = Math.round(targetState.width);
          const roundedHeight = Math.round(targetState.height);
          if (prev && prev.elementId === elementId && prev.width === roundedWidth && prev.height === roundedHeight) {
            return prev;
          }
          return { elementId, width: roundedWidth, height: roundedHeight };
        });
        const previous = resizeSmoothRef.current[elementId] ?? targetState;
        const easing = snapToGrid && !bypassSnap ? 0.8 : 1;
        const smoothed = {
          width: previous.width + (targetState.width - previous.width) * easing,
          height: previous.height + (targetState.height - previous.height) * easing,
          x: previous.x + (targetState.x - previous.x) * easing,
          y: previous.y + (targetState.y - previous.y) * easing
        };
        resizeSmoothRef.current[elementId] = smoothed;
        let finalFontSize = newStyle.fontSize;
        if (startElement && (startElement.type === "text" || startElement.type === "heading") && isCorner && keepAspect) {
          const scale = smoothed.width / startWidth;
          const startFontSize = baseStyle?.fontSize || (startElement.type === "heading" ? startElement.headingLevel === 1 ? 28 : startElement.headingLevel === 2 ? 24 : 20 : 16);
          finalFontSize = Math.max(10, startFontSize * scale);
        }
        updateElement(elementId, {
          ...startElement?.type === "text" || startElement?.type === "heading" ? { manualHeight: true } : {},
          style: {
            ...newStyle,
            width: smoothed.width,
            height: smoothed.height,
            position: { x: smoothed.x, y: smoothed.y },
            fontSize: finalFontSize
          }
        });
      });
    };
    const handleMouseUp = () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      const targetState = resizeTargetRef.current[elementId];
      const smoothedState = resizeSmoothRef.current[elementId];
      const bypassed = resizeBypassRef.current;
      const latestElement = editorElementsRef.current.find((el) => el.id === elementId) ?? startElement;
      const visualState = smoothedState || targetState || (latestElement ? {
        width: latestElement.style.width,
        height: latestElement.style.height,
        x: latestElement.style.position.x,
        y: latestElement.style.position.y
      } : null);
      if (visualState && latestElement) {
        let finalState = { ...visualState };
        if (snapToGrid && !bypassed) {
          finalState = {
            ...finalState,
            width: snapToGridValue(finalState.width),
            height: snapToGridValue(finalState.height),
            x: snapToGridValue(finalState.x),
            y: snapToGridValue(finalState.y)
          };
        }
        finalState = {
          ...finalState,
          width: Math.min(canvasSize.width, finalState.width),
          height: Math.min(canvasSize.height, finalState.height)
        };
        let finalFontSize = latestElement.style.fontSize;
        if (startElement && baseStyle && (startElement.type === "text" || startElement.type === "heading") && /(nw|ne|sw|se)/.test(handle) && !resizeFreeformRef.current) {
          const initialFont = baseStyle.fontSize || (startElement.type === "heading" ? startElement.headingLevel === 1 ? 28 : startElement.headingLevel === 2 ? 24 : 20 : 16);
          finalFontSize = Math.max(Math.min(10, initialFont), initialFont * finalState.width / Math.max(1, baseStyle.width));
          finalState.height = Math.max(MIN_RESIZE_SIZE, Math.min(canvasSize.height, baseStyle.height * finalState.width / Math.max(1, baseStyle.width)));
        }
        if (!finalFontSize && startElement) {
          const baseFontSize = baseStyle?.fontSize || (startElement.type === "heading" ? startElement.headingLevel === 1 ? 28 : startElement.headingLevel === 2 ? 24 : 20 : 16);
          finalFontSize = baseFontSize;
        }
        const basis = editorElementsRef.current.find((el) => el.id === elementId) || latestElement;
        const isTextLike = basis && (basis.type === "heading" || basis.type === "text");
        finalState = {
          ...finalState,
          x: Math.max(0, Math.min(canvasSize.width - finalState.width, finalState.x)),
          y: Math.max(0, Math.min(canvasSize.height - finalState.height, finalState.y))
        };
        resizeSmoothRef.current[elementId] = finalState;
        resizeTargetRef.current[elementId] = finalState;
        resizeBypassRef.current = false;
        updateElement(elementId, {
          ...isTextLike ? { manualHeight: true } : {},
          style: {
            ...latestElement.style,
            width: finalState.width,
            height: finalState.height,
            position: { x: finalState.x, y: finalState.y },
            fontSize: finalFontSize
          }
        });
      } else {
        resizeBypassRef.current = false;
      }
      setResizeHint(null);
      resizeLockRef.current = { x: null, y: null };
      setIsResizingElement(null);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      setShowAlignmentGuides([]);
      currentActionRef.current = null;
      interactionRef.current = { active: false, pushed: false };
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };
  const getMobileGuideTargets = (excluded) => {
    const items = editorElementsRef.current.filter((item) => !excluded.includes(item.id) && isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"));
    return [
      ...items.map((item) => ({ ...item.style.position, width: item.style.width, height: item.style.height, label: item.content?.replace(/<[^>]*>/g, "").slice(0, 36) || item.type })),
      ...getSectionBackgroundBands(items.map((item) => [item]), mobileCanvasHeight).map((band) => ({ x: 0, y: band.top, width: MOBILE_EMAIL_SAFE_WIDTH, height: band.height, label: "Section" })),
      ...getBackgroundBands("mobile").filter((band) => !excluded.includes(band.id)).map((band) => ({ x: 0, y: band.top, width: MOBILE_EMAIL_SAFE_WIDTH, height: band.height, label: "Section" }))
    ];
  };
  const createMobileMediaResizeHandler = (elementId, handle) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    const startElement = editorElementsRef.current.find((el) => el.id === elementId);
    if (!startElement || startElement.type === "background") return;
    const startMobileElement = getElementForView(startElement, "mobile");
    const startStyle = {
      ...startMobileElement.style,
      position: { ...startMobileElement.style.position }
    };
    const startPoint = clientToCanvasPoint(e.clientX, e.clientY);
    const startRight = startStyle.position.x + startStyle.width;
    const startBottom = startStyle.position.y + startStyle.height;
    const aspectRatio = startElement.type === "video" && !elementExtensions?.video ? 16 / 9 : Math.max(0.01, startStyle.width / Math.max(1, startStyle.height));
    setIsResizingElement({ elementId, handle: `mobile-${handle}` });
    setResizeHint({
      elementId,
      width: Math.round(startStyle.width),
      height: Math.round(startStyle.height)
    });
    lastElementInteractionRef.current = Date.now();
    let animationFrameId = 0;
    let historyPushed = false;
    let pendingMove = null;
    const targets = getMobileGuideTargets([elementId]);
    const textual = startElement.type === "text" || startElement.type === "heading";
    const media = startElement.type === "image" || startElement.type === "video";
    const corner = handle.length === 2;
    const maxResizeWidth = handle.includes("w") ? Math.max(MIN_RESIZE_SIZE, startRight) : Math.max(MIN_RESIZE_SIZE, MOBILE_EMAIL_SAFE_WIDTH - startStyle.position.x);
    const clampWidth = (width) => Math.max(MIN_RESIZE_SIZE, Math.min(maxResizeWidth, Math.round(width)));
    const applyMove = (moveEvent) => {
      if (!editorMountedRef.current || activeEditorViewRef.current !== "mobile") return;
      if (!historyPushed) {
        pushHistory("resize", `Resized mobile ${startElement.type}`);
        historyPushed = true;
      }
      const pointer = clientToCanvasPoint(moveEvent.clientX, moveEvent.clientY);
      const dx = pointer.x - startPoint.x;
      const dy = pointer.y - startPoint.y;
      let nextWidth = startStyle.width;
      let nextHeight = startStyle.height;
      let nextX = startStyle.position.x;
      let nextY = startStyle.position.y;
      if (handle.includes("e")) {
        nextWidth = startStyle.width + dx;
      } else if (handle.includes("w")) {
        nextWidth = startStyle.width - dx;
      }
      const freeImageResize = !media || !corner || startElement.type === "video" && !!elementExtensions?.video && startMobileElement.videoData?.aspectRatioLinked === false || startElement.type === "image" && startMobileElement.imageAspectRatioLinked === false;
      if (!freeImageResize && handle.includes("s")) {
        const heightDrivenWidth = (startStyle.height + dy) * aspectRatio;
        nextWidth = Math.abs(dy) > Math.abs(dx) ? heightDrivenWidth : nextWidth;
      } else if (!freeImageResize && handle.includes("n")) {
        const heightDrivenWidth = (startStyle.height - dy) * aspectRatio;
        nextWidth = Math.abs(dy) > Math.abs(dx) ? heightDrivenWidth : nextWidth;
      }
      nextWidth = clampWidth(nextWidth);
      nextHeight = freeImageResize ? Math.max(MIN_RESIZE_SIZE, Math.round(startStyle.height + (handle.includes("n") ? -dy : handle.includes("s") ? dy : 0))) : Math.max(MIN_RESIZE_SIZE, Math.round(nextWidth / aspectRatio));
      if (handle.includes("w")) {
        nextX = startRight - nextWidth;
      }
      if (handle.includes("n")) {
        nextY = startBottom - nextHeight;
      }
      nextX = Math.max(0, Math.min(MOBILE_EMAIL_SAFE_WIDTH - nextWidth, Math.round(nextX)));
      nextY = Math.max(0, Math.round(nextY));
      const snapped = snapMobileRect({ x: nextX, y: nextY, width: nextWidth, height: nextHeight }, targets, { width: MOBILE_EMAIL_SAFE_WIDTH, height: mobileCanvasHeight }, { handle, min: MIN_RESIZE_SIZE, ratio: freeImageResize ? void 0 : aspectRatio, grid: snapToGrid ? gridSize : void 0, bypass: moveEvent.metaKey || moveEvent.ctrlKey });
      ({ x: nextX, y: nextY, width: nextWidth, height: nextHeight } = snapped.rect);
      if (textual && !handle.includes("n") && !handle.includes("s")) {
        const textStyle = { ...startStyle, width: nextWidth };
        nextHeight = startMobileElement.contentHtml ? measureHtmlHeight(startMobileElement.contentHtml, textStyle, startElement.type) : measureAutoHeight(startMobileElement.content || "", textStyle, startElement.type);
      }
      setShowAlignmentGuides(snapped.guides);
      setResizeHint({ elementId, width: Math.round(nextWidth), height: Math.round(nextHeight) });
      setMobileCanvasHeight((prevHeight) => Math.max(prevHeight, nextY + nextHeight + 80));
      setEditorElements(
        (prevElements) => prevElements.map((candidate) => {
          if (candidate.id !== elementId) return candidate;
          return {
            ...candidate,
            mobile: {
              ...candidate.mobile || {},
              ...textual || startElement.type === "button" ? { manualHeight: handle.includes("n") || handle.includes("s") } : {},
              ...media && !corner ? startElement.type === "image" ? { imageAspectRatioLinked: false } : { videoData: { ...startMobileElement.videoData, aspectRatioLinked: false } } : {},
              style: {
                ...candidate.mobile?.style || {},
                width: nextWidth,
                height: nextHeight,
                position: {
                  ...candidate.mobile?.style?.position || {},
                  x: nextX,
                  y: nextY
                }
              }
            }
          };
        })
      );
    };
    const handleMouseMove = (moveEvent) => {
      moveEvent.preventDefault();
      pendingMove = moveEvent;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        animationFrameId = 0;
        if (pendingMove) applyMove(pendingMove);
        pendingMove = null;
      });
    };
    const handleMouseUp = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (pendingMove) applyMove(pendingMove);
      setShowAlignmentGuides([]);
      setIsResizingElement(null);
      setResizeHint(null);
      lastElementInteractionRef.current = Date.now();
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };
  const createImageCropPanHandler = (elementId, view) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    const startElement = editorElementsRef.current.find((el) => el.id === elementId);
    if (!startElement || startElement.type !== "image") return;
    const startViewElement = view === "mobile" ? getElementForView(startElement, "mobile") : startElement;
    const startStyle = startViewElement.style;
    const startFrame = getImageCropFrame(startViewElement.imageCrop, startStyle.width, startStyle.height);
    const startPoint = clientToCanvasPoint(e.clientX, e.clientY);
    let animationFrameId = 0;
    let historyPushed = false;
    setIsResizingElement({ elementId, handle: `image-pan-${view}` });
    const handleMouseMove = (moveEvent) => {
      moveEvent.preventDefault();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        if (!historyPushed) {
          pushHistory("resize", `Cropped ${view} image`);
          historyPushed = true;
        }
        const point = clientToCanvasPoint(moveEvent.clientX, moveEvent.clientY);
        const dx = point.x - startPoint.x;
        const dy = point.y - startPoint.y;
        const nextOffsetX = Math.max(startStyle.width - startFrame.baseWidth, Math.min(0, Math.round(startFrame.offsetX + dx)));
        const nextOffsetY = Math.max(startStyle.height - startFrame.baseHeight, Math.min(0, Math.round(startFrame.offsetY + dy)));
        const nextCrop = buildImageCropFromFrame(startFrame.baseWidth, startFrame.baseHeight, startStyle.width, startStyle.height, nextOffsetX, nextOffsetY);
        if (view === "mobile") {
          updateMobileElement(elementId, { imageCrop: nextCrop });
        } else {
          updateElement(elementId, { imageCrop: nextCrop });
        }
      });
    };
    const handleMouseUp = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      setIsResizingElement(null);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };
  const createImageSideCropHandler = (elementId, view, handle) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    const startElement = editorElementsRef.current.find((el) => el.id === elementId);
    if (!startElement || startElement.type !== "image") return;
    const startViewElement = view === "mobile" ? getElementForView(startElement, "mobile") : startElement;
    const startStyle = startViewElement.style;
    const startFrame = getImageCropFrame(startViewElement.imageCrop, startStyle.width, startStyle.height);
    const startPoint = clientToCanvasPoint(e.clientX, e.clientY);
    let animationFrameId = 0;
    let historyPushed = false;
    setIsResizingElement({
      elementId,
      handle: `image-side-${view}-${handle}`
    });
    const handleMouseMove = (moveEvent) => {
      moveEvent.preventDefault();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        if (!historyPushed) {
          pushHistory("resize", `Cropped ${view} image`);
          historyPushed = true;
        }
        const point = clientToCanvasPoint(moveEvent.clientX, moveEvent.clientY);
        const dx = point.x - startPoint.x;
        let nextBaseWidth = startFrame.baseWidth;
        let nextOffsetX = startFrame.offsetX;
        if (handle === "w") {
          nextBaseWidth = Math.max(startStyle.width, startFrame.baseWidth - dx);
          nextOffsetX = Math.max(startStyle.width - nextBaseWidth, Math.min(0, startFrame.offsetX + dx));
        } else {
          nextBaseWidth = Math.max(startStyle.width, startFrame.baseWidth + dx);
          nextOffsetX = Math.max(startStyle.width - nextBaseWidth, Math.min(0, startFrame.offsetX));
        }
        const nextCrop = buildImageCropFromFrame(Math.round(nextBaseWidth), startFrame.baseHeight, startStyle.width, startStyle.height, Math.round(nextOffsetX), startFrame.offsetY);
        if (view === "mobile") {
          updateMobileElement(elementId, { imageCrop: nextCrop });
        } else {
          updateElement(elementId, { imageCrop: nextCrop });
        }
      });
    };
    const handleMouseUp = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      setIsResizingElement(null);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };
  const createRotateHandler = (elementId) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    const element = editorElements.find((el) => el.id === elementId);
    if (!element) return;
    const rectCenter = {
      x: element.style.position.x + element.style.width / 2,
      y: element.style.position.y + element.style.height / 2
    };
    currentActionRef.current = {
      type: "rotate",
      description: `Rotated ${element.type}`
    };
    let animationFrameId;
    const onMove = (me) => {
      me.preventDefault();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (!interactionRef.current.active) interactionRef.current = { active: true, pushed: false };
      animationFrameId = requestAnimationFrame(() => {
        const pointer = clientToCanvasPoint(me.clientX, me.clientY);
        const angleRad = Math.atan2(pointer.y - rectCenter.y, pointer.x - rectCenter.x);
        let angleDeg = Math.round(angleRad * 180 / Math.PI);
        if (angleDeg < 0) angleDeg += 360;
        const snapped = ROTATE_SNAP_DEGREES.reduce((best, d) => {
          return Math.abs(d - angleDeg) < Math.abs(best - angleDeg) ? d : best;
        }, ROTATE_SNAP_DEGREES[0]);
        if (Math.abs(snapped - angleDeg) <= 5) angleDeg = snapped;
        setAngleHint(angleDeg);
        updateElement(elementId, {
          style: { ...element.style, rotation: angleDeg }
        });
      });
    };
    const onUp = () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      setAngleHint(null);
      currentActionRef.current = null;
      interactionRef.current = { active: false, pushed: false };
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  };
  useEffect4(() => {
    let active = true;
    if (justSavedRef.current) {
      justSavedRef.current = false;
      return;
    }
    loadedTemplateIdRef.current = null;
    if (isEditing && templateId || recoveredDraft) {
      queueMicrotask(() => {
        if (active) setLoadingTemplate(true);
      });
      const loadTemplate = async () => {
        try {
          const response = isEditing ? await campaignRequest("templates") : { ok: true, json: async () => [] };
          if (!active) return;
          if (response.ok) {
            const dbTemplates = await response.json();
            if (!active) return;
            const savedTemplate = dbTemplates.find((t) => t.id === templateId);
            const template = savedTemplate ? { ...savedTemplate, ...recoveredDraft } : !isEditing ? recoveredDraft : void 0;
            if (template) {
              const savedElements = Array.isArray(template.elements) ? template.elements : [];
              const desktopWidth = editorDesktopWidth(template.canvasSettings?.width, host?.desktopCanvas);
              let normalizedElements = normalizeLoadedElements(savedElements, desktopWidth);
              const shouldFollowDesktop = loadedMobileFollowing(template.canvasSettings?.mobileFollowsDesktop, savedElements, host?.defaultMobileFollowsDesktop);
              const hasSavedMobileLayout = normalizedElements.every((item) => item.mobile?.independent === true);
              const loadedCanvasSettings = {
                width: desktopDefaultWidth,
                height: template.canvasSettings?.height || 1200,
                mobileHeight: template.canvasSettings?.mobileHeight || template.canvasSettings?.height || 1200,
                autoFitHeight: loadedEmailAutoFit(template.canvasSettings?.autoFitHeight),
                mobileAutoFitHeight: loadedEmailAutoFit(template.canvasSettings?.mobileAutoFitHeight),
                mobileFollowsDesktop: shouldFollowDesktop,
                mobileInitialized: hasSavedMobileLayout,
                mobileLayoutMode: template.canvasSettings?.mobileLayoutMode || "stacked",
                mobileBackgroundColor: template.canvasSettings?.mobileBackgroundColor ?? template.canvasSettings?.backgroundColor ?? "#ffffff",
                mobileBackgroundImageUrl: template.canvasSettings?.mobileBackgroundImageUrl ?? template.canvasSettings?.backgroundImageUrl ?? "",
                backgroundColor: template.canvasSettings?.backgroundColor || "#ffffff",
                backgroundImageUrl: template.canvasSettings?.backgroundImageUrl || ""
              };
              loadedCanvasSettings.width = desktopWidth;
              if (needsLoadedLegacyPhoneFlow(savedElements, shouldFollowDesktop)) {
                const layout = buildFollowingMobileLayout(normalizedElements, desktopWidth);
                normalizedElements = layout.elements;
                const requiredPhoneHeight = getEmailAutoHeight(layout.elements.filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"))) ?? loadedCanvasSettings.mobileHeight;
                loadedCanvasSettings.mobileHeight = Math.max(loadedCanvasSettings.mobileHeight, requiredPhoneHeight);
                loadedCanvasSettings.mobileLayoutMode = "positioned";
              }
              const phoneElements = hasSavedMobileLayout ? normalizedElements : normalizedElements.map((item) => copyDesktopEmailElementToMobile(item, desktopWidth));
              if (loadedCanvasSettings.autoFitHeight) {
                loadedCanvasSettings.height = getEmailAutoHeight(normalizedElements.filter((item) => isElementVisibleInView(item, "desktop"))) ?? loadedCanvasSettings.height;
              }
              if (loadedCanvasSettings.mobileAutoFitHeight) {
                loadedCanvasSettings.mobileHeight = getEmailAutoHeight(phoneElements.filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"))) ?? loadedCanvasSettings.mobileHeight;
              }
              setSavedPreviewTemplate(savedTemplate || null);
              mobileFollowsDesktopRef.current = shouldFollowDesktop;
              setMobileFollowsDesktop(shouldFollowDesktop);
              followingDesktopSnapshotRef.current = desktopFollowSnapshot(normalizedElements, desktopWidth, loadedCanvasSettings.backgroundColor, loadedCanvasSettings.backgroundImageUrl);
              followingMobileSnapshotRef.current = mobileFollowSnapshot(normalizedElements, loadedCanvasSettings.mobileHeight, loadedCanvasSettings.mobileBackgroundColor, loadedCanvasSettings.mobileBackgroundImageUrl);
              setAutoFitHeight(loadedCanvasSettings.autoFitHeight);
              setMobileAutoFitHeight(loadedCanvasSettings.mobileAutoFitHeight);
              setMobileInitialized(hasSavedMobileLayout);
              setMobileLayoutMode(loadedCanvasSettings.mobileLayoutMode);
              setMobileBackgroundColor(template.canvasSettings?.mobileBackgroundColor ?? template.canvasSettings?.backgroundColor ?? "#ffffff");
              setMobileBackgroundImageUrl(template.canvasSettings?.mobileBackgroundImageUrl ?? template.canvasSettings?.backgroundImageUrl ?? "");
              setTemplateForm({
                name: template.name,
                subject: template.subject,
                type: template.type
              });
              if (template.elements && Array.isArray(template.elements)) {
                setEditorElements(normalizedElements);
                if (template.canvasSettings) {
                  setCanvasSize({
                    width: desktopWidth,
                    height: loadedCanvasSettings.height
                  });
                  setMobileCanvasHeight(loadedCanvasSettings.mobileHeight);
                  setCanvasBackgroundColor(template.canvasSettings.backgroundColor);
                  setCanvasBackgroundImageUrl(template.canvasSettings.backgroundImageUrl || "");
                }
              } else {
                loadElementsFromHtml(template.htmlContent);
              }
              loadedTemplateIdRef.current = templateId || "";
              lastSavedSnapshotRef.current = buildTemplateSnapshot({
                name: template.name,
                subject: template.subject,
                type: template.type,
                elements: normalizedElements,
                canvasSettings: loadedCanvasSettings
              });
              if (recoveredDraft) lastSavedSnapshotRef.current = savedTemplate ? buildTemplateSnapshot(savedTemplate) : "";
              setSaveStateText(recoveredDraft ? "Unsaved changes restored" : "All changes saved");
              return;
            }
          }
        } catch (error) {
          if (!active) return;
          void 0;
        }
        setSaveStateText("Could not load the saved template.");
      };
      void loadTemplate().finally(() => {
        if (active) setLoadingTemplate(false);
      });
    } else {
      loadedTemplateIdRef.current = "";
      queueMicrotask(() => {
        if (active) setLoadingTemplate(false);
      });
    }
    return () => {
      active = false;
    };
  }, [isEditing, templateId]);
  const shiftElementsForInsert = (elements, insertY, insertHeight) => {
    const roomToAdd = insertHeight + 20;
    return elements.map((element) => {
      if (element.style.position.y < insertY - 1) {
        if (element.type !== "background" || element.style.position.y + element.style.height <= insertY) return element;
        return { ...element, style: { ...element.style, height: element.style.height + roomToAdd } };
      }
      return {
        ...element,
        style: {
          ...element.style,
          position: {
            ...element.style.position,
            y: element.style.position.y + roomToAdd
          }
        }
      };
    });
  };
  const shiftMobileElementsForInsert = (elements, insertY, insertHeight) => {
    const roomToAdd = insertHeight + 20;
    return elements.map((element) => {
      if (!isElementVisibleInView(element, "mobile")) return element;
      const mobileStyle = getElementForView(element, "mobile").style;
      const startsBefore = mobileStyle.position.y < insertY - 1;
      if (startsBefore && (element.type !== "background" || mobileStyle.position.y + mobileStyle.height <= insertY)) return element;
      const style = startsBefore ? { ...mobileStyle, height: mobileStyle.height + roomToAdd } : { ...mobileStyle, position: { ...mobileStyle.position, y: mobileStyle.position.y + roomToAdd } };
      return { ...element, mobile: { ...element.mobile, style: { ...element.mobile?.style, ...style } } };
    });
  };
  const withInitialMobileLayout = (element, position, width, height) => {
    const mobileFontSize = editorDefaultFontSize(element.type, "mobile", element.headingLevel || 1, host);
    if (activeEditorView === "desktop" && (!mobileInitialized || mobileFollowsDesktopRef.current)) {
      const copied = copyDesktopEmailElementToMobile(element, canvasSize.width);
      if (mobileFontSize === void 0) return copied;
      const phone = getElementForView(copied, "mobile");
      const style = { ...phone.style, fontSize: mobileFontSize, ...element.type === "button" ? { fontWeight: "bold" } : {} };
      style.height = element.type === "button" ? Math.max(40, style.height) : Math.max(style.height, measureAutoHeight(phone.content, style, element.type));
      return freezeMobileEmailElement(copied, { ...phone, style });
    }
    const fallbackStyle = { ...getMobileFallbackStyle(element), ...mobileFontSize !== void 0 ? { fontSize: mobileFontSize } : {} };
    const isAutomaticTextBox = (element.type === "text" || element.type === "heading") && element.mobile?.manualHeight !== true;
    const resolvedHeight = isAutomaticTextBox ? resolveTextBoxHeight({
      currentHeight: height,
      measuredHeight: measureAutoHeight(element.content, { ...fallbackStyle, width }, element.type),
      manualHeight: false,
      minHeight: getMinResizeSizeForType(element.type)
    }) : height;
    const result = {
      ...element,
      visibility: {
        ...element.visibility || {},
        desktop: activeEditorView !== "mobile",
        mobile: true
      },
      hiddenByUser: {
        ...element.hiddenByUser || {},
        desktop: activeEditorView === "mobile",
        mobile: false
      },
      mobile: {
        ...element.mobile || {},
        ...element.type === "text" || element.type === "heading" ? { manualHeight: element.mobile?.manualHeight ?? false } : {},
        style: {
          ...element.mobile?.style || {},
          ...fallbackStyle,
          width,
          height: resolvedHeight,
          position: {
            ...fallbackStyle.position,
            ...position
          }
        }
      }
    };
    return freezeMobileEmailElement(result, getElementForView(result, "mobile"));
  };
  const ensureCanvasFits = (elements) => {
    const bottom2 = elements.filter((element) => isElementVisibleInView(element, "desktop")).reduce((max, element) => {
      return Math.max(max, element.style.position.y + element.style.height);
    }, 0);
    const neededHeight = Math.ceil(bottom2 + 80);
    if (neededHeight > canvasSize.height) {
      setCanvasSize((prev) => ({ ...prev, height: neededHeight }));
    }
  };
  const ensureMobileCanvasFits = (elements) => {
    const neededHeight = getRequiredMobileCanvasHeight(elements);
    if (neededHeight > mobileCanvasHeight) {
      setMobileCanvasHeight((prev) => Math.max(prev, neededHeight));
    }
  };
  const getRequiredMobileCanvasHeight = (elements) => {
    const bottom2 = elements.reduce((max, element) => {
      if (!isElementVisibleInView(element, "mobile")) return max;
      const mobileStyle = getElementForView(element, "mobile").style;
      return Math.max(max, mobileStyle.position.y + mobileStyle.height);
    }, 0);
    return Math.ceil(bottom2 + 80);
  };
  const resizeCanvasBackground = (nextHeight, view) => {
    const rows = view === "mobile" ? getMobileSortedElements().map((item) => [getElementForView(item, "mobile")]) : getDesktopLayerRows(editorElements, true).map((row) => row.ids.map((id) => editorElements.find((item) => item.id === id)));
    const resized = resizeEmailSectionCanvas(rows, view === "mobile" ? mobileCanvasHeight : canvasSize.height, nextHeight);
    if (resized === rows) return;
    const original = new Map(rows.flat().map((item) => [item.id, item]));
    const changed = new Map(resized.flat().filter((item) => item !== original.get(item.id)).map((item) => [item.id, item.layoutSpacing]));
    setEditorElements((previous) => previous.map((item) => !changed.has(item.id) ? item : view === "mobile" ? { ...item, mobile: { ...item.mobile, layoutSpacing: changed.get(item.id) } } : { ...item, layoutSpacing: changed.get(item.id) }));
  };
  const setRequestedDesktopCanvasHeight = (nextHeight) => {
    pushHistory("format", "Changed desktop length", "desktop");
    setAutoFitHeight(false);
    resizeCanvasBackground(nextHeight, "desktop");
    setCanvasSize((previous) => ({ ...previous, height: nextHeight }));
  };
  const setRequestedMobileCanvasHeight = (requestedHeight) => {
    pushHistory("format", "Changed mobile length", "mobile");
    setMobileAutoFitHeight(false);
    const requiredHeight = getRequiredMobileCanvasHeight(editorElements);
    const nextHeight = Math.max(requestedHeight, requiredHeight);
    resizeCanvasBackground(nextHeight, "mobile");
    setMobileCanvasHeight(nextHeight);
    if (nextHeight > requestedHeight) {
      notifyEditor("Mobile length was kept large enough to show every visible item.");
    }
  };
  const createVideoElement = (x, y, width, videoUrl = "") => {
    const videoData = videoUrl ? extractVideoData(videoUrl) : { platform: "youtube", url: "", title: "" };
    return {
      id: generateId(),
      type: "video",
      content: videoUrl,
      videoData: { ...videoData, aspectRatioLinked: true },
      style: {
        position: { x, y },
        width,
        height: Math.round(width * 9 / 16),
        borderRadius: 8
      }
    };
  };
  const createTextElement = (x, y, content, height = 120) => {
    const style = {
      position: { x, y },
      width: 470,
      height,
      fontSize: editorDefaultFontSize("text", "desktop", 1, host) ?? 16,
      fontWeight: "normal",
      fontFamily: "Arial, sans-serif",
      fontStyle: "normal",
      textDecoration: "none",
      color: "#000000",
      backgroundColor: "transparent",
      padding: 10,
      paddingY: TIGHT_TEXT_BOX_VERTICAL_PADDING,
      textAlign: "left"
    };
    style.height = resolveTextBoxHeight({
      currentHeight: style.height,
      measuredHeight: measureAutoHeight(content, style, "text"),
      manualHeight: false,
      minHeight: getMinResizeSizeForType("text")
    });
    return {
      id: generateId(),
      type: "text",
      content,
      contentHtml: toSimpleHtml(content),
      manualHeight: false,
      style
    };
  };
  const tidyCurrentLayout = () => {
    const mobile = activeEditorView === "mobile";
    const items = getVisibleElementsForView(activeEditorView);
    const rows = mobile && mobileLayoutMode === "positioned" ? groupPositionedEmailRows(items.filter((item) => item.type !== "background"), MOBILE_EMAIL_SAFE_WIDTH) : getBackgroundRows(activeEditorView);
    const changes = tidyPlacedEmailRows(rows, items.filter((item) => item.type === "background"), true);
    if (!changes.size) {
      setEmailRenderRevision((revision) => revision + 1);
      return;
    }
    pushHistory("format", mobile ? "Tidied mobile layout" : "Tidied email layout");
    const next = editorElements.map((item) => {
      const style = changes.get(item.id);
      if (!style) return item;
      return mobile ? { ...item, mobile: { ...item.mobile, style } } : { ...item, style };
    });
    setEditorElements(next);
    if (mobile && !mobileAutoFitHeight) ensureMobileCanvasFits(next);
    if (!mobile && !autoFitHeight) ensureCanvasFits(next);
    setEmailRenderRevision((revision) => revision + 1);
    if (mobile) showMessage("Mobile layout tidied.");
  };
  const getDesktopLayoutStyle = (element) => {
    const currentStyle = element.style;
    const preservedSize = preserveTidyElementSize({
      type: element.type,
      width: currentStyle.width,
      height: currentStyle.height,
      maxWidth: canvasSize.width,
      minWidth: getMinResizeSizeForType(element.type),
      minHeight: getMinResizeSizeForType(element.type)
    });
    return {
      ...currentStyle,
      ...preservedSize,
      ...element.benefitsList ? { height: measureBenefitsList(element.benefitsList, { ...currentStyle, ...preservedSize }) } : {}
    };
  };
  const getMobileSortedElements = (source = editorElements) => [...source].filter((element) => element.type !== "background" && isElementVisibleInView(element, "mobile")).sort((a, b) => {
    const aIsBanner = isTopBannerElement(a);
    const bIsBanner = isTopBannerElement(b);
    if (aIsBanner !== bIsBanner) return aIsBanner ? -1 : 1;
    const aStyle = getElementForView(a, "mobile").style;
    const bStyle = getElementForView(b, "mobile").style;
    const yDelta = aStyle.position.y - bStyle.position.y;
    return Math.abs(yDelta) <= 10 ? aStyle.position.x - bStyle.position.x : yDelta;
  });
  const getMobileLayoutStyle = (element) => {
    const mobileElement = getElementForView(element, "mobile");
    const currentStyle = mobileElement.style;
    const isFullWidth = mobileElement.fullWidth === true;
    const maxWidth = isFullWidth ? MOBILE_EMAIL_SAFE_WIDTH : MOBILE_EMAIL_SAFE_WIDTH - 32;
    const { width, height } = preserveTidyElementSize({
      type: element.type,
      width: currentStyle.width || maxWidth,
      height: currentStyle.height || 40,
      maxWidth,
      minWidth: getMinResizeSizeForType(element.type),
      minHeight: getMinResizeSizeForType(element.type)
    });
    const layoutStyle = { ...currentStyle, width };
    const isText = element.type === "text" || element.type === "heading";
    const textHeight = isText && !mobileElement.benefitsList ? mobileElement.contentHtml?.trim() ? measureHtmlHeight(mobileElement.contentHtml, layoutStyle, element.type) : measureAutoHeight(mobileElement.content || "", layoutStyle, element.type) : 0;
    return {
      ...currentStyle,
      width,
      height: mobileElement.benefitsList ? measureBenefitsList(mobileElement.benefitsList, layoutStyle) : Math.max(height, textHeight),
      position: {
        ...currentStyle.position,
        x: isFullWidth ? 0 : Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width) / 2))
      }
    };
  };
  const applyMobileFlowOrder = (orderedIds, description, fitCanvasToContent = false, sourceElements) => {
    if (orderedIds.length === 0) return;
    const layoutElements = sourceElements ?? editorElements;
    if (mobileLayoutMode === "positioned" && !/Reordered|Moved selected|Matched mobile to desktop order/.test(description)) {
      const rows = groupPositionedEmailRows(layoutElements.filter((item) => orderedIds.includes(item.id)).map((item) => {
        const phone = getElementForView(item, "mobile");
        return { ...phone, style: { ...getMobileLayoutStyle(item), position: phone.style.position } };
      }), MOBILE_EMAIL_SAFE_WIDTH);
      const flow = flowSectionRows(rows, mobileCanvasHeight, { top: 16, isBanner: isTopBannerElement });
      const byId2 = new Map(flow.rows.flat().map((item) => [item.id, item]));
      const next = layoutElements.map((item) => {
        const changed = byId2.get(item.id);
        return changed ? { ...item, mobile: { ...item.mobile, style: changed.style, layoutSpacing: changed.layoutSpacing } } : item;
      });
      const height = Math.max(100, Math.ceil(flow.bottom + 60));
      if (JSON.stringify(next) === JSON.stringify(editorElements) && (!fitCanvasToContent || height === mobileCanvasHeight)) return;
      pushHistory("format", description);
      setEditorElements(next);
      setMobileCanvasHeight((previous) => fitCanvasToContent ? height : Math.max(previous, height));
      return;
    }
    const byId = new Map(layoutElements.map((element) => [element.id, element]));
    const orderedSet = new Set(orderedIds);
    const topBannerIds = new Set(layoutElements.filter((element) => orderedSet.has(element.id) && isTopBannerElement(element)).map((element) => element.id));
    const effectiveOrderedIds = [...layoutElements.filter((element) => topBannerIds.has(element.id)).map((element) => element.id), ...orderedIds.filter((id) => !topBannerIds.has(id))];
    const patches = {};
    let nextY = effectiveOrderedIds.some((id) => topBannerIds.has(id)) ? TOP_BANNER_Y : 16;
    let previousBelow;
    let previousGap = 20;
    effectiveOrderedIds.forEach((id, index) => {
      const element = byId.get(id);
      if (!element) return;
      const style = getMobileLayoutStyle(element);
      const isTopBanner = topBannerIds.has(id);
      const spacing = element.mobile?.layoutSpacing;
      if (!isTopBanner) nextY = index === 0 ? tidySpacingValue(spacing?.above) ?? nextY : nextY + tidySpacingGap(spacing?.above, previousBelow, previousGap);
      patches[id] = {
        ...style,
        position: {
          ...style.position,
          x: isTopBanner ? 0 : style.position.x,
          y: isTopBanner ? TOP_BANNER_Y : nextY
        }
      };
      nextY = (isTopBanner ? TOP_BANNER_Y : nextY) + Math.round(style.height);
      previousBelow = tidySpacingValue(spacing?.below);
      previousGap = isTopBanner ? BANNER_CONTENT_GAP : element.type === "divider" ? 16 : 20;
    });
    let sectionSpacing = /* @__PURE__ */ new Map();
    if (layoutElements.some((item) => getElementForView(item, "mobile").sectionBackground)) {
      const original = retainSectionSpaces(getMobileSortedElements(layoutElements).map((item) => [getElementForView(item, "mobile")]), mobileCanvasHeight);
      sectionSpacing = new Map(original.flat().map((item) => [item.id, item.layoutSpacing]));
      const measured = effectiveOrderedIds.map((id) => {
        const item = byId.get(id);
        return [{ ...getElementForView(item, "mobile"), layoutSpacing: sectionSpacing.get(id) ?? item.mobile?.layoutSpacing, style: getMobileLayoutStyle(item) }];
      });
      const flow = flowSectionRows(measured, mobileCanvasHeight, { top: 16, isBanner: isTopBannerElement });
      for (const item of flow.rows.flat()) {
        patches[item.id] = item.style;
        sectionSpacing.set(item.id, item.layoutSpacing);
      }
      nextY = flow.bottom;
    }
    const neededHeight = Math.max(600, Math.ceil(nextY + (previousBelow ?? previousGap) + 60));
    if (description === "Tidied mobile layout" && neededHeight === mobileCanvasHeight && Object.entries(patches).every(([id, style]) => JSON.stringify(style) === JSON.stringify(getElementForView(byId.get(id), "mobile").style) && (!sectionSpacing.has(id) || JSON.stringify(sectionSpacing.get(id)) === JSON.stringify(byId.get(id)?.mobile?.layoutSpacing)))) return;
    pushHistory("format", description);
    setEditorElements(
      (prevElements) => prevElements.map((element) => {
        const base = sourceElements ? byId.get(element.id) || element : element;
        const style = patches[element.id];
        if (!style) return base;
        return {
          ...base,
          mobile: {
            ...base.mobile || {},
            ...sectionSpacing.has(element.id) ? { layoutSpacing: sectionSpacing.get(element.id) } : {},
            style: {
              ...base.mobile?.style || {},
              ...style,
              position: {
                ...base.mobile?.style?.position || {},
                ...style.position
              }
            }
          }
        };
      })
    );
    setMobileCanvasHeight((previous) => fitCanvasToContent ? neededHeight : Math.max(previous, neededHeight));
  };
  const matchMobileToDesktopOrder = () => {
    if (editorElements.length === 0) return;
    const source = editorElements.filter((element) => isElementVisibleInView(element, "mobile")).map((element) => ({
      ...element,
      visibility: { ...element.visibility, desktop: true },
      hiddenByUser: { ...element.hiddenByUser, desktop: false }
    }));
    const byId = new Map(source.map((element) => [element.id, element]));
    const sections = getDesktopLayerRows(source, true).map((row) => row.ids.map((id) => byId.get(id)));
    const phoneRows = groupPositionedEmailRows(getMobileSortedElements().map((item) => getElementForView(item, "mobile")), MOBILE_EMAIL_SAFE_WIDTH);
    const backgrounds = getVisibleElementsForView("mobile").filter((item) => item.type === "background");
    const changed = reorderMobileSectionsPreservingLayout(phoneRows, backgrounds, getMobileSectionOrder(sections), mobileCanvasHeight);
    if (changed.rows === phoneRows) {
      if (mobileFollowsDesktopRef.current) pushHistory("format", "Stopped matching desktop");
      mobileFollowsDesktopRef.current = false;
      setMobileFollowsDesktop(false);
      notifyEditor("Mobile already follows the desktop section order. Your mobile sizes, icons and spacing are unchanged.");
      return;
    }
    setEmailRenderRevision((revision) => revision + 1);
    applySectionRows([...changed.rows, ...changed.backgrounds.map((item) => [item])], "Matched mobile to desktop order");
    mobileFollowsDesktopRef.current = false;
    setMobileFollowsDesktop(false);
  };
  const applyMobileBadgeRow = (before, row) => {
    const byId = new Map(row.map((badge) => [badge.id, badge]));
    const oldPhone = (id) => getElementForView(before.find((item) => item.id === id), "mobile");
    const withCurrentY = (badge) => ({ ...badge, style: { ...badge.style, position: { ...badge.style.position, y: oldPhone(badge.id).style.position.y } } });
    const next = before.map((item) => {
      const badge = byId.get(item.id);
      return badge ? freezeMobileEmailElement(item, withCurrentY(badge)) : item;
    });
    const growing = row.reduce((largest, badge) => badge.style.height > largest.style.height ? badge : largest);
    const growth = Math.max(0, growing.style.height - oldPhone(growing.id).style.height);
    const elements = growth ? reflowTextGrowth(before, next, growing.id, "mobile").map((item) => {
      const badge = byId.get(item.id);
      return badge ? freezeMobileEmailElement(item, withCurrentY(badge)) : item;
    }) : next;
    return { elements, growth };
  };
  const matchMobileToDesktopDesign = () => {
    pushHistory("format", "Rebuilt mobile from desktop design");
    mobileFollowsDesktopRef.current = false;
    setMobileFollowsDesktop(false);
    const previous = new Map(editorElements.map((element) => [element.id, getElementForView(element, "mobile")]));
    let next = editorElements.map((element) => {
      const projected = copyDesktopEmailElementToMobile(element, canvasSize.width);
      const copied = host?.textSizes ? retainPairedMobileArtwork(projected, getElementForView(element, "mobile")) : projected;
      const minimum = editorDefaultFontSize(element.type, "mobile", element.headingLevel || 1, host);
      const responsive = minimum === void 0 ? copied : readableMobileDesignElement(copied, Math.max(minimum, element.mobile?.style?.fontSize || 0));
      if (!host?.textSizes || element.type !== "button") return responsive;
      const phone = getElementForView(responsive, "mobile");
      const measure = document.createElement("canvas").getContext("2d");
      if (!measure) return responsive;
      measure.font = `${phone.style.fontStyle || "normal"} ${phone.style.fontWeight || "bold"} ${phone.style.fontSize || 20}px ${phone.style.fontFamily || "Arial, sans-serif"}`;
      return freezeMobileEmailElement(responsive, fitMatchedMobileButton(phone, previous.get(element.id), MOBILE_EMAIL_SAFE_WIDTH, measure.measureText(phone.content).width));
    });
    let addedHeight = 0;
    for (const element of [...next].sort((a, b) => getElementForView(a, "mobile").style.position.y - getElementForView(b, "mobile").style.position.y)) {
      const pairedArtwork = element.type === "image" && element.mobile?.content !== element.content;
      if (!host?.textSizes || !isElementVisibleInView(element, "mobile") || !["text", "heading", "button"].includes(element.type) && !pairedArtwork) continue;
      const before = next;
      const phone = getElementForView(next.find((item) => item.id === element.id), "mobile");
      const measured = pairedArtwork ? phone.style.width / Math.max(1e-3, phone.imageAspectRatio || 1) : phone.benefitsList ? measureBenefitsList(phone.benefitsList, phone.style) : phone.contentHtml?.trim() ? measureHtmlHeight(phone.contentHtml, phone.style, phone.type) : measureAutoHeight(phone.content, phone.style, phone.type);
      const height = Math.max(phone.style.height, measured, phone.type === "button" ? 40 : 0);
      addedHeight += height - phone.style.height;
      next = next.map((item) => item.id === element.id ? freezeMobileEmailElement(item, { ...phone, style: { ...phone.style, height } }) : item);
      next = reflowTextGrowth(before, next, element.id, "mobile");
    }
    if (host?.textSizes && next.some((item) => item.type === "image" && item.link?.url)) {
      const badgeRows = matchMobileStoreBadgeRows(next.filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile")), [...previous.values()], MOBILE_EMAIL_SAFE_WIDTH);
      for (const row of badgeRows) {
        const resized = applyMobileBadgeRow(next, row);
        addedHeight += resized.growth;
        next = resized.elements;
      }
    }
    setEditorElements(next);
    const scaledHeight = canvasSize.height * MOBILE_EMAIL_SAFE_WIDTH / canvasSize.width + addedHeight;
    setMobileCanvasHeight(autoFitHeight ? getEmailAutoHeight(next.filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"))) ?? scaledHeight : scaledHeight);
    setMobileAutoFitHeight(autoFitHeight);
    setMobileBackgroundColor(canvasBackgroundColor);
    setMobileBackgroundImageUrl(canvasBackgroundImageUrl);
    setMobileInitialized(true);
    setMobileLayoutMode("positioned");
    setEmailRenderRevision((revision) => revision + 1);
  };
  const applySelectionToBothVersions = () => {
    const ids = selectedIds.length ? selectedIds : selectedElement ? [selectedElement] : [];
    if (!ids.length) return;
    const current = editorElementsRef.current;
    const base = mobileInitialized ? current : current.map((element) => copyDesktopEmailElementToMobile(element, canvasSize.width));
    const next = applyDesignToBothVersions(
      base,
      activeEditorView,
      ids,
      (element) => getElementForView(element, "mobile"),
      (source, target) => matchBothVersionsHtml(source, target, document),
      { desktop: canvasSize.height, mobile: mobileCanvasHeight }
    );
    if (next === base) {
      notifyEditor("This background covers different items in the other version. Apply the items individually or match their order first. Nothing was changed.");
      return;
    }
    pushHistory("format", `Applied selected ${activeEditorView} changes to both versions`);
    mobileFollowsDesktopRef.current = false;
    setMobileFollowsDesktop(false);
    setEditorElements(next);
    setMobileInitialized(true);
    if (!mobileInitialized) {
      setMobileLayoutMode("positioned");
      setMobileBackgroundColor(canvasBackgroundColor);
      setMobileBackgroundImageUrl(canvasBackgroundImageUrl);
    }
    setEmailRenderRevision((revision) => revision + 1);
    notifyEditor("Applied to both versions. Each keeps its own fonts, sizes, positions and spacing.");
  };
  const buildFollowingMobileLayout = (source, desktopWidth = canvasSize.width) => {
    let nextY = 16;
    const phoneById = /* @__PURE__ */ new Map();
    for (const element of getDesktopSortedElements(source)) {
      const fallback = getMobileFallbackStyle(element);
      const logoHeader = loadedBrandHeader(element, desktopWidth, EMAIL_INLINE_BRAND2.src, host?.pinnedHeaderLogoPaths);
      const imageHeader = element.type === "image" && (!!element.fullWidth || element.style.position.x <= 2 && element.style.width >= desktopWidth - 4) && element.style.position.y <= 30;
      const pinnedHeader = logoHeader || imageHeader;
      const fullWidth = element.fullWidth === true || pinnedHeader;
      const width = pinnedHeader ? MOBILE_EMAIL_SAFE_WIDTH : Math.min(fullWidth ? MOBILE_EMAIL_SAFE_WIDTH : MOBILE_EMAIL_SAFE_WIDTH - 32, Math.max(1, fallback.width));
      const style = { ...element.style, width, position: { x: fullWidth ? 0 : Math.max(0, (MOBILE_EMAIL_SAFE_WIDTH - width) / 2), y: pinnedHeader ? TOP_BANNER_Y : nextY } };
      let height = fallback.height;
      if (element.benefitsList) height = measureBenefitsList(element.benefitsList, style);
      else if (logoHeader) height = Math.max(90, Math.round(element.style.height || 0));
      else if (element.type === "text" || element.type === "heading") height = element.contentHtml?.trim() ? measureHtmlHeight(element.contentHtml, style, element.type) : measureAutoHeight(element.content, style, element.type);
      else if (element.type === "video") height = Math.round(width * 9 / 16);
      else if (element.type === "image" || element.type === "graphic") height = Math.max(1, Math.round(width * element.style.height / Math.max(1, element.style.width)));
      phoneById.set(element.id, { ...element, fullWidth, style: { ...style, height } });
      nextY = style.position.y + height + (pinnedHeader ? BANNER_CONTENT_GAP : element.type === "divider" ? 16 : 20);
    }
    const next = source.map((element) => {
      const phone = phoneById.get(element.id);
      const visible = isElementVisibleInView(element, "desktop") && !element.deletedInMobile;
      const base = { ...element, visibility: { ...element.visibility, mobile: visible }, hiddenByUser: { ...element.hiddenByUser, mobile: !visible } };
      return element.type === "background" ? copyDesktopEmailElementToMobile(base, desktopWidth) : phone ? freezeMobileEmailElement(base, phone) : base;
    });
    return { elements: next, height: Math.max(400, Math.ceil(nextY + 40)) };
  };
  const synchronizeFollowingMobile = (source = editorElements) => {
    const layout = buildFollowingMobileLayout(source);
    const next = layout.elements;
    const height = mobileAutoFitHeight ? getEmailAutoHeight(next.filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"))) ?? mobileCanvasHeight : layout.height;
    followingDesktopSnapshotRef.current = desktopFollowSnapshot(next, canvasSize.width, canvasBackgroundColor, canvasBackgroundImageUrl);
    followingMobileSnapshotRef.current = mobileFollowSnapshot(next, height, canvasBackgroundColor, canvasBackgroundImageUrl);
    setEditorElements(next);
    setMobileCanvasHeight(height);
    setMobileInitialized(true);
    setMobileLayoutMode("positioned");
    setMobileBackgroundColor(canvasBackgroundColor);
    setMobileBackgroundImageUrl(canvasBackgroundImageUrl);
  };
  const toggleMobileFollowing = (enabled) => {
    pushHistory("format", enabled ? "Keep mobile matched to desktop" : "Keep mobile independent");
    mobileFollowsDesktopRef.current = enabled;
    setMobileFollowsDesktop(enabled);
    if (enabled) synchronizeFollowingMobile();
    else setEditorElements((current) => current.map((element) => element.mobile?.independent ? element : freezeMobileEmailElement(element, getElementForView(element, "mobile"))));
  };
  const reconcileMobileFollowing = () => {
    if (loadingTemplate) return;
    const desktop = desktopFollowSnapshot(editorElements, canvasSize.width, canvasBackgroundColor, canvasBackgroundImageUrl);
    const phone = mobileFollowSnapshot(editorElements, mobileCanvasHeight, mobileBackgroundColor, mobileBackgroundImageUrl);
    const previousDesktop = followingDesktopSnapshotRef.current, previousPhone = followingMobileSnapshotRef.current;
    followingDesktopSnapshotRef.current = desktop;
    followingMobileSnapshotRef.current = phone;
    if (!mobileFollowsDesktopRef.current) return;
    if (activeEditorView === "mobile" && previousPhone !== null && previousPhone !== phone && previousDesktop === desktop) {
      mobileFollowsDesktopRef.current = false;
      setMobileFollowsDesktop(false);
      return;
    }
    if (previousDesktop !== null && previousDesktop !== desktop) synchronizeFollowingMobile();
  };
  useEffect4(reconcileMobileFollowing, [editorElements, canvasSize.width, canvasBackgroundColor, canvasBackgroundImageUrl, mobileFollowsDesktop, mobileCanvasHeight, mobileBackgroundColor, mobileBackgroundImageUrl, loadingTemplate, activeEditorView]);
  const openMobileVersion = () => {
    if (editingTextElement) finishEditingText();
    setActiveEditorView("mobile");
  };
  const getDesktopSortedElements = (source = editorElements) => [...source].filter((element) => element.type !== "background" && isElementVisibleInView(element, "desktop")).sort((a, b) => {
    const aIsBanner = isTopBannerElement(a);
    const bIsBanner = isTopBannerElement(b);
    if (aIsBanner !== bIsBanner) return aIsBanner ? -1 : 1;
    const yDelta = a.style.position.y - b.style.position.y;
    return Math.abs(yDelta) <= 10 ? a.style.position.x - b.style.position.x : yDelta;
  });
  const getDesktopLayerRows = (source = editorElements, useStoredSizes = false) => {
    const rows = [];
    getDesktopSortedElements(source).forEach((element) => {
      const elementStyle = useStoredSizes ? element.style : getDesktopLayoutStyle(element);
      const elementTop = elementStyle.position.y;
      const elementBottom = elementTop + elementStyle.height;
      const elementLeft = elementStyle.position.x;
      const elementRight = elementLeft + elementStyle.width;
      const current = rows[rows.length - 1];
      const elementIsFullWidthImage = isFullWidthImageElement(element);
      if (current && !current.isTopBanner && !current.isFullWidthImage && !isTopBannerElement(element) && !elementIsFullWidthImage) {
        const rowBottom = current.top + current.height;
        const overlapsRow = elementTop < rowBottom - 8 && elementBottom > current.top + 8;
        const closeToRowTop = Math.abs(elementTop - current.top) <= 18;
        const separateFromEveryMember = current.ids.every((id) => {
          const member = source.find((candidate) => candidate.id === id);
          if (!member) return false;
          const style = useStoredSizes ? member.style : getDesktopLayoutStyle(member);
          return elementLeft >= style.position.x + style.width - 8 || elementRight <= style.position.x + 8 || elementTop >= style.position.y + style.height - 8 || elementBottom <= style.position.y + 8;
        });
        if ((overlapsRow || closeToRowTop) && separateFromEveryMember) {
          current.ids.push(element.id);
          const nextTop = Math.min(current.top, elementTop);
          const nextBottom = Math.max(rowBottom, elementBottom);
          current.left = Math.min(current.left, elementLeft);
          current.right = Math.max(current.right, elementRight);
          current.top = nextTop;
          current.height = nextBottom - nextTop;
          return;
        }
      }
      rows.push({
        ids: [element.id],
        top: elementTop,
        height: elementStyle.height,
        left: elementLeft,
        right: elementRight,
        isTopBanner: isTopBannerElement(element),
        isFullWidthImage: elementIsFullWidthImage
      });
    });
    return rows;
  };
  const applyDesktopRowOrder = (rows, description) => {
    if (rows.length === 0) return;
    const byId = new Map(editorElements.map((element) => [element.id, element]));
    let nextY = rows.some((row) => row.isTopBanner) ? TOP_BANNER_Y : 30;
    const patches = {};
    let previousBelow;
    const rowSpacing = (row, side) => {
      const values = row.ids.map((id) => tidySpacingValue(byId.get(id)?.layoutSpacing?.[side])).filter((value) => value !== void 0);
      return values.length ? Math.max(...values) : void 0;
    };
    rows.forEach((row, index) => {
      const above = rowSpacing(row, "above");
      const rowTop = row.isTopBanner ? TOP_BANNER_Y : index === 0 ? above ?? nextY : nextY + tidySpacingGap(above, previousBelow);
      row.ids.forEach((id) => {
        const element = byId.get(id);
        if (!element) return;
        const isTopBanner = isTopBannerElement(element);
        const layoutStyle = getDesktopLayoutStyle(element);
        patches[id] = {
          ...layoutStyle,
          width: isTopBanner ? canvasSize.width : layoutStyle.width,
          position: {
            ...layoutStyle.position,
            x: isTopBanner ? 0 : element.style.position.x,
            y: isTopBanner ? TOP_BANNER_Y : Math.round(rowTop + (layoutStyle.position.y - row.top))
          }
        };
      });
      previousBelow = rowSpacing(row, "below");
      nextY = rowTop + Math.round(row.height);
    });
    let nextElements = editorElements.map((element) => {
      const style = patches[element.id];
      return style ? { ...element, style } : element;
    });
    if (editorElements.some((item) => item.sectionBackground)) {
      const original = retainSectionSpaces(getDesktopLayerRows(editorElements, true).map((row) => row.ids.map((id) => byId.get(id))), canvasSize.height);
      const retained = new Map(original.flat().map((item) => [item.id, item.layoutSpacing]));
      const measured = rows.map((row) => row.ids.map((id) => {
        const item = byId.get(id);
        return { ...item, layoutSpacing: retained.get(id) ?? item.layoutSpacing, style: getDesktopLayoutStyle(item) };
      }));
      const flow = flowSectionRows(measured, canvasSize.height, { top: 30, isBanner: isTopBannerElement });
      const laidOut = new Map(flow.rows.flat().map((item) => [item.id, item]));
      nextElements = editorElements.map((item) => laidOut.get(item.id) ?? item);
      nextY = flow.bottom;
    }
    if (description === "Tidied email layout" && JSON.stringify(nextElements) === JSON.stringify(editorElements) && nextY <= canvasSize.height && Math.max(0, ...nextElements.map((item) => item.style.position.y + item.style.height + 80)) <= canvasSize.height) return;
    pushHistory("format", description);
    setEditorElements(nextElements);
    ensureCanvasFits(nextElements);
    if (editorElements.some((item) => item.sectionBackground)) setCanvasSize((previous) => ({ ...previous, height: Math.max(previous.height, Math.ceil(nextY)) }));
    const trailingSpace = previousBelow;
    if (trailingSpace !== void 0) setCanvasSize((prev) => ({ ...prev, height: Math.max(prev.height, Math.ceil(nextY + trailingSpace + 60)) }));
  };
  const moveDesktopLayer = (elementId, direction) => {
    const rows = getDesktopLayerRows();
    const index = rows.findIndex((row) => row.ids.includes(elementId));
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= rows.length) return;
    const element = editorElements.find((candidate) => candidate.id === elementId);
    if (element && isTopBannerElement(element)) return;
    if (direction < 0 && rows[nextIndex]?.isTopBanner) return;
    const nextRows = [...rows];
    const [moved] = nextRows.splice(index, 1);
    nextRows.splice(nextIndex, 0, moved);
    setSelectedElement(elementId);
    setSelectedIds([elementId]);
    applyDesktopRowOrder(nextRows, "Reordered desktop layout");
  };
  const getMovedSelectionRowOrder = (rows, direction) => {
    if (selectedIds.length < 2) return null;
    const selectedSet = new Set(selectedIds);
    const selectedIndexes = rows.map((row, index) => row.ids.some((id) => selectedSet.has(id)) ? index : -1).filter((index) => index >= 0);
    if (selectedIndexes.length === 0) return null;
    const movingRows = rows.filter((_, index) => selectedIndexes.includes(index));
    if (movingRows.some((row) => row.isTopBanner)) return null;
    const firstIndex = Math.min(...selectedIndexes);
    const lastIndex = Math.max(...selectedIndexes);
    const targetIndex = direction < 0 ? rows.slice(0, firstIndex).map((_, index) => index).reverse().find((index) => !selectedIndexes.includes(index)) : rows.slice(lastIndex + 1).map((_, offset) => lastIndex + 1 + offset).find((index) => !selectedIndexes.includes(index));
    if (targetIndex === void 0) return null;
    if (direction < 0 && rows[targetIndex]?.isTopBanner) return null;
    const targetRow = rows[targetIndex];
    const remainingRows = rows.filter((_, index) => !selectedIndexes.includes(index));
    const targetRemainingIndex = remainingRows.indexOf(targetRow);
    if (targetRemainingIndex < 0) return null;
    const insertIndex = direction < 0 ? targetRemainingIndex : targetRemainingIndex + 1;
    return [...remainingRows.slice(0, insertIndex), ...movingRows, ...remainingRows.slice(insertIndex)];
  };
  const getMovedSelectionMobileOrder = (orderedIds, direction) => {
    if (selectedIds.length < 2) return null;
    const selectedSet = new Set(selectedIds);
    const selectedIndexes = orderedIds.map((id, index) => selectedSet.has(id) ? index : -1).filter((index) => index >= 0);
    if (selectedIndexes.length === 0) return null;
    const selectedElementsForView = editorElements.filter((element) => selectedSet.has(element.id));
    if (selectedElementsForView.some(isTopBannerElement)) return null;
    const firstIndex = Math.min(...selectedIndexes);
    const lastIndex = Math.max(...selectedIndexes);
    const targetIndex = direction < 0 ? orderedIds.slice(0, firstIndex).map((_, index) => index).reverse().find((index) => !selectedIndexes.includes(index)) : orderedIds.slice(lastIndex + 1).map((_, offset) => lastIndex + 1 + offset).find((index) => !selectedIndexes.includes(index));
    if (targetIndex === void 0) return null;
    const targetElement = editorElements.find((element) => element.id === orderedIds[targetIndex]);
    if (direction < 0 && targetElement && isTopBannerElement(targetElement)) return null;
    const movingIds = orderedIds.filter((id) => selectedSet.has(id));
    const remainingIds = orderedIds.filter((id) => !selectedSet.has(id));
    const targetRemainingIndex = remainingIds.indexOf(orderedIds[targetIndex]);
    if (targetRemainingIndex < 0) return null;
    const insertIndex = direction < 0 ? targetRemainingIndex : targetRemainingIndex + 1;
    return [...remainingIds.slice(0, insertIndex), ...movingIds, ...remainingIds.slice(insertIndex)];
  };
  const canMoveSelectionLayer = (direction, view = activeEditorView) => {
    if (selectedIds.length < 2) return false;
    if (view === "mobile") {
      return !!getMovedSelectionMobileOrder(
        getMobileSortedElements().map((element) => element.id),
        direction
      );
    }
    return !!getMovedSelectionRowOrder(getDesktopLayerRows(), direction);
  };
  const moveSelectionLayer = (direction) => {
    if (selectedIds.length < 2) return;
    const nextSelectedElement = selectedElement && selectedIds.includes(selectedElement) ? selectedElement : selectedIds[0];
    if (activeEditorView === "mobile") {
      const nextOrder = getMovedSelectionMobileOrder(
        getMobileSortedElements().map((element) => element.id),
        direction
      );
      if (!nextOrder) return;
      setSelectedElement(nextSelectedElement || null);
      setSelectedIds(selectedIds);
      applyMobileFlowOrder(nextOrder, direction < 0 ? "Moved selected items up" : "Moved selected items down");
      return;
    }
    const nextRows = getMovedSelectionRowOrder(getDesktopLayerRows(), direction);
    if (!nextRows) return;
    setSelectedElement(nextSelectedElement || null);
    setSelectedIds(selectedIds);
    applyDesktopRowOrder(nextRows, direction < 0 ? "Moved selected items up" : "Moved selected items down");
  };
  const moveMobileLayer = (elementId, direction) => {
    const orderedIds = getMobileSortedElements().map((element2) => element2.id);
    const index = orderedIds.indexOf(elementId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= orderedIds.length) return;
    const element = editorElements.find((candidate) => candidate.id === elementId);
    const nextElement = editorElements.find((candidate) => candidate.id === orderedIds[nextIndex]);
    if (element && isTopBannerElement(element)) return;
    if (direction < 0 && nextElement && isTopBannerElement(nextElement)) return;
    const nextOrder = [...orderedIds];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(nextIndex, 0, moved);
    setSelectedElement(elementId);
    setSelectedIds([elementId]);
    applyMobileFlowOrder(nextOrder, "Reordered mobile layout");
  };
  const getMobileLayerLabel = (element) => {
    const raw = element.type === "text" || element.type === "heading" || element.type === "button" ? element.content || element.type : element.type;
    const label = raw.replace(/\s+/g, " ").trim();
    return label.length > 32 ? `${label.slice(0, 32)}...` : label;
  };
  const getLayerLabel = getMobileLayerLabel;
  const updateExtensionElement = (id, patch) => {
    const original = editorElements.find((item) => item.id === id);
    if (!original) return;
    const resolved = activeEditorView === "mobile" ? getElementForView(original, "mobile") : original;
    updateElementInActiveView(id, mergeEditorExtensionPatch(resolved, patch));
  };
  const insertExtensionElement = (input) => {
    if (input.type !== "graphic" && input.type !== "video") return;
    const width = Math.max(1, Math.min(canvasSize.width, input.style.width));
    const height = Math.max(1, input.style.height * width / Math.max(1, input.style.width));
    const desktopPosition = { ...getNextElementPosition(input.type === "video" ? "video" : "image"), x: (canvasSize.width - width) / 2 };
    const mobileWidth = Math.min(MOBILE_EMAIL_SAFE_WIDTH - 32, width);
    const mobileHeight = height * mobileWidth / width;
    const mobilePosition = getNextMobileElementPosition(mobileWidth);
    const base = JSON.parse(JSON.stringify({ ...input, id: generateId(), style: { ...input.style, width, height, position: desktopPosition } }));
    let element = withInitialMobileLayout(base, mobilePosition, mobileWidth, mobileHeight);
    if (activeEditorView === "desktop") {
      const phone = getElementForView(element, "mobile");
      element = freezeMobileEmailElement(element, { ...phone, style: { ...phone.style, position: mobilePosition, width: mobileWidth, height: mobileHeight } });
    }
    pushHistory("insert", `Inserted ${element.type}`);
    const desktopShift = activeEditorView === "mobile" ? editorElements : shiftElementsForInsert(editorElements, desktopPosition.y, height);
    const shifted = shiftMobileElementsForInsert(desktopShift, mobilePosition.y, mobileHeight);
    const next = [...shifted, element];
    setEditorElements(next);
    ensureCanvasFits(next);
    ensureMobileCanvasFits(next);
    setSelectedElement(element.id);
    setSelectedIds([element.id]);
  };
  const closePreparedPreview = () => {
    previewPreparationRef.current++;
    setPreviewWidth(null);
    setPreviewMode(false);
  };
  const preparationContext = () => ({
    canvasSettings: currentCanvasSettings(),
    resolveMobileElement: (element) => getElementForView(mobileInitialized ? element : copyDesktopEmailElementToMobile(element, canvasSize.width), "mobile")
  });
  const renderVideoExtensionProperties = (element) => elementExtensions?.video?.renderProperties({
    element: activeEditorView === "mobile" ? getElementForView(element, "mobile") : element,
    view: activeEditorView,
    update: (patch) => updateExtensionElement(element.id, patch)
  });
  const renderElementDeleteControl = (element) => /* @__PURE__ */ jsxs4("div", { className: "mt-3", children: [
    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Element Actions" }),
    /* @__PURE__ */ jsxs4(
      "button",
      {
        type: "button",
        onMouseDown: handlePanelMouseDown,
        onClick: () => deleteSelected([element.id]),
        className: "inline-flex w-full items-center justify-center gap-2 rounded-md border border-red-300 px-3 py-2 text-sm text-red-600 hover:bg-red-50",
        children: [
          /* @__PURE__ */ jsx6(Trash2, { className: "h-4 w-4" }),
          "Delete Element"
        ]
      }
    )
  ] });
  const renderActiveElementAlignment = (element) => {
    const resolved = getElementForView(element, activeEditorView);
    const canvas = { width: activeEditorView === "mobile" ? MOBILE_EMAIL_SAFE_WIDTH : canvasSize.width, height: activeEditorView === "mobile" ? mobileCanvasHeight : canvasSize.height };
    const candidates = getVisibleElementsForView(activeEditorView).filter((item) => item.id !== element.id);
    const sections = activeEditorView === "mobile" ? [...getSectionBackgroundBands(getMobileSortedElements().map((item) => [getElementForView(item, "mobile")]), canvas.height).map((band) => ({ x: 0, y: band.top, width: canvas.width, height: band.height })), ...getBackgroundBands("mobile").map((band) => ({ x: 0, y: band.top, width: canvas.width, height: band.height }))] : [];
    const section = sections.filter((band) => resolved.style.position.y + resolved.style.height / 2 >= band.y && resolved.style.position.y + resolved.style.height / 2 <= band.y + band.height).sort((a, b) => a.height - b.height)[0];
    const other = candidates.find((item) => item.id === alignmentTarget);
    const target = activeEditorView === "mobile" ? alignmentTarget === "section" ? section : other ? { ...other.style.position, width: other.style.width, height: other.style.height } : void 0 : void 0;
    const apply = (action) => {
      const patch = alignEmailElement(resolved, canvas, action, target);
      if (activeEditorView === "mobile") updateMobileElement(element.id, patch);
      else updateElement(element.id, patch);
    };
    return /* @__PURE__ */ jsxs4("div", { className: "mt-3 space-y-2", "data-element-alignment": activeEditorView, children: [
      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700", children: "Edge Alignment" }),
      activeEditorView === "mobile" && /* @__PURE__ */ jsxs4("label", { className: "block text-sm", children: [
        "Align to",
        /* @__PURE__ */ jsxs4("select", { "aria-label": "Align to", value: alignmentTarget === "section" && !section ? "canvas" : alignmentTarget, onChange: (event) => setAlignmentTarget(event.target.value), className: "mt-1 w-full border border-gray-300 rounded px-2 py-2", children: [
          /* @__PURE__ */ jsx6("option", { value: "canvas", children: "Whole email" }),
          section && /* @__PURE__ */ jsx6("option", { value: "section", children: "Current section" }),
          candidates.map((item) => /* @__PURE__ */ jsx6("option", { value: item.id, children: item.type === "background" ? "Background section" : item.type === "image" ? "Image" : item.type === "video" ? "Video" : item.content?.replace(/<[^>]*>/g, "").slice(0, 60) || item.type }, item.id))
        ] })
      ] }),
      /* @__PURE__ */ jsx6("div", { className: "grid grid-cols-3 gap-1", children: ["left", "center", "right", "top", "middle", "bottom"].map((action) => /* @__PURE__ */ jsx6("button", { type: "button", "aria-label": `${activeEditorView} align ${action}`, onMouseDown: handlePanelMouseDown, onClick: () => apply(action), className: "rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50", children: action[0].toUpperCase() + action.slice(1) }, action)) }),
      /* @__PURE__ */ jsx6("div", { className: "grid grid-cols-2 gap-1", children: ["full-width", "full-height"].map((action) => /* @__PURE__ */ jsx6("button", { type: "button", "aria-label": `${activeEditorView} ${action}`, onMouseDown: handlePanelMouseDown, onClick: () => apply(action), className: "rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50", children: action === "full-width" ? "Full Width" : "Full Height" }, action)) })
    ] });
  };
  const renderGraphicExtensionProperties = (element) => {
    const resolved = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    const style = resolved.style;
    const limit = activeEditorView === "mobile" ? MOBILE_EMAIL_SAFE_WIDTH : canvasSize.width;
    return /* @__PURE__ */ jsxs4("div", { className: "space-y-3", "data-graphic-properties": "true", children: [
      renderVisibilityControls(element),
      renderSectionBackgroundControls(element),
      renderLayoutSpacingControls(element),
      /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
        ["width", "height"].map((key) => /* @__PURE__ */ jsxs4("label", { className: "text-sm", children: [
          key === "width" ? "Width" : "Height",
          /* @__PURE__ */ jsx6(
            "input",
            {
              "aria-label": `Graphic ${key}`,
              type: "number",
              min: 1,
              value: Math.round(style[key]),
              onChange: (event) => {
                if (event.target.value === "") return;
                const number = Number(event.target.value);
                if (!Number.isFinite(number)) return;
                const value = Math.max(1, number);
                updateExtensionElement(element.id, { style: { [key]: key === "width" ? Math.min(limit, value) : value } });
              },
              className: "mt-1 w-full rounded border border-gray-300 px-2 py-1"
            }
          )
        ] }, key)),
        ["x", "y"].map((key) => /* @__PURE__ */ jsxs4("label", { className: "text-sm", children: [
          key.toUpperCase(),
          " Position",
          /* @__PURE__ */ jsx6(
            "input",
            {
              "aria-label": `Graphic ${key} position`,
              type: "number",
              min: 0,
              value: Math.round(style.position[key]),
              onChange: (event) => {
                if (event.target.value === "") return;
                const value = Number(event.target.value);
                if (!Number.isFinite(value)) return;
                updateExtensionElement(element.id, { style: { position: { [key]: Math.max(0, value) } } });
              },
              className: "mt-1 w-full rounded border border-gray-300 px-2 py-1"
            }
          )
        ] }, key))
      ] }),
      elementExtensions?.graphic?.renderProperties({ element: resolved, view: activeEditorView, update: (patch) => updateExtensionElement(element.id, patch) })
    ] });
  };
  const openPreparedPreview = async (width) => {
    if (previewMode && width) {
      setPreviewWidth(width);
      revealDesign?.();
      return;
    }
    if (previewMode) {
      closePreparedPreview();
      return;
    }
    const request = ++previewPreparationRef.current;
    const snapshot = latestTemplateSnapshotRef.current;
    try {
      const source = prepareElements ? await prepareElements(JSON.parse(JSON.stringify(editorElements)), "preview", preparationContext()) : editorElements;
      if (!editorMountedRef.current || request !== previewPreparationRef.current || latestTemplateSnapshotRef.current !== snapshot) return;
      const message = await preparePreview(buildTemplateData(source));
      if (!editorMountedRef.current || request !== previewPreparationRef.current || latestTemplateSnapshotRef.current !== snapshot) return;
      setInboxMode("normal");
      setPreparedPreview({ snapshot, html: message.html, subject: message.subject });
      setPreviewWidth(width ?? null);
      setPreviewMode(true);
      revealDesign?.();
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "Could not prepare the email preview.");
    }
  };
  const symbolViewIsMobile = activeEditorView === "mobile";
  const applySymbol = async (symbol, color, placement, replaceId) => {
    if (uploadingImageRef.current || loadingTemplate || saveInFlight.current) throw new Error("Wait for the current save or image upload to finish.");
    const view = activeEditorView;
    const snapshot = latestTemplateSnapshotRef.current;
    const anchor = editorElements.find((item) => item.id === selectedElement);
    const size = 40;
    const anchorStyle = anchor ? getDesktopLayoutStyle(anchor) : void 0;
    const alignedAnchor = anchor && anchorStyle && (anchor.type === "text" || anchor.type === "heading") ? { ...anchorStyle, height: Math.min(anchorStyle.height, measureAutoHeight(anchor.content, anchorStyle, anchor.type)) } : anchorStyle;
    const desktopPosition = symbolPosition(alignedAnchor, view === "mobile" ? "below" : placement, canvasSize.width, getNextElementPosition("image").y, size);
    const phonePosition = getNextMobileElementPosition(size);
    const isCurrent = () => editorMountedRef.current && activeEditorViewRef.current === view && latestTemplateSnapshotRef.current === snapshot;
    uploadingImageRef.current = true;
    setUploadingImage(true);
    try {
      const file = await rasterizeSymbol(symbol, color);
      if (!isCurrent()) throw new Error("The design changed. Choose Add symbol or Apply symbol again.");
      const image = await uploadEmailImage(file);
      if (!/^https:\/\//i.test(image.url)) throw new Error("The symbol upload did not return a secure image address.");
      if (!isCurrent()) throw new Error("The design changed. Choose Add symbol or Apply symbol again.");
      const graphicData = { kind: "email-symbol", symbol, color, rasterUrl: image.url };
      if (replaceId) {
        const existing = editorElementsRef.current.find((item) => item.id === replaceId);
        if (!existing || !savedSymbol(getElementForView(existing, view))) throw new Error("Select the symbol again before changing it.");
        if (view === "mobile") updateMobileElement(replaceId, { content: image.url, graphicData });
        else updateElement(replaceId, { content: image.url, graphicData });
        return;
      }
      const base = {
        id: generateId(),
        type: "image",
        content: image.url,
        graphicData,
        imageAspectRatioLinked: true,
        imageAspectRatio: 1,
        visibility: { desktop: view === "desktop", mobile: true },
        style: { position: desktopPosition, width: size, height: size }
      };
      const element = freezeMobileEmailElement(base, { ...base, style: { ...base.style, position: phonePosition } });
      pushHistory("insert", "Inserted symbol");
      mobileFollowsDesktopRef.current = false;
      setMobileFollowsDesktop(false);
      let desktop = view === "desktop" && placement === "below" ? shiftElementsForInsert(editorElements, desktopPosition.y, size) : editorElements;
      if (view === "desktop" && placement === "below" && anchor && anchor.sectionBackground?.endId === anchor.id) desktop = desktop.map((item) => item.id === anchor.id ? { ...item, sectionBackground: { ...item.sectionBackground, endId: element.id } } : item);
      const phoneShifted = shiftMobileElementsForInsert(desktop, phonePosition.y, size);
      const phoneRows = phoneShifted.map((item) => {
        if (item.id !== anchor?.id || !isElementVisibleInView(item, "mobile")) return item;
        const phone = getElementForView(item, "mobile");
        return phone.sectionBackground?.endId === item.id ? freezeMobileEmailElement(item, { ...phone, sectionBackground: { ...phone.sectionBackground, endId: element.id } }) : item;
      });
      const next = [...phoneRows, element];
      setEditorElements(next);
      ensureCanvasFits(next);
      ensureMobileCanvasFits(next);
      setSelectedElement(element.id);
      setSelectedIds([element.id]);
      setPropertiesCollapsed(false);
    } finally {
      uploadingImageRef.current = false;
      setUploadingImage(false);
    }
  };
  const renderSymbolControls = (element) => {
    const symbol = savedSymbol(getElementForView(element, activeEditorView));
    return symbol ? /* @__PURE__ */ jsx6(EmailSymbolPicker, { initial: symbol, replacing: true, mobile: activeEditorView === "mobile", onApply: (id, color, placement) => applySymbol(id, color, placement, element.id) }, element.id + activeEditorView) : null;
  };
  const renderSymbolLibrary = () => {
    const selected = editorElements.find((item) => item.id === selectedElement);
    return selected && savedSymbol(getElementForView(selected, activeEditorView)) ? renderSymbolControls(selected) : /* @__PURE__ */ jsx6(EmailSymbolPicker, { mobile: symbolViewIsMobile, onApply: applySymbol });
  };
  const addElement = (type) => {
    pushHistory("insert", `Inserted ${type}`);
    const desktopPosition = getNextElementPosition(type);
    const desktopWidth = Math.min(canvasSize.width, type === "divider" ? 500 : type === "button" ? 200 : type === "video" ? 510 : 470);
    const desktopHeight = type === "text" ? 120 : type === "heading" ? 50 : type === "divider" ? 2 : type === "button" ? 40 : type === "video" ? 287 : 200;
    const mobileWidth = type === "divider" ? MOBILE_EMAIL_SAFE_WIDTH - 32 : type === "button" ? 200 : type === "video" ? MOBILE_EMAIL_SAFE_WIDTH - 32 : type === "image" ? MOBILE_EMAIL_SAFE_WIDTH - 32 : MOBILE_EMAIL_SAFE_WIDTH - 32;
    const mobileHeight = type === "text" ? 120 : type === "heading" ? 50 : type === "divider" ? 2 : type === "button" ? 40 : type === "video" ? Math.round(mobileWidth * 9 / 16) : 200;
    const mobilePosition = getNextMobileElementPosition(mobileWidth);
    const baseElement = {
      id: Date.now().toString(),
      type,
      content: getDefaultContent(type),
      manualHeight: type === "text" || type === "heading" ? false : void 0,
      headingLevel: type === "heading" ? 1 : void 0,
      buttonData: type === "button" ? { url: "", openInNewTab: true } : void 0,
      videoData: type === "video" ? { platform: "custom", url: "", aspectRatioLinked: true } : void 0,
      style: {
        position: desktopPosition,
        width: desktopWidth,
        height: desktopHeight,
        fontSize: editorDefaultFontSize(type, "desktop", 1, host) ?? (type === "text" ? 16 : type === "heading" ? 32 : void 0),
        fontWeight: type === "text" ? "normal" : type === "heading" || type === "button" && host?.textSizes ? "bold" : void 0,
        fontFamily: type === "text" || type === "heading" ? "Arial, sans-serif" : void 0,
        fontStyle: type === "text" || type === "heading" ? "normal" : void 0,
        textDecoration: type === "text" || type === "heading" ? "none" : void 0,
        color: type === "text" || type === "heading" ? "#000000" : type === "button" ? "#ffffff" : void 0,
        backgroundColor: type === "button" ? "#267245" : type === "divider" ? "#e5e7eb" : type === "text" ? "transparent" : void 0,
        padding: type === "text" || type === "button" ? 10 : type === "heading" ? 0 : void 0,
        paddingY: type === "text" || type === "heading" ? TIGHT_TEXT_BOX_VERTICAL_PADDING : void 0,
        borderRadius: type === "button" ? 6 : void 0,
        textAlign: type === "text" ? "left" : type === "heading" ? "center" : void 0
      }
    };
    let initialMobileHeight = mobileHeight;
    if (type === "text" || type === "heading") {
      const measuredDesktopHeight = measureAutoHeight(baseElement.content, baseElement.style, type);
      baseElement.style.height = resolveTextBoxHeight({
        currentHeight: baseElement.style.height,
        measuredHeight: measuredDesktopHeight,
        manualHeight: false,
        minHeight: getMinResizeSizeForType(type)
      });
      const measuredMobileHeight = measureAutoHeight(
        baseElement.content,
        { ...baseElement.style, width: mobileWidth },
        type
      );
      initialMobileHeight = resolveTextBoxHeight({
        currentHeight: mobileHeight,
        measuredHeight: measuredMobileHeight,
        manualHeight: false,
        minHeight: getMinResizeSizeForType(type)
      });
    }
    const newElement = withInitialMobileLayout(baseElement, mobilePosition, mobileWidth, initialMobileHeight);
    const shiftedDesktop = activeEditorView === "mobile" ? editorElements : shiftElementsForInsert(editorElements, desktopPosition.y, newElement.style.height);
    const shiftedBoth = activeEditorView === "desktop" && mobileFollowsDesktopRef.current ? shiftedDesktop : shiftMobileElementsForInsert(shiftedDesktop, mobilePosition.y, newElement.mobile?.style?.height ?? initialMobileHeight);
    const nextElements = [...shiftedBoth, newElement];
    setEditorElements(nextElements);
    ensureCanvasFits(nextElements);
    ensureMobileCanvasFits(nextElements);
    setSelectedElement(newElement.id);
    setSelectedIds([newElement.id]);
    if (type === "button" || type === "video") {
      setPropertiesCollapsed(false);
    }
    if (type === "text" || type === "heading" || type === "button") {
      setTimeout(() => {
        startEditingText(newElement.id);
      }, 10);
    }
  };
  const addTwoVideoRow = (videoUrls = []) => {
    pushHistory("insert", "Inserted two video thumbnails");
    const rowGap = 20;
    const sidePadding = 40;
    const videoWidth = Math.floor((canvasSize.width - sidePadding - rowGap) / 2);
    const videoHeight = Math.round(videoWidth * 9 / 16);
    const totalWidth = videoWidth * 2 + rowGap;
    const startX = Math.max(0, Math.round((canvasSize.width - totalWidth) / 2));
    const position = getNextElementPosition("video");
    const rowY = position.y;
    const mobileVideoWidth = MOBILE_EMAIL_SAFE_WIDTH - 32;
    const mobileVideoHeight = Math.round(mobileVideoWidth * 9 / 16);
    const firstMobilePosition = getNextMobileElementPosition(mobileVideoWidth);
    const secondMobilePosition = {
      x: firstMobilePosition.x,
      y: firstMobilePosition.y + mobileVideoHeight + 20
    };
    const first = withInitialMobileLayout(createVideoElement(startX, rowY, videoWidth, videoUrls[0] || ""), firstMobilePosition, mobileVideoWidth, mobileVideoHeight);
    const second = withInitialMobileLayout(createVideoElement(startX + videoWidth + rowGap, rowY, videoWidth, videoUrls[1] || ""), secondMobilePosition, mobileVideoWidth, mobileVideoHeight);
    const shiftedDesktop = activeEditorView === "mobile" ? editorElements : shiftElementsForInsert(editorElements, rowY, videoHeight);
    const shiftedBoth = activeEditorView === "desktop" && mobileFollowsDesktopRef.current ? shiftedDesktop : shiftMobileElementsForInsert(shiftedDesktop, firstMobilePosition.y, mobileVideoHeight * 2 + 20);
    const nextElements = [...shiftedBoth, first, second];
    setEditorElements(nextElements);
    ensureCanvasFits(nextElements);
    ensureMobileCanvasFits(nextElements);
    setSelectedElement(first.id);
    setSelectedIds([first.id, second.id]);
    setPropertiesCollapsed(false);
  };
  const addTwoImageRow = () => {
    pushHistory("insert", "Inserted two images");
    const rowGap = 20;
    const sidePadding = 40;
    const imageWidth = Math.floor((canvasSize.width - sidePadding - rowGap) / 2);
    const imageHeight = Math.round(imageWidth * 0.65);
    const totalWidth = imageWidth * 2 + rowGap;
    const startX = Math.max(0, Math.round((canvasSize.width - totalWidth) / 2));
    const position = getNextElementPosition("image");
    const rowY = position.y;
    const mobileImageWidth = MOBILE_EMAIL_SAFE_WIDTH - 32;
    const mobileImageHeight = Math.round(mobileImageWidth * 0.65);
    const firstMobilePosition = getNextMobileElementPosition(mobileImageWidth);
    const secondMobilePosition = {
      x: firstMobilePosition.x,
      y: firstMobilePosition.y + mobileImageHeight + 20
    };
    const makeImage = (x) => ({
      id: generateId(),
      type: "image",
      content: "",
      style: {
        position: { x, y: rowY },
        width: imageWidth,
        height: imageHeight
      }
    });
    const first = withInitialMobileLayout(makeImage(startX), firstMobilePosition, mobileImageWidth, mobileImageHeight);
    const second = withInitialMobileLayout(makeImage(startX + imageWidth + rowGap), secondMobilePosition, mobileImageWidth, mobileImageHeight);
    const shiftedDesktop = activeEditorView === "mobile" ? editorElements : shiftElementsForInsert(editorElements, rowY, imageHeight);
    const shiftedBoth = activeEditorView === "desktop" && mobileFollowsDesktopRef.current ? shiftedDesktop : shiftMobileElementsForInsert(shiftedDesktop, firstMobilePosition.y, mobileImageHeight * 2 + 20);
    const nextElements = [...shiftedBoth, first, second];
    setEditorElements(nextElements);
    ensureCanvasFits(nextElements);
    ensureMobileCanvasFits(nextElements);
    setSelectedElement(first.id);
    setSelectedIds([first.id, second.id]);
    setPropertiesCollapsed(false);
  };
  const guardPromptedEdit = () => {
    const snapshot = latestTemplateSnapshotRef.current, view = activeEditorView;
    return () => {
      if (!editorMountedRef.current) return false;
      if (latestTemplateSnapshotRef.current === snapshot && activeEditorViewRef.current === view) return true;
      showMessage("The template changed while this question was open. Please try the action again; your latest edits have been kept.");
      return false;
    };
  };
  const addPromptedYoutubeRow = async () => {
    const canApply = guardPromptedEdit();
    const firstUrl = await askInline("First YouTube video URL", DEFAULT_OUTREACH_VIDEO_URLS[0]);
    if (firstUrl === null || !canApply()) return;
    const secondUrl = await askInline("Second YouTube video URL", DEFAULT_OUTREACH_VIDEO_URLS[1]);
    if (secondUrl === null || !canApply()) return;
    addTwoVideoRow([firstUrl.trim(), secondUrl.trim()]);
  };
  const addOutreachVideoLayout = async () => {
    const canApply = guardPromptedEdit();
    const firstUrl = await askInline("First YouTube video URL", DEFAULT_OUTREACH_VIDEO_URLS[0]);
    if (firstUrl === null || !canApply()) return;
    const secondUrl = await askInline("Second YouTube video URL", DEFAULT_OUTREACH_VIDEO_URLS[1]);
    if (secondUrl === null || !canApply()) return;
    pushHistory("insert", "Inserted outreach video email layout");
    const rowGap = 20;
    const sidePadding = 40;
    const videoWidth = Math.floor((canvasSize.width - sidePadding - rowGap) / 2);
    const videoHeight = Math.round(videoWidth * 9 / 16);
    const textX = Math.round((canvasSize.width - 470) / 2);
    const position = getNextElementPosition("text");
    const intro = createTextElement(textX, position.y, PLACEHOLDER_TEXT, 120);
    const videoY = intro.style.position.y + intro.style.height + 20;
    const totalWidth = videoWidth * 2 + rowGap;
    const startX = Math.max(0, Math.round((canvasSize.width - totalWidth) / 2));
    const mobileTextWidth = MOBILE_EMAIL_SAFE_WIDTH - 32;
    const mobileVideoWidth = MOBILE_EMAIL_SAFE_WIDTH - 32;
    const mobileVideoHeight = Math.round(mobileVideoWidth * 9 / 16);
    const mobileStartPosition = getNextMobileElementPosition(mobileTextWidth);
    const introMobilePosition = mobileStartPosition;
    const firstVideoMobilePosition = {
      x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - mobileVideoWidth) / 2)),
      y: introMobilePosition.y + intro.style.height + 20
    };
    const secondVideoMobilePosition = {
      x: firstVideoMobilePosition.x,
      y: firstVideoMobilePosition.y + mobileVideoHeight + 20
    };
    const closingMobilePosition = {
      x: introMobilePosition.x,
      y: secondVideoMobilePosition.y + mobileVideoHeight + 20
    };
    const firstVideo = withInitialMobileLayout(createVideoElement(startX, videoY, videoWidth, firstUrl.trim()), firstVideoMobilePosition, mobileVideoWidth, mobileVideoHeight);
    const secondVideo = withInitialMobileLayout(createVideoElement(startX + videoWidth + rowGap, videoY, videoWidth, secondUrl.trim()), secondVideoMobilePosition, mobileVideoWidth, mobileVideoHeight);
    const closing = withInitialMobileLayout(createTextElement(textX, videoY + videoHeight + 20, PLACEHOLDER_TEXT, 120), closingMobilePosition, mobileTextWidth, 120);
    const introWithMobile = withInitialMobileLayout(intro, introMobilePosition, mobileTextWidth, intro.style.height);
    const added = [introWithMobile, firstVideo, secondVideo, closing];
    const shiftedDesktop = activeEditorView === "mobile" ? editorElements : shiftElementsForInsert(editorElements, position.y, intro.style.height + videoHeight + closing.style.height + 40);
    const mobileInsertHeight = intro.style.height + mobileVideoHeight + mobileVideoHeight + closing.style.height + 60;
    const shiftedBoth = activeEditorView === "desktop" && mobileFollowsDesktopRef.current ? shiftedDesktop : shiftMobileElementsForInsert(shiftedDesktop, introMobilePosition.y, mobileInsertHeight);
    const nextElements = [...shiftedBoth, ...added];
    setEditorElements(nextElements);
    ensureCanvasFits(nextElements);
    ensureMobileCanvasFits(nextElements);
    setSelectedElement(introWithMobile.id);
    setSelectedIds([introWithMobile.id]);
    setPropertiesCollapsed(false);
  };
  const getDefaultContent = (type) => {
    switch (type) {
      case "text":
        return PLACEHOLDER_TEXT;
      case "heading":
        return PLACEHOLDER_TEXT;
      case "image":
        return "https://helfi.ai/brands/helfi-300.png";
      case "video":
        return "";
      case "button":
        return "Click Here";
      case "divider":
        return "";
      default:
        return "";
    }
  };
  const updateElement = (id, updates, allowTextResize = false) => {
    const target = editorElements.find((el) => el.id === id);
    if (!target) return;
    const isTextEdit = (target.type === "text" || target.type === "heading") && updates.style?.height !== void 0 && (Object.prototype.hasOwnProperty.call(updates, "content") || Object.prototype.hasOwnProperty.call(updates, "contentHtml"));
    if (isTextEdit && !allowTextResize && target.manualHeight === true) {
      updates = {
        ...updates,
        style: {
          ...target.style,
          ...updates.style,
          height: Math.max(target.style.height, updates.style.height)
        }
      };
    }
    const meta = currentActionRef.current;
    let metaType = meta?.type;
    let metaDesc = meta?.description;
    if (!metaType || !metaDesc) {
      if (updates.style && typeof updates.style === "object") {
        if (Object.prototype.hasOwnProperty.call(updates.style, "textAlign")) {
          metaType = "format";
          metaDesc = `Changed alignment to ${updates.style.textAlign}`;
        } else if (Object.prototype.hasOwnProperty.call(updates.style, "color")) {
          metaType = "format";
          metaDesc = "Changed text color";
        } else if (Object.prototype.hasOwnProperty.call(updates.style, "backgroundColor")) {
          metaType = "format";
          metaDesc = "Changed background color";
        } else if (Object.prototype.hasOwnProperty.call(updates.style, "fontSize")) {
          metaType = "format";
          metaDesc = `Changed font size to ${updates.style.fontSize}`;
        } else if (Object.prototype.hasOwnProperty.call(updates.style, "width") || Object.prototype.hasOwnProperty.call(updates.style, "height")) {
          metaType = "resize";
          metaDesc = `Resized ${target?.type || "element"}`;
        } else if (updates.style.position) {
          metaType = "move";
          metaDesc = `Moved ${target?.type || "element"} to (${updates.style.position.x}, ${updates.style.position.y})`;
        } else if (Object.prototype.hasOwnProperty.call(updates.style, "rotation")) {
          metaType = "rotate";
          metaDesc = `Rotated ${target?.type || "element"}`;
        }
      }
      if (!metaType && Object.prototype.hasOwnProperty.call(updates, "content")) {
        metaType = "update";
        metaDesc = "Edited text";
      }
      metaType = metaType || "update";
      metaDesc = metaDesc || "Update";
    }
    const isAutoHeight = editingTextElement === id && updates.style && Object.prototype.hasOwnProperty.call(updates.style, "height") && !Object.prototype.hasOwnProperty.call(updates, "content");
    if (!isAutoHeight) {
      if (!interactionRef.current.active) {
        pushHistory(metaType, metaDesc, "desktop");
      } else if (interactionRef.current.active && !interactionRef.current.pushed) {
        pushHistory(metaType, metaDesc, "desktop");
        interactionRef.current.pushed = true;
      }
    }
    setEditorElements((prevElements) => {
      const current = prevElements.find((el) => el.id === id);
      if (!current) return prevElements;
      const independent = current.mobile?.independent ? current : freezeMobileEmailElement(current, getElementForView(current, "mobile"));
      const nextElement = { ...independent, ...updates };
      const nextElements = prevElements.map((el) => el.id === id ? nextElement : el);
      const growsWhileEditing = editingTextElement === id && ["text", "heading", "button"].includes(current.type);
      return isTextEdit || growsWhileEditing ? reflowTextGrowth(prevElements, nextElements, id, "desktop") : nextElements;
    });
    if (editingTextElement === id && updates.content !== void 0) {
      setTempTextContent(updates.content);
    }
  };
  const updateElementInActiveView = (id, updates, allowTextResize = false) => {
    if (activeEditorView !== "mobile") {
      updateElement(id, updates, allowTextResize);
      return;
    }
    const baseElement = editorElements.find((el) => el.id === id);
    if (!baseElement) return;
    updateMobileElement(id, {
      ...Object.prototype.hasOwnProperty.call(updates, "content") ? { content: updates.content } : {},
      ...Object.prototype.hasOwnProperty.call(updates, "contentHtml") ? { contentHtml: updates.contentHtml } : {},
      ...Object.prototype.hasOwnProperty.call(updates, "link") ? { link: updates.link ?? null } : {},
      ...Object.prototype.hasOwnProperty.call(updates, "sectionBackground") ? { sectionBackground: updates.sectionBackground ?? null } : {},
      ...updates.buttonData ? { buttonData: updates.buttonData } : {},
      ...updates.videoData ? { videoData: updates.videoData } : {},
      ...updates.graphicData ? { graphicData: updates.graphicData } : {},
      ...updates.headingLevel ? { headingLevel: updates.headingLevel } : {},
      ...updates.manualHeight !== void 0 ? { manualHeight: updates.manualHeight } : {},
      ...updates.style ? { style: updates.style } : {}
    }, allowTextResize);
    if (editingTextElement === id && updates.content !== void 0) {
      setTempTextContent(updates.content);
    }
  };
  const commitTextFormattingUpdate = (elementId, updates, description, allowTextResize = false) => {
    const previousSuppress = suppressHistoryRef.current;
    const previousAction = currentActionRef.current;
    suppressHistoryRef.current = false;
    currentActionRef.current = { type: "format", description };
    updateElementInActiveView(elementId, updates, allowTextResize);
    currentActionRef.current = previousAction;
    suppressHistoryRef.current = previousSuppress;
  };
  const handlePanelMouseDown = (e) => {
    toolbarInteractionRef.current = true;
    e.preventDefault();
    e.stopPropagation();
  };
  const handlePanelControlMouseDown = (e) => {
    toolbarInteractionRef.current = true;
    e.stopPropagation();
  };
  const createInsertedImageElement = (imageUrl, naturalWidth, naturalHeight, insertMode = "image", anchorElementId = selectedElement) => {
    const position = getNextElementPosition("image", anchorElementId);
    const safeNaturalWidth = Math.max(MIN_RESIZE_SIZE, Math.round(naturalWidth || canvasSize.width || 600));
    const safeNaturalHeight = Math.max(MIN_RESIZE_SIZE, Math.round(naturalHeight || 200));
    const aspectRatio = safeNaturalWidth / Math.max(1, safeNaturalHeight);
    const normalMaxWidth = Math.max(MIN_RESIZE_SIZE, Math.min(NORMAL_IMAGE_MAX_WIDTH, canvasSize.width - 40));
    const normalWidth = Math.min(normalMaxWidth, safeNaturalWidth);
    const normalHeight = Math.max(MIN_RESIZE_SIZE, Math.round(normalWidth / Math.max(0.01, aspectRatio)));
    const bannerHeight = Math.max(MIN_RESIZE_SIZE, Math.round(canvasSize.width / Math.max(0.01, aspectRatio)));
    const isBanner = insertMode === "banner";
    return {
      id: Date.now().toString(),
      type: "image",
      content: imageUrl,
      fullWidth: isBanner,
      fullWidthOriginal: isBanner ? {
        width: normalWidth,
        height: normalHeight,
        x: Math.round((canvasSize.width - normalWidth) / 2)
      } : void 0,
      style: {
        position: {
          x: isBanner ? 0 : Math.round((canvasSize.width - normalWidth) / 2),
          y: position.y
        },
        width: isBanner ? canvasSize.width : normalWidth,
        height: isBanner ? bannerHeight : normalHeight
      }
    };
  };
  const isTopBannerElement = (element) => element.type === "image" && (!!element.fullWidth || element.style.position.x <= 2 && element.style.width >= canvasSize.width - 4) && element.style.position.y <= 30;
  const isFullWidthImageElement = (element) => element.type === "image" && (!!element.fullWidth || element.style.position.x <= 2 && element.style.width >= canvasSize.width - 4);
  const fitMobileImageHeightFromNaturalSize = (elementId, naturalWidth, naturalHeight) => {
    if (!naturalWidth || !naturalHeight) return;
    setEditorElements(
      (prevElements) => prevElements.map((element) => {
        if (element.id !== elementId || element.type !== "image") return element;
        const mobile = element.mobile;
        const isMobileFullWidth = mobile?.fullWidth ?? element.fullWidth;
        const mobileSrc = mobile?.content;
        if (!isMobileFullWidth || !mobileSrc) return element;
        const fallbackStyle = getMobileFallbackStyle(element);
        const mobileStyle = mobile?.style || {};
        const currentStyle = {
          ...fallbackStyle,
          ...mobileStyle,
          position: {
            ...fallbackStyle.position,
            ...mobileStyle.position || {}
          }
        };
        const width = Math.max(MIN_RESIZE_SIZE, Math.min(MOBILE_EMAIL_SAFE_WIDTH, Math.round(currentStyle.width || MOBILE_EMAIL_SAFE_WIDTH)));
        const height = getFittedImageHeight(naturalWidth, naturalHeight, width);
        if (Math.abs(Math.round(currentStyle.height || 0) - height) <= 2) return element;
        return {
          ...element,
          mobile: {
            ...mobile,
            fullWidth: true,
            style: {
              ...mobileStyle || {},
              width,
              height,
              position: {
                ...mobileStyle.position || {},
                x: 0,
                y: isTopBannerElement(element) ? TOP_BANNER_Y : currentStyle.position?.y || 0
              }
            }
          }
        };
      })
    );
  };
  const resizeExistingImageElement = (targetId, imageUrl, naturalWidth, naturalHeight, insertMode) => {
    setEditorElements((prevElements) => {
      const current = prevElements.find((element) => element.id === targetId);
      if (!current) return prevElements;
      const shouldBeBanner = insertMode === "banner" || !!current.fullWidth;
      const shouldNormalizeTopBanner = shouldBeBanner && isTopBannerElement(current);
      const safeNaturalWidth = Math.max(MIN_RESIZE_SIZE, Math.round(naturalWidth || current.style.width || canvasSize.width));
      const safeNaturalHeight = Math.max(MIN_RESIZE_SIZE, Math.round(naturalHeight || current.style.height || 200));
      const aspectRatio = safeNaturalWidth / Math.max(1, safeNaturalHeight);
      const nextWidth = shouldBeBanner ? canvasSize.width : current.style.width;
      const nextHeight = shouldBeBanner ? Math.max(MIN_RESIZE_SIZE, Math.round(canvasSize.width / Math.max(0.01, aspectRatio))) : current.style.height;
      const nextX = shouldBeBanner ? 0 : current.style.position.x;
      const nextY = shouldNormalizeTopBanner ? TOP_BANNER_Y : current.style.position.y;
      const oldBottom = current.style.position.y + current.style.height;
      const deltaY = nextHeight - current.style.height;
      const nextBottom = nextY + nextHeight;
      const firstBelowY = shouldNormalizeTopBanner ? prevElements.reduce((minY, element) => {
        if (element.id === targetId || element.style.position.y < oldBottom - 1) return minY;
        return Math.min(minY, element.style.position.y);
      }, Number.POSITIVE_INFINITY) : Number.POSITIVE_INFINITY;
      const belowShift = Number.isFinite(firstBelowY) ? nextBottom + BANNER_CONTENT_GAP - firstBelowY : 0;
      return prevElements.map((element) => {
        if (element.id === targetId) {
          return {
            ...element,
            content: imageUrl,
            fullWidth: shouldBeBanner ? true : element.fullWidth,
            fullWidthOriginal: shouldBeBanner ? element.fullWidthOriginal || {
              width: element.style.width,
              height: element.style.height,
              x: element.style.position.x
            } : element.fullWidthOriginal,
            style: {
              ...element.style,
              position: { ...element.style.position, x: nextX, y: nextY },
              width: nextWidth,
              height: nextHeight
            }
          };
        }
        if (shouldNormalizeTopBanner && element.style.position.y >= oldBottom - 1) {
          return {
            ...element,
            style: {
              ...element.style,
              position: {
                ...element.style.position,
                y: Math.max(element.style.position.y + belowShift, nextBottom + BANNER_CONTENT_GAP)
              }
            }
          };
        }
        if (deltaY === 0 || element.style.position.y < oldBottom - 1) return element;
        return {
          ...element,
          style: {
            ...element.style,
            position: {
              ...element.style.position,
              y: Math.max(element.style.position.y + deltaY, nextBottom + 20)
            }
          }
        };
      });
    });
    setSelectedElement(targetId);
    setSelectedIds([targetId]);
  };
  const insertUploadedImageElement = (imageUrl, naturalWidth, naturalHeight, insertMode = "image", anchorElementId = selectedElement) => {
    const placeImage = (width, height) => {
      const image = createInsertedImageElement(imageUrl, width, height, insertMode, anchorElementId);
      let shifted = shiftElementsForInsert(editorElements, image.style.position.y, image.style.height);
      let newElement = image;
      if (mobileInitialized && !mobileFollowsDesktopRef.current) {
        const phoneWidth = image.fullWidth ? MOBILE_EMAIL_SAFE_WIDTH : Math.min(image.style.width, MOBILE_EMAIL_SAFE_WIDTH - 32);
        const phoneHeight = Math.max(1, Math.round(phoneWidth * image.style.height / image.style.width));
        const position = getNextMobileElementPosition(phoneWidth, anchorElementId);
        newElement = freezeMobileEmailElement(image, { ...image, style: { ...image.style, position, width: phoneWidth, height: phoneHeight } });
        shifted = shiftMobileElementsForInsert(shifted, position.y, phoneHeight);
      }
      const nextElements = [...shifted, newElement];
      pushHistory("insert", insertMode === "banner" ? "Uploaded banner" : "Uploaded image", "desktop");
      setEditorElements(nextElements);
      ensureCanvasFits(nextElements);
      ensureMobileCanvasFits(nextElements);
      setSelectedElement(newElement.id);
      setSelectedIds([newElement.id]);
    };
    if (naturalWidth && naturalHeight) {
      placeImage(naturalWidth, naturalHeight);
      return;
    }
    const img = new Image();
    img.onload = () => {
      completeImageUploadRef.current({ imageUrl, width: img.naturalWidth || img.width || canvasSize.width, height: img.naturalHeight || img.height || 200, uploadType: insertMode, uploadView: "desktop", insertAfterElementId: anchorElementId });
    };
    img.onerror = () => {
      completeImageUploadRef.current({ imageUrl, width: canvasSize.width, height: 200, uploadType: insertMode, uploadView: "desktop", insertAfterElementId: anchorElementId });
    };
    img.src = imageUrl;
  };
  const insertMobileUploadedImageElement = (imageUrl, naturalWidth, naturalHeight, anchorElementId = selectedElement) => {
    const safeNaturalWidth = Math.max(MIN_RESIZE_SIZE, Math.round(naturalWidth || MOBILE_EMAIL_SAFE_WIDTH));
    const safeNaturalHeight = Math.max(MIN_RESIZE_SIZE, Math.round(naturalHeight || 200));
    const width = Math.min(MOBILE_EMAIL_SAFE_WIDTH - 32, safeNaturalWidth);
    const height = getFittedImageHeight(safeNaturalWidth, safeNaturalHeight, width);
    const position = getNextMobileElementPosition(width, anchorElementId);
    const newElement = {
      id: Date.now().toString(),
      type: "image",
      content: imageUrl,
      visibility: { desktop: false, mobile: true },
      mobile: {
        content: imageUrl,
        fullWidth: false,
        style: {
          width,
          height,
          position
        }
      },
      style: {
        position: {
          x: Math.round((canvasSize.width - width) / 2),
          y: position.y
        },
        width,
        height
      }
    };
    const nextElements = [...shiftMobileElementsForInsert(editorElements, position.y, height), newElement];
    pushHistory("insert", "Uploaded mobile image", "mobile");
    setEditorElements(nextElements);
    ensureMobileCanvasFits(nextElements);
    setSelectedElement(newElement.id);
    setSelectedIds([newElement.id]);
  };
  const replaceUploadedImageElement = (elementId, imageUrl, naturalWidth, naturalHeight) => {
    const target = editorElements.find((element) => element.id === elementId);
    const shouldResizeAsBanner = !!target && target.type === "image" && (!!target.fullWidth || isTopBannerElement(target));
    if (!shouldResizeAsBanner) {
      updateElement(elementId, { content: imageUrl });
      return;
    }
    const replaceImage = (width, height) => {
      pushHistory("update", "Changed banner image", "desktop");
      resizeExistingImageElement(elementId, imageUrl, width, height, "banner");
    };
    if (naturalWidth && naturalHeight) {
      replaceImage(naturalWidth, naturalHeight);
      return;
    }
    const img = new Image();
    img.onload = () => {
      completeImageUploadRef.current({ elementId, imageUrl, width: img.naturalWidth || img.width || canvasSize.width, height: img.naturalHeight || img.height || 200, uploadType: "image", uploadView: "desktop", insertAfterElementId: null });
    };
    img.onerror = () => {
      completeImageUploadRef.current({ elementId, imageUrl, width: canvasSize.width, height: 200, uploadType: "image", uploadView: "desktop", insertAfterElementId: null });
    };
    img.src = imageUrl;
  };
  const completeImageUploadRef = useRef3(() => {
  });
  const completeImageUpload = (upload) => {
    if (!editorMountedRef.current) return;
    const { elementId, uploadType, uploadView, insertAfterElementId, imageUrl, width, height } = upload;
    if (elementId && !editorElements.some((element) => element.id === elementId)) {
      setUploadError("The image was uploaded, but the selected item is no longer in this template.");
      return;
    }
    if (uploadType === "background") {
      if (uploadView === "mobile") {
        pushHistory("format", "Changed mobile background image", "mobile");
        mobileFollowsDesktopRef.current = false;
        setMobileFollowsDesktop(false);
        setMobileBackgroundImageUrl(imageUrl);
      } else {
        pushHistory("format", "Changed desktop background image", "desktop");
        setCanvasBackgroundImageUrl(imageUrl);
      }
    } else if ((uploadType === "mobile-image" || uploadView === "mobile") && !elementId) {
      insertMobileUploadedImageElement(imageUrl, width, height, insertAfterElementId);
    } else if ((uploadType === "mobile-image" || uploadView === "mobile" && uploadType !== "thumbnail") && elementId) {
      const element = editorElements.find((el) => el.id === elementId);
      if (element) {
        const naturalWidth = Math.round(upload.width || element.style.width || MOBILE_EMAIL_SAFE_WIDTH);
        const naturalHeight = Math.round(upload.height || element.style.height || 200);
        const isMobileFullWidth = element.mobile?.fullWidth ?? element.fullWidth ?? false;
        const maxWidth = isMobileFullWidth ? MOBILE_EMAIL_SAFE_WIDTH : MOBILE_EMAIL_SAFE_WIDTH - 32;
        const width2 = isMobileFullWidth ? MOBILE_EMAIL_SAFE_WIDTH : Math.min(maxWidth, Math.max(MIN_RESIZE_SIZE, naturalWidth));
        const height2 = getFittedImageHeight(naturalWidth, naturalHeight, width2);
        updateMobileElement(elementId, {
          content: imageUrl,
          fullWidth: isMobileFullWidth,
          style: {
            ...element.mobile?.style || {},
            width: width2,
            height: height2,
            position: {
              ...element.mobile?.style?.position || {},
              x: isMobileFullWidth ? 0 : Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width2) / 2)),
              y: isTopBannerElement(element) ? TOP_BANNER_Y : element.mobile?.style?.position?.y ?? getMobileFallbackStyle(element).position.y
            }
          }
        });
      }
    } else if (uploadType === "thumbnail" && elementId) {
      const element = editorElements.find((el) => el.id === elementId);
      if (element) {
        const resolved = getElementForView(element, uploadView);
        const videoData = { platform: resolved.videoData?.platform || "custom", url: resolved.videoData?.url || "", ...resolved.videoData, customThumbnail: imageUrl };
        if (uploadView === "mobile") updateMobileElement(elementId, { videoData });
        else updateElement(elementId, { videoData });
      }
    } else {
      if (elementId) {
        replaceUploadedImageElement(elementId, imageUrl, width, height);
      } else {
        insertUploadedImageElement(imageUrl, width, height, uploadType === "banner" ? "banner" : "image", insertAfterElementId);
      }
    }
  };
  useLayoutEffect(() => {
    completeImageUploadRef.current = completeImageUpload;
  });
  const handleImageUpload = async (elementId, uploadType) => {
    if (uploadingImageRef.current) return;
    const uploadView = activeEditorView;
    if (fileInputRef.current) {
      const input = fileInputRef.current;
      const insertAfterElementId = elementId ? null : selectedElement;
      input.value = "";
      fileInputRef.current.onchange = async (e) => {
        const file = e.target.files?.[0];
        if (file) {
          uploadingImageRef.current = true;
          setUploadingImage(true);
          setUploadError("");
          try {
            setImageUploadSummary("");
            setImageUploadStatus("Preparing image\u2026 Large images are optimized automatically.");
            const prepared = await optimizeEmailImage(file, void 0, host?.imageLimits);
            setImageUploadStatus("Uploading image\u2026");
            const localDimensions = await readImageFileDimensions(prepared.file);
            const result = await uploadEmailImage(prepared.file);
            setImageUploadSummary(prepared.optimized ? `Image optimized from ${(prepared.originalBytes / 1e6).toFixed(2)} MB to ${(prepared.file.size / 1e6).toFixed(2)} MB and uploaded. Review image clarity before sending.` : "Image uploaded.");
            const imageUrl = result.url;
            completeImageUploadRef.current({ elementId, uploadType, uploadView, insertAfterElementId, imageUrl, width: result.width || localDimensions?.width, height: result.height || localDimensions?.height });
          } catch (error) {
            setUploadError(error instanceof Error ? error.message : "Image upload failed. Please try again.");
          } finally {
            uploadingImageRef.current = false;
            setUploadingImage(false);
          }
          ;
          e.target.value = "";
        }
      };
      fileInputRef.current.click();
    }
  };
  const buildEmailBottomSpace = () => `<tr><td data-email-bottom-space="true" height="${EMAIL_BOTTOM_MARGIN}" style="height:${EMAIL_BOTTOM_MARGIN}px;line-height:${EMAIL_BOTTOM_MARGIN}px;font-size:0;">&nbsp;</td></tr>`;
  const generateHtmlFromElements = (source = editorElements) => {
    const sortedElements = getDesktopSortedElements(source);
    const canvasWidth = Math.round(canvasSize.width || 600);
    const safeBackgroundImageUrl = escapeHtmlAttr(canvasBackgroundImageUrl.trim());
    const startsWithHeroBanner = (() => {
      const firstElement = sortedElements[0];
      if (!firstElement || firstElement.type !== "image") return false;
      const width = Math.round(firstElement?.style?.width ?? 0);
      const x = Math.round(firstElement?.style?.position?.x ?? 0);
      return firstElement.fullWidth === true || width >= Math.max(1, canvasWidth - 4) && x <= 4;
    })();
    const emailBackdropStyle = safeBackgroundImageUrl ? `background-color: ${canvasBackgroundColor}; background-image: url('${safeBackgroundImageUrl}'); background-repeat: repeat; background-size: 420px 420px;` : `background-color: ${canvasBackgroundColor || "#f4f4f4"};`;
    const emailBackdropAttr = safeBackgroundImageUrl ? ` background="${safeBackgroundImageUrl}"` : "";
    const getMediaAlign = (element) => {
      const w = Math.round(element?.style?.width ?? 0);
      const x = Math.round(element?.style?.position?.x ?? 0);
      const center = x + w / 2;
      const canvasCenter = canvasWidth / 2;
      if (Math.abs(center - canvasCenter) <= 6) return "center";
      if (x <= 4) return "left";
      if (x + w >= canvasWidth - 4) return "right";
      return "center";
    };
    let html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="x-apple-disable-message-reformatting">
  <title>Email Template</title>
  <style>
      html, body, table, td, a, span, div, p, h1, h2, h3, h4, h5, h6 {
        -webkit-text-size-adjust: 100% !important;
        -ms-text-size-adjust: 100% !important;
        text-size-adjust: 100% !important;
      }
      .email-desktop-only { display:block !important; max-height:none !important; overflow:visible !important; }
      .email-mobile-only { display:none !important; max-height:0 !important; overflow:hidden !important; }
      .email-desktop-layout { display:table !important; max-height:none !important; overflow:visible !important; }
      .email-mobile-layout { display:none !important; max-height:0 !important; overflow:hidden !important; }
      .email-video-row .email-video-column {
	        display: inline-block !important;
        box-sizing: border-box !important;
      }
      .email-video-row .email-video-link {
        display: block !important;
        width: 100% !important;
      }
      .email-video-row .email-video-image {
        display: block !important;
        max-width: 100% !important;
        height: auto !important;
      }
      .email-video-count-2 .email-video-column {
        display: inline-block !important;
        width: 50% !important;
        max-width: 50% !important;
        vertical-align: top !important;
      }
      .email-video-count-3 .email-video-column {
        display: inline-block !important;
        width: 33.333% !important;
        max-width: 33.333% !important;
        vertical-align: top !important;
      }
	    @media only screen and (max-width: 600px) {
	      .email-desktop-only {
	        display: none !important;
	        max-height: 0 !important;
	        overflow: hidden !important;
	      }
	      .email-mobile-only {
	        display: block !important;
	        max-height: none !important;
	        overflow: visible !important;
	      }
	      .email-desktop-layout {
	        display: none !important;
	        max-height: 0 !important;
	        overflow: hidden !important;
	      }
	      .email-mobile-layout {
	        display: table !important;
	        max-height: none !important;
	        overflow: visible !important;
	      }
	      .email-column {
	        display: block !important;
	        width: 100% !important;
	        max-width: 100% !important;
	        padding-left: 0 !important;
	        padding-right: 0 !important;
	      }
	      .email-column img {
	        width: 100% !important;
	        height: auto !important;
	      }
	      .email-video-row .email-video-column {
	        display: block !important;
	        width: 100% !important;
	        max-width: 100% !important;
	        padding: 0 0 16px 0 !important;
	      }
	      .email-video-row .email-video-column:last-child {
	        padding-bottom: 0 !important;
	      }
      .email-bg-shell {
	        padding: 0 !important;
	      }
      .email-content-shell {
        padding: ${startsWithHeroBanner ? "0" : "10px"} 0 0 0 !important;
      }
    }
  </style>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; ${emailBackdropStyle} font-family: Arial, sans-serif; overflow-x: hidden; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; text-size-adjust:100%;">
  <center>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="${canvasBackgroundColor}"${emailBackdropAttr} style="${emailBackdropStyle}">
      <tr>
        <td class="email-bg-shell" align="center" bgcolor="${canvasBackgroundColor}"${emailBackdropAttr} style="padding: 0; ${emailBackdropStyle}">
          <!-- Full-width email background shell -->
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="
            width: 100%;
            background-color: ${canvasBackgroundColor};
            ${safeBackgroundImageUrl ? `background-image: url('${safeBackgroundImageUrl}'); background-repeat: repeat; background-size: 420px 420px;` : ""}
            margin: 0 auto;
            border-collapse: collapse;
            border-spacing: 0;
          " bgcolor="${canvasBackgroundColor}"${emailBackdropAttr}>
            <tr>
              <td class="email-content-shell" align="center" style="padding: ${startsWithHeroBanner ? "0" : "10px"} 0 0 0;">
	                <!-- Main email container table -->
	                <!--[if mso]><table class="outlook-fixed-layout" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" align="center" style="width:100%; border-collapse:collapse;"><tr><td style="padding:0;"><![endif]-->
	                <table class="email-desktop-layout" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="
	                  display: table;
	                  max-height: none;
	                  overflow: visible;
	                  width: 100%;
                  margin: 0 auto;
                  border-collapse: collapse;
                  border-spacing: 0;
          ">`;
    const rows = [];
    const convertPlainTextToHtmlWithLists = (text) => {
      const escapeHtml2 = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
      const normalized = (text || "").replace(/\r\n/g, "\n");
      const blocks = normalized.split(/\n\s*\n+/);
      const isBullet = (line) => /^\s*(?:[•·\-*]|\u2022|\u00b7)\s+/.test(line);
      const isOrdered = (line) => /^\s*(?:\d+[\.|\)]|[a-zA-Z]\))\s+/.test(line);
      return blocks.map((block) => {
        const lines = block.split("\n").filter((l) => l.trim().length > 0);
        if (lines.length >= 2) {
          const allBullets = lines.every(isBullet);
          const allOrdered = lines.every(isOrdered);
          if (allBullets || allOrdered) {
            const tag = allOrdered ? "ol" : "ul";
            const items = lines.map((l) => {
              const item = l.replace(/^\s*(?:[•·\-*]|\u2022|\u00b7)\s+/, "").replace(/^\s*(?:\d+[\.|\)]|[a-zA-Z]\))\s+/, "");
              return `<li style="margin: 0 0 6px 0;">${escapeHtml2(item)}</li>`;
            }).join("");
            return `<${tag} style="margin:0 0 10px 0; padding-left: 20px;">${items}</${tag}>`;
          }
        }
        return `<p style="margin:0 0 16px 0;">${escapeHtml2(block).replace(/\n/g, "<br/>")}</p>`;
      }).join("");
    };
    const getVideoThumbnailForEmail = (outputElement) => {
      const videoData = outputElement.videoData;
      const videoUrl = videoData?.url || outputElement.content || "";
      let thumbnailUrl = videoData?.customThumbnail || videoData?.thumbnailUrl;
      if (videoUrl && !thumbnailUrl) {
        const videoId = getYoutubeVideoId(videoUrl);
        if (videoId) thumbnailUrl = getYoutubeThumbnailUrl(videoId);
      }
      return {
        videoUrl,
        thumbnailUrl: thumbnailUrl || "https://helfi.ai/brands/helfi-300.png"
      };
    };
    const buildEmailVideoBlock = (outputElement, linkDisplay = "inline-block") => {
      const style = outputElement.style || {};
      const { videoUrl, thumbnailUrl } = getVideoThumbnailForEmail(outputElement);
      const sourceWidth = Math.max(1, Math.round(style.width || MOBILE_EMAIL_SAFE_WIDTH));
      const sourceHeight = Math.max(1, Math.round(style.height || Math.round(sourceWidth * 9 / 16)));
      const width = outputElement.fullWidth === true ? canvasWidth : sourceWidth;
      const height = Math.max(1, Math.round(sourceHeight * (width / sourceWidth)));
      const compositeThumbnailUrl = thumbnailUrl;
      const safeCompositeThumbnailUrl = escapeHtmlAttr(compositeThumbnailUrl);
      const safeVideoUrl = escapeHtmlAttr(videoUrl);
      const radius = style.borderRadius ? `border-radius:${style.borderRadius}px;` : "";
      const videoFrame = `<img class="email-video-frame" src="${safeCompositeThumbnailUrl}" alt="Video Thumbnail" width="${outputElement.fullWidth === true ? "100%" : width}"${outputElement.fullWidth === true ? "" : ` height="${height}"`} style="display:block; width:${outputElement.fullWidth === true ? "100%" : `${width}px`}; max-width:100%; height:${outputElement.fullWidth === true ? "auto" : `${height}px`}; object-fit:cover; border:0; outline:none; margin:0 auto; ${radius}">`;
      return videoUrl ? `<a class="email-video-link" href="${safeVideoUrl}" target="_blank" style="display:${linkDisplay}; max-width:100%; text-decoration:none;">${videoFrame}</a>` : videoFrame;
    };
    const buildOutlookSafeButton = (outputElement, buttonUrl, buttonTarget, proportional = false) => {
      const outputStyle = outputElement.style || {};
      const buttonText = escapeHtmlText(outputElement.content || "Click Here");
      const safeUrl = escapeHtmlAttr(buttonUrl || "#");
      const safeTarget = escapeHtmlAttr(buttonTarget || "_blank");
      const bg = outputStyle.backgroundColor || "#267245";
      const color = outputStyle.color || "#FFFFFF";
      const fontSize = Math.max(proportional ? 1 : 10, Math.round(outputStyle.fontSize || 16));
      const fontWeight = outputStyle.fontWeight || "bold";
      const fontFamily = outputStyle.fontFamily || "Arial, sans-serif";
      const fontStyle = outputStyle.fontStyle ? `font-style:${outputStyle.fontStyle};` : "";
      const width = Math.max(proportional ? 1 : 44, Math.round(outputStyle.width || 200));
      const height = Math.max(proportional ? 1 : 32, Math.round(outputStyle.height || fontSize * 1.2 + 18));
      const radius = Math.max(0, Math.round(outputStyle.borderRadius ?? 4));
      const arcsize = Math.max(0, Math.min(50, Math.round(radius / Math.max(1, height / 2) * 50)));
      return `<table class="email-button-table" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" align="center" style="width:100%; table-layout:fixed; margin:0 auto; border-collapse:collapse;">
                <tr>
                  <td align="center" style="padding:0; text-align:center;">
                    <!--[if mso]>
                    <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${safeUrl}" style="height:${height}px;v-text-anchor:middle;width:${width}px;" arcsize="${arcsize}%" stroke="f" fillcolor="${bg}">
                      <w:anchorlock/>
                      <center style="color:${color}; font-family:${fontFamily}; font-size:${fontSize}px; font-weight:${fontWeight}; ${fontStyle}">${buttonText}</center>
                    </v:roundrect>
                    <![endif]-->
                    <!--[if !mso]><!-->
                    <a class="email-button-link" href="${safeUrl}" target="${safeTarget}" style="display:block; width:100%; max-width:${width}px; min-height:${height}px; line-height:${height}px; background-color:${bg}; color:${color}; text-decoration:none; border-radius:${radius}px; font-family:${fontFamily}; font-size:${fontSize}px; font-weight:${fontWeight}; ${fontStyle} text-align:center; margin:0 auto; mso-hide:all; -webkit-text-size-adjust:none;">${buttonText}</a>
                    <!--<![endif]-->
                  </td>
                </tr>
              </table>`;
    };
    const usePositionedPhone = !mobileInitialized || mobileLayoutMode === "positioned";
    const mobileOutput = (mobileInitialized ? source : source.map((item) => copyDesktopEmailElementToMobile(item, canvasWidth))).filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"));
    const buildMobileElementContent = (element) => {
      const outputElement = element;
      const style = element.type === "heading" ? { ...outputElement.style, fontFamily: mobileHeadingFontFamily(outputElement.style.fontFamily) } : outputElement.style;
      let body = "";
      if (element.type === "graphic" || element.type === "video" && elementExtensions?.video) {
        const extension = elementExtensions?.[element.type];
        if (!extension) throw new Error("This saved graphic needs its original editor before preparing an email.");
        body = extension.buildEmailHtml({ element: outputElement, view: "mobile", width: outputElement.fullWidth ? MOBILE_EMAIL_SAFE_WIDTH : style.width });
      } else if (outputElement.benefitsList) {
        body = buildBenefitsListHtml2(outputElement.benefitsList, style);
      } else if (element.type === "text" || element.type === "heading") {
        const isHeading = element.type === "heading";
        const tag = isHeading ? `h${outputElement.headingLevel || 1}` : "div";
        const defaultSize = isHeading ? 24 : 16;
        const rawInner = isHeading ? normalizeEmailHeadingInnerHtml(outputElement.contentHtml || escapeHtmlText(outputElement.content || "").replace(/\n/g, "<br/>"), style.textAlign) : normalizeParagraphSpacingHtml(outputElement.contentHtml || convertPlainTextToHtmlWithLists(outputElement.content || ""), style.paragraphSpacing ?? 16);
        const inner = emailTextLinks(style.paddingY !== void 0 ? tightenEmailTextBoxHtml(rawInner) : rawInner);
        body = `<${tag} style="margin:0; ${style.fontSize ? `font-size:${Math.max(1, style.fontSize)}px;` : `font-size:${defaultSize}px;`} ${isHeading ? `font-weight:${emailHeadingWeight(style) || "bold"};` : style.fontWeight ? `font-weight:${style.fontWeight};` : ""} ${style.fontFamily ? `font-family:${style.fontFamily}, Arial, sans-serif;` : "font-family:Arial, sans-serif;"} ${style.fontStyle ? `font-style:${style.fontStyle};` : ""} ${style.textDecoration ? `text-decoration:${style.textDecoration};` : ""} ${style.color ? `color:${style.color};` : "color:#333333;"} ${style.backgroundColor && style.backgroundColor !== "transparent" ? `background-color:${style.backgroundColor};` : ""} padding:${getEmailTextBoxPadding(style).css}; ${style.borderRadius ? `border-radius:${style.borderRadius}px;` : ""} ${style.textAlign ? `text-align:${style.textAlign};` : ""} ${TEXT_WRAP_EMAIL_CSS} line-height:${style.lineHeight || (isHeading ? "1.2" : "1.4")};">${inner}</${tag}>`;
      } else if (element.type === "image") {
        const sourceWidth = Math.max(1, Math.round(style.width || MOBILE_EMAIL_SAFE_WIDTH));
        const sourceHeight = Math.max(1, Math.round(style.height || 200));
        const width = outputElement.fullWidth === true ? MOBILE_EMAIL_SAFE_WIDTH : sourceWidth;
        const height = Math.max(1, Math.round(sourceHeight * (width / sourceWidth)));
        const image = outputElement.fullWidth === true ? `<img data-email-full-width="true" src="${escapeHtmlAttr(outputElement.content)}" alt="${escapeHtmlAttr(outputElement.imageAlt || "Email Image")}" width="100%" align="center" style="display:block; width:100%; height:auto; border:0; outline:none; margin:0; ${style.borderRadius ? `border-radius:${style.borderRadius}px;` : ""}">` : buildCroppedEmailImage(outputElement.content, outputElement.imageAlt || "Email Image", width, height, outputElement.imageCrop, style.borderRadius);
        body = outputElement.link?.url ? `<a href="${escapeHtmlAttr(outputElement.link.url)}" target="${outputElement.link.openInNewTab ? "_blank" : "_self"}" style="text-decoration:none;">${image}</a>` : image;
      } else if (element.type === "video") {
        body = buildEmailVideoBlock(outputElement);
      } else if (element.type === "button") {
        const buttonUrl = outputElement.buttonData?.url || "#";
        const buttonTarget = outputElement.buttonData?.openInNewTab ? "_blank" : "_self";
        body = buildOutlookSafeButton(outputElement, buttonUrl, buttonTarget, usePositionedPhone);
      } else if (element.type === "divider") {
        body = buildDecorativeDividerHtml(outputElement.dividerDecoration, style.width, style.backgroundColor, style.height, 8);
      }
      return element.type === "text" || element.type === "heading" ? formatEmailPhoneLinks(body, true) : body;
    };
    const buildMobileElementRows = () => {
      const mobileElements = mobileOutput.filter((item) => item.type !== "background").sort((a, b) => {
        if (isTopBannerElement(a) !== isTopBannerElement(b)) return isTopBannerElement(a) ? -1 : 1;
        return a.style.position.y - b.style.position.y || a.style.position.x - b.style.position.x;
      });
      const mobileRows = usePositionedPhone ? groupPositionedEmailRows(mobileElements, MOBILE_EMAIL_SAFE_WIDTH) : mobileElements.map((item) => [item]);
      const outputHeight = mobileAutoFitHeight ? getEmailAutoHeight(mobileOutput) ?? mobileCanvasHeight : mobileCanvasHeight;
      const backgrounds = getIndependentSectionBands(mobileOutput, mobileRows, outputHeight);
      if (usePositionedPhone) return buildSectionEdgeRows(mobileRows, outputHeight, (row) => buildSectionContentRow(row, MOBILE_EMAIL_SAFE_WIDTH, buildMobileElementContent, { keepCanvasWidth: true }), backgrounds, mobileAutoFitHeight);
      const sectionColors2 = backgrounds.length ? [] : getSectionRowColors(mobileRows);
      const edges = backgrounds.length > 0 || hasSectionEdges(mobileElements);
      const renderedRows = mobileElements.map((element, index) => {
        const style = element.style;
        const isFullWidth = isTopBannerElement(element) || (element.type === "image" || element.type === "video" || element.type === "graphic") && element.fullWidth === true;
        const spacing = element.layoutSpacing;
        const previous = mobileElements[index - 1]?.layoutSpacing;
        const next = mobileElements[index + 1]?.layoutSpacing;
        const hasAbove = tidySpacingValue(spacing?.above) !== void 0 || tidySpacingValue(previous?.below) !== void 0;
        const hasBelow = tidySpacingValue(spacing?.below) !== void 0 || tidySpacingValue(next?.above) !== void 0;
        const top2 = hasAbove ? tidySpacingGap(spacing?.above, previous?.below) : isFullWidth ? 0 : 8;
        const bottom2 = index === mobileElements.length - 1 && mobileAutoFitHeight ? 0 : hasBelow ? index === mobileElements.length - 1 ? tidySpacingValue(spacing?.below) ?? 0 : 0 : isFullWidth ? 0 : 12;
        const side = isFullWidth ? 0 : 16;
        const outputPadding = edges ? `0 ${side}px` : `${top2}px ${side}px ${bottom2}px`;
        return `
	                <tr>
	                  <td${sectionBackgroundAttributes(sectionColors2[index])} align="${element.type === "text" || element.type === "heading" ? style.textAlign || "left" : "center"}" style="${sectionBackgroundStyle(sectionColors2[index])}padding:${outputPadding};">
	                    ${buildMobileElementContent(element)}
	                  </td>
	                </tr>`;
      });
      if (edges) return buildSectionEdgeRows(mobileRows, outputHeight, (row) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${renderedRows[mobileElements.findIndex((item) => item.id === row[0].id)]}</table>`, backgrounds, mobileAutoFitHeight);
      return renderedRows.join("") + (mobileAutoFitHeight && mobileRows.length ? buildEmailBottomSpace() : "");
    };
    const phoneBackdrop = escapeHtmlAttr(mobileInitialized ? mobileBackgroundColor : canvasBackgroundColor);
    const phonePattern = escapeHtmlAttr((mobileInitialized ? mobileBackgroundImageUrl : canvasBackgroundImageUrl).trim());
    const buildMobileLayoutTable = () => `
	                <table class="email-mobile-layout" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="display:none; max-height:0; overflow:hidden; mso-hide:all; width:100%; margin:0 auto; border-collapse:collapse; border-spacing:0; background-color:${phoneBackdrop};${phonePattern ? `background-image:url('${phonePattern}');background-repeat:repeat;background-size:420px 420px;` : ""}">
	                  ${buildMobileElementRows()}
	                  ${buildEmailFooterRows(EMAIL_FOOTER_RECIPIENT_PLACEHOLDER)}
	                </table>`;
    const buildDesktopElementContent = (element) => {
      if (element.type === "graphic" || element.type === "video" && elementExtensions?.video) {
        const extension = elementExtensions?.[element.type];
        if (!extension) throw new Error("This saved graphic needs its original editor before preparing an email.");
        return extension.buildEmailHtml({ element, view: "desktop", width: element.fullWidth ? canvasWidth : element.style.width });
      }
      let html2 = "";
      const { style, content, type } = element;
      switch (type) {
        case "text": {
          const buildTextBlock = (outputElement) => {
            if (outputElement.benefitsList) return buildBenefitsListHtml2(outputElement.benefitsList, outputElement.style);
            const outputStyle = outputElement.style || style;
            const outputContent = outputElement.content || "";
            let inner = normalizeParagraphSpacingHtml(outputElement.contentHtml || convertPlainTextToHtmlWithLists(outputContent), outputStyle.paragraphSpacing ?? 16);
            if (outputStyle.paddingY !== void 0) inner = tightenEmailTextBoxHtml(inner);
            inner = emailTextLinks(inner);
            return `<div style="
              ${outputStyle.fontSize ? `font-size: ${Math.max(1, outputStyle.fontSize)}px;` : "font-size: 16px;"}
              ${outputStyle.fontWeight ? `font-weight: ${outputStyle.fontWeight};` : ""}
              ${outputStyle.fontFamily ? `font-family: ${outputStyle.fontFamily}, Arial, sans-serif;` : "font-family: Arial, sans-serif;"}
              ${outputStyle.fontStyle ? `font-style: ${outputStyle.fontStyle};` : ""}
              ${outputStyle.textDecoration ? `text-decoration: ${outputStyle.textDecoration};` : ""}
              ${outputStyle.color ? `color: ${outputStyle.color};` : "color: #333333;"}
              ${outputStyle.backgroundColor && outputStyle.backgroundColor !== "transparent" ? `background-color: ${outputStyle.backgroundColor};` : ""}
              padding: ${getEmailTextBoxPadding(outputStyle).css};
              ${outputStyle.borderRadius ? `border-radius: ${outputStyle.borderRadius}px;` : ""}
              ${outputStyle.textAlign ? `text-align: ${outputStyle.textAlign};` : ""}
              ${TEXT_WRAP_EMAIL_CSS}
              line-height: ${outputStyle.lineHeight || 1.4};
              margin: 0;
            ">${inner}</div>`;
          };
          const mobileTextElement = getElementForView(element, "mobile");
          html2 += hasMobileOverride(element) ? `<!--[if !mso]><!--><span class="email-mobile-only" style="display:none; max-height:0; overflow:hidden; mso-hide:all;">${buildTextBlock(mobileTextElement)}</span><!--<![endif]--><span class="email-desktop-only" style="display:block;">${buildTextBlock(element)}</span>` : buildTextBlock(element);
          break;
        }
        case "heading": {
          const buildHeadingBlock = (outputElement, mobile = false) => {
            const outputStyle = outputElement.style || style;
            const headingFamily = mobile ? mobileHeadingFontFamily(outputStyle.fontFamily) : outputStyle.fontFamily;
            const headingTag = `h${outputElement.headingLevel || 1}`;
            const headingSize = element.headingLevel === 1 ? "28px" : element.headingLevel === 2 ? "24px" : "20px";
            let headingInner = normalizeEmailHeadingInnerHtml(outputElement.contentHtml || escapeHtmlText(outputElement.content || "").replace(/\n/g, "<br/>"), outputStyle.textAlign);
            if (outputStyle.paddingY !== void 0) headingInner = tightenEmailTextBoxHtml(headingInner);
            headingInner = emailTextLinks(headingInner);
            return `<${headingTag} style="
              margin: 0;
              ${outputStyle.fontSize ? `font-size: ${Math.max(1, outputStyle.fontSize)}px;` : `font-size: ${headingSize};`}
              font-weight: ${emailHeadingWeight(outputStyle) || "bold"};
              ${headingFamily ? `font-family: ${headingFamily}, Arial, sans-serif;` : "font-family: Arial, sans-serif;"}
              ${outputStyle.fontStyle ? `font-style: ${outputStyle.fontStyle};` : ""}
              ${outputStyle.textDecoration ? `text-decoration: ${outputStyle.textDecoration};` : ""}
              ${outputStyle.color ? `color: ${outputStyle.color};` : "color: #333333;"}
              ${outputStyle.backgroundColor && outputStyle.backgroundColor !== "transparent" ? `background-color: ${outputStyle.backgroundColor};` : ""}
              padding: ${getEmailTextBoxPadding(outputStyle).css};
              ${outputStyle.borderRadius ? `border-radius: ${outputStyle.borderRadius}px;` : ""}
              ${outputStyle.textAlign ? `text-align: ${outputStyle.textAlign};` : ""}
              ${TEXT_WRAP_EMAIL_CSS}
              line-height: ${outputStyle.lineHeight || 1.2};
            ">${headingInner}</${headingTag}>`;
          };
          const mobileHeadingElement = getElementForView(element, "mobile");
          html2 += hasMobileOverride(element) ? `<!--[if !mso]><!--><span class="email-mobile-only" style="display:none; max-height:0; overflow:hidden; mso-hide:all;">${buildHeadingBlock(mobileHeadingElement, true)}</span><!--<![endif]--><span class="email-desktop-only" style="display:block;">${buildHeadingBlock(element)}</span>` : buildHeadingBlock(element);
          break;
        }
        case "image":
          let imageSrc = content;
          const mobileImageElement = getElementForView(element, "mobile");
          const useMobileImage = hasMobileOverride(element);
          const isFullWidthMedia = Math.round(style.width) >= canvasWidth || element.fullWidth === true;
          const imgWidth = Math.max(1, Math.round(style.width || canvasWidth));
          const imgHeight = Math.max(1, Math.round(style.height || 200));
          const sourceMobileImgWidth = Math.max(1, Math.round(mobileImageElement.style.width || MOBILE_EMAIL_SAFE_WIDTH));
          const sourceMobileImgHeight = Math.max(1, Math.round(mobileImageElement.style.height || 200));
          const mobileImgWidth = mobileImageElement.fullWidth === true ? canvasWidth : sourceMobileImgWidth;
          const mobileImgHeight = Math.max(1, Math.round(sourceMobileImgHeight * (mobileImgWidth / sourceMobileImgWidth)));
          const imageTag = isFullWidthMedia ? `<img data-email-full-width="true" src="${escapeHtmlAttr(imageSrc)}" alt="${escapeHtmlAttr(element.imageAlt || "Email Image")}" width="100%" align="center" style="display:block; width:100%; height:auto; border:0; outline:none; margin:0; ${style.borderRadius ? `border-radius:${style.borderRadius}px;` : ""}">` : buildCroppedEmailImage(imageSrc, element.imageAlt || "Email Image", imgWidth, imgHeight, element.imageCrop, style.borderRadius);
          const mobileImageTag = mobileImageElement.fullWidth === true ? `<img data-email-full-width="true" src="${escapeHtmlAttr(mobileImageElement.content || imageSrc)}" alt="${escapeHtmlAttr(mobileImageElement.imageAlt || "Email Image")}" width="100%" align="center" style="display:block; width:100%; height:auto; border:0; outline:none; margin:0; ${mobileImageElement.style.borderRadius ? `border-radius:${mobileImageElement.style.borderRadius}px;` : ""}">` : buildCroppedEmailImage(mobileImageElement.content || imageSrc, mobileImageElement.imageAlt || "Email Image", mobileImgWidth, mobileImgHeight, mobileImageElement.imageCrop, mobileImageElement.style.borderRadius);
          const responsiveImageTag = useMobileImage ? `<!--[if !mso]><!--><span class="email-mobile-only" style="display:none; max-height:0; overflow:hidden; mso-hide:all;">${mobileImageTag}</span><!--<![endif]--><span class="email-desktop-only" style="display:block;">${imageTag}</span>` : imageTag;
          if (element.link?.url) {
            const target = element.link.openInNewTab ? "_blank" : "_self";
            html2 += `<a href="${escapeHtmlAttr(element.link.url)}" target="${target}" style="text-decoration:none;">${responsiveImageTag}</a>`;
          } else {
            html2 += responsiveImageTag;
          }
          break;
        case "video":
          html2 += `<div style="text-align: center;">
	              ${buildEmailVideoBlock(element)}
	            </div>`;
          break;
        case "button": {
          const buildButtonBlock = (outputElement) => {
            const buttonUrl = outputElement.buttonData?.url || "#";
            const buttonTarget = outputElement.buttonData?.openInNewTab ? "_blank" : "_self";
            return `<div style="text-align:center;">${buildOutlookSafeButton(outputElement, buttonUrl, buttonTarget)}</div>`;
          };
          const mobileButtonElement = getElementForView(element, "mobile");
          html2 += hasMobileOverride(element) ? `<!--[if !mso]><!--><span class="email-mobile-only" style="display:none; max-height:0; overflow:hidden; mso-hide:all;">${buildButtonBlock(mobileButtonElement)}</span><!--<![endif]--><span class="email-desktop-only" style="display:block;">${buildButtonBlock(element)}</span>` : buildButtonBlock(element);
          break;
        }
        case "divider": {
          const buildDividerBlock = (outputElement) => {
            const outputStyle = outputElement.style || style;
            return buildDecorativeDividerHtml(outputElement.dividerDecoration, outputStyle.width, outputStyle.backgroundColor, outputStyle.height);
          };
          const mobileDividerElement = getElementForView(element, "mobile");
          html2 += hasMobileOverride(element) ? `<!--[if !mso]><!--><span class="email-mobile-only" style="display:none; max-height:0; overflow:hidden; mso-hide:all;">${buildDividerBlock(mobileDividerElement)}</span><!--<![endif]--><span class="email-desktop-only" style="display:block;">${buildDividerBlock(element)}</span>` : buildDividerBlock(element);
          break;
        }
      }
      return element.type === "heading" || element.type === "text" ? formatEmailPhoneLinks(html2) : html2;
    };
    const byId = new Map(sortedElements.map((element) => [element.id, element]));
    for (const row of getDesktopLayerRows(source, true)) {
      rows.push(row.ids.map((id) => byId.get(id)).filter(Boolean));
    }
    const rowBounds = rows.map((r) => {
      let top2 = Number.POSITIVE_INFINITY;
      let bottom2 = Number.NEGATIVE_INFINITY;
      r.forEach((el) => {
        const y = el?.style?.position?.y ?? 0;
        const h = el?.style?.height ?? 0;
        if (y < top2) top2 = y;
        if (y + h > bottom2) bottom2 = y + h;
      });
      if (!isFinite(top2) || !isFinite(bottom2)) {
        top2 = 0;
        bottom2 = 0;
      }
      return { top: top2, bottom: bottom2 };
    });
    const isHeroRow = rows.map((r) => {
      if (r.length !== 1) return false;
      const el = r[0];
      if (el.type !== "image") return false;
      const width = Math.round(el?.style?.width ?? 0);
      const x = Math.round(el?.style?.position?.x ?? 0);
      const isFullWidthFlag = el.fullWidth === true;
      return isFullWidthFlag || width >= Math.max(1, canvasWidth - 4) && x <= 4;
    });
    const sectionColors = getSectionRowColors(rows);
    let rowBackground;
    let paddedOpen = false;
    const openPaddedSection = (topPadding = 20) => {
      if (paddedOpen) return;
      html += `
            <tr>
              <td${sectionBackgroundAttributes(rowBackground)} style="${sectionBackgroundStyle(rowBackground)}padding: ${topPadding}px 7px 0 7px;">`;
      paddedOpen = true;
    };
    const closePaddedSection = () => {
      if (!paddedOpen) return;
      html += `
              </td>
            </tr>`;
      paddedOpen = false;
    };
    const addFullWidthSpacer = (height) => {
      if (height <= 0) return;
      html += `
            <tr>
              <td${sectionBackgroundAttributes(rowBackground)} height="${height}" style="${sectionBackgroundStyle(rowBackground)}height:${height}px; font-size:0; line-height:0; mso-line-height-rule:exactly;">&nbsp;</td>
            </tr>`;
    };
    const requestedRowSpacing = (index, side) => {
      const values = (rows[index] || []).map((item) => tidySpacingValue(item.layoutSpacing?.[side])).filter((value) => value !== void 0);
      return values.length ? Math.max(...values) : void 0;
    };
    const desktopBackgrounds = getIndependentSectionBands(getVisibleElementsForView("desktop"), rows, canvasSize.height);
    const framedSections = desktopBackgrounds.length > 0 || hasSectionEdges(rows.flat());
    if (framedSections) html += buildSectionEdgeRows(rows, canvasSize.height, (row) => buildSectionContentRow(row, canvasWidth, buildDesktopElementContent), desktopBackgrounds, autoFitHeight);
    for (let rowIndex = 0; !framedSections && rowIndex < rows.length; rowIndex++) {
      const backgroundBoundary = rowBackground !== sectionColors[rowIndex] && paddedOpen;
      if (backgroundBoundary) closePaddedSection();
      rowBackground = sectionColors[rowIndex];
      const rowElements = rows[rowIndex];
      const prevIsHero = rowIndex > 0 && isHeroRow[rowIndex - 1];
      const nextIsHero = rowIndex < rows.length - 1 && isHeroRow[rowIndex + 1];
      const currentBounds = rowBounds[rowIndex];
      const prevBounds = rowIndex > 0 ? rowBounds[rowIndex - 1] : null;
      const rawGapAbove = prevBounds ? currentBounds.top - prevBounds.bottom : currentBounds.top;
      const requestedAbove = requestedRowSpacing(rowIndex, "above");
      const requestedBelow = requestedRowSpacing(rowIndex - 1, "below");
      const explicitGapBefore = requestedAbove !== void 0 || requestedBelow !== void 0;
      const explicitGapAfter = autoFitHeight && rowIndex === rows.length - 1 || requestedRowSpacing(rowIndex, "below") !== void 0 || requestedRowSpacing(rowIndex + 1, "above") !== void 0;
      let rowTopMargin = 0;
      if (rowIndex > 0) {
        const paddingAdjustment = prevIsHero ? 5 : 10;
        const adjustedGap = Math.max(0, rawGapAbove - paddingAdjustment);
        rowTopMargin = Math.max(0, Math.min(220, Math.round(adjustedGap)));
      }
      if (explicitGapBefore) rowTopMargin = tidySpacingGap(requestedAbove, requestedBelow);
      if (isHeroRow[rowIndex]) {
        const el = rowElements[0];
        const mobileEl = getElementForView(el, "mobile");
        const hasMobileHero = hasMobileOverride(el);
        const heroSrc = el.content;
        const mobileHeroSrc = mobileEl.content || heroSrc;
        const anchorStart = el.link?.url ? `<a href="${escapeHtmlAttr(el.link.url)}" target="${el.link.openInNewTab ? "_blank" : "_self"}" style="text-decoration:none; display:block;">` : "";
        const anchorEnd = el.link?.url ? "</a>" : "";
        const heroRadius = el.style?.borderRadius ? `border-radius:${el.style.borderRadius}px;` : "";
        const mobileHeroRadius = mobileEl.style?.borderRadius ? `border-radius:${mobileEl.style.borderRadius}px;` : heroRadius;
        const sourceMobileHeroWidth = Math.max(1, Math.round(mobileEl.style?.width || MOBILE_EMAIL_SAFE_WIDTH));
        const sourceMobileHeroHeight = Math.max(1, Math.round(mobileEl.style?.height || 200));
        const mobileHeroWidth = mobileEl.fullWidth === true ? canvasWidth : sourceMobileHeroWidth;
        const mobileHeroHeight = Math.max(1, Math.round(sourceMobileHeroHeight * (mobileHeroWidth / sourceMobileHeroWidth)));
        closePaddedSection();
        if (rowTopMargin > 0) addFullWidthSpacer(rowTopMargin);
        const desktopHeroImage = `<img data-full-width="true" src="${escapeHtmlAttr(heroSrc)}" alt="${escapeHtmlAttr(el.imageAlt || "Hero Image")}" width="100%" align="center" style="display:block; width:100%; height:auto; border:0; outline:none; ${heroRadius}">`;
        const mobileHeroImage = `<img data-full-width="true" src="${escapeHtmlAttr(mobileHeroSrc)}" alt="${escapeHtmlAttr(mobileEl.imageAlt || "Hero Image")}" width="100%" align="center" style="display:block; width:100%; height:auto; object-fit:contain; border:0; outline:none; ${mobileHeroRadius}">`;
        html += `
            <tr>
              <td${sectionBackgroundAttributes(rowBackground)} align="center" style="${sectionBackgroundStyle(rowBackground)}padding:0; margin:0; font-size:0; line-height:0; mso-line-height-rule:exactly; text-align:center;">
                ${hasMobileHero ? `${anchorStart}<!--[if !mso]><!--><span class="email-mobile-only" style="display:none; max-height:0; overflow:hidden; mso-hide:all;">${mobileHeroImage}</span><!--<![endif]--><span class="email-desktop-only" style="display:block;">${desktopHeroImage}</span>${anchorEnd}` : `${anchorStart}${desktopHeroImage}${anchorEnd}`}
              </td>
            </tr>`;
        continue;
      }
      openPaddedSection(backgroundBoundary || prevIsHero || explicitGapBefore ? 0 : 10);
      const sortedRowElements = [...rowElements].sort((a, b) => a.style.position.x - b.style.position.x);
      const isSingleElementRow = sortedRowElements.length === 1;
      const isMultiVideoRow = sortedRowElements.length > 1 && sortedRowElements.some((element) => element.type === "video");
      const isAllVideoRow = sortedRowElements.length > 1 && sortedRowElements.every((element) => element.type === "video");
      if (rowTopMargin > 0) {
        html += `
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="border-collapse:collapse;">
                  <tr>
                    <td height="${rowTopMargin}" style="height:${rowTopMargin}px; font-size:0; line-height:0; mso-line-height-rule:exactly;">&nbsp;</td>
                  </tr>
                </table>`;
      }
      if (isAllVideoRow) {
        const columnCount = Math.max(1, sortedRowElements.length);
        html += `
	                <!-- Row ${rowIndex + 1} -->
	                <table class="email-video-row email-video-count-${Math.min(3, sortedRowElements.length)}" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin-top: 0; margin-bottom: 0; border-collapse:collapse; border-spacing:0;">
	                  <tr>`;
        sortedRowElements.forEach((element, elementIndex) => {
          const sidePadding = columnCount > 1 ? elementIndex === 0 ? "0 10px 0 0" : elementIndex === columnCount - 1 ? "0 0 0 10px" : "0 10px" : "0";
          html += `
	                    <td align="center" valign="top" width="${(100 / columnCount).toFixed(2)}%" style="width:${(100 / columnCount).toFixed(2)}%; padding:${sidePadding}; box-sizing:border-box; text-align:center; vertical-align:top;">
	                      ${buildEmailVideoBlock(element, "block")}
	                    </td>`;
        });
        html += `
	                  </tr>
	                </table>`;
        continue;
      }
      const positionedColumns = buildPositionedEmailColumns(sortedRowElements, canvasWidth, buildDesktopElementContent);
      if (positionedColumns) {
        html += positionedColumns;
        continue;
      }
      html += `
	                <!-- Row ${rowIndex + 1} -->
	                <table class="${isMultiVideoRow ? "email-video-row" : "email-layout-row"}" role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin-top: 0; margin-bottom: 0; border-collapse:collapse; border-spacing:0; table-layout:fixed;">
	                  <tr>`;
      sortedRowElements.forEach((element) => {
        const { style, type } = element;
        const isMedia = type === "image" || type === "graphic" || type === "video" || type === "button" || type === "divider";
        const elementWidth = isSingleElementRow && isMedia ? 100 : Math.min(100, Math.max(10, style.width / canvasWidth * 100));
        const cellAlign = type === "button" ? "center" : type === "text" || type === "heading" ? style.textAlign || "left" : getMediaAlign(element);
        const topPad = explicitGapBefore || prevIsHero ? 0 : 5;
        const bottomPad = explicitGapAfter || nextIsHero ? 0 : 5;
        html += `
	                    <td class="email-column${type === "video" ? " email-video-column" : ""}" align="${cellAlign}" style="
	                      width: ${elementWidth}%;
	                      vertical-align: top;
                      padding: ${topPad}px 5px ${bottomPad}px 5px;
                      text-align: ${cellAlign};
                    ">`;
        html += buildDesktopElementContent(element);
        html += `
                    </td>`;
      });
      html += `
                  </tr>
                </table>`;
    }
    closePaddedSection();
    if (autoFitHeight && !framedSections && rows.length) html += buildEmailBottomSpace();
    html += buildEmailFooterRows(EMAIL_FOOTER_RECIPIENT_PLACEHOLDER);
    html += `
	                </table>
	                <!--[if mso]></td></tr></table><![endif]-->
	                <!--[if !mso]><!-->${buildMobileLayoutTable()}<!--<![endif]-->
	              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </center>
</body>
</html>`;
    return makeTemplateEmailFullWidth(scaleMobileLayoutInDocument(html, MOBILE_EMAIL_SAFE_WIDTH));
  };
  const generatePlainTextFromElements = (source = editorElements) => {
    const desktop = getDesktopSortedElements(source);
    const desktopIds = new Set(desktop.map((element) => element.id));
    const mobileAfter = /* @__PURE__ */ new Map();
    let previousSharedId = "";
    for (const element of getMobileSortedElements(source)) {
      if (desktopIds.has(element.id)) {
        previousSharedId = element.id;
      } else {
        const group = mobileAfter.get(previousSharedId) || [];
        group.push(element);
        mobileAfter.set(previousSharedId, group);
      }
    }
    const bodyText = [...mobileAfter.get("") || [], ...desktop.flatMap((element) => [element, ...mobileAfter.get(element.id) || []])].map((sourceElement) => {
      const el = isElementVisibleInView(sourceElement, "desktop") ? sourceElement : getElementForView(sourceElement, "mobile");
      const content = (el.content || "").split(INLINE_LOGO_TOKEN).join(EMAIL_INLINE_BRAND2.name);
      if (el.type === "heading" || el.type === "text") {
        const links = /* @__PURE__ */ new Set();
        for (const match of (el.contentHtml || "").matchAll(/<a\b[^>]*?\shref\s*=\s*(["'])(.*?)\1/gi)) {
          const href = match[2].replace(/&amp;/gi, "&");
          if (/^(https?:|mailto:|tel:)/i.test(href) && !content.includes(href)) links.add(href);
        }
        return [content, ...links].filter(Boolean).join("\n");
      }
      if (el.type === "button") return content + (el.buttonData?.url ? "\n" + el.buttonData.url : "");
      if (el.type === "video") {
        const url = el.videoData?.url || (/^https?:\/\//i.test(content) ? content : "");
        return [`Watch the ${host?.name || "Helfi"} video`, url].filter(Boolean).join("\n");
      }
      if (el.type === "image") return [el.imageAlt, el.link?.url].filter(Boolean).join("\n");
      return "";
    }).filter(Boolean).join("\n\n");
    return [bodyText, buildEmailFooterPlainText(EMAIL_FOOTER_RECIPIENT_PLACEHOLDER)].filter((part) => part.trim().length > 0).join("\n\n");
  };
  const loadElementsFromHtml = (html) => {
    if (!html || html.trim() === "") {
      setEditorElements([]);
    }
  };
  const persistTemplate = async (showAlert, savedSnapshot) => {
    if (loadingTemplate || loadedTemplateIdRef.current !== (templateId || "") || uploadingImageRef.current || saveInFlight.current) return false;
    saveInFlight.current = true;
    setSaving(true);
    setSaveError("");
    const attemptedSnapshot = savedSnapshot || autosaveSnapshot;
    try {
      const source = prepareElements ? await prepareElements(JSON.parse(JSON.stringify(editorElements)), "save", preparationContext()) : editorElements;
      if (prepareElements && (!editorMountedRef.current || latestTemplateSnapshotRef.current !== attemptedSnapshot)) return false;
      const templateData = buildTemplateData(source);
      const requestBody = {
        name: templateData.name,
        subject: templateData.subject,
        type: templateData.type,
        htmlContent: templateData.htmlContent,
        textContent: templateData.textContent,
        elements: templateData.elements,
        canvasSettings: templateData.canvasSettings
      };
      let savedTemplateId = templateId || automaticTemplateId.current || templateData.id;
      setSaveStateText("Saving...");
      const method = isEditing || automaticTemplateId.current ? "PUT" : "POST";
      if (isEditing || automaticTemplateId.current) {
        requestBody.id = savedTemplateId;
      }
      const result = await saveEmailTemplate(method, requestBody);
      if (!result?.template?.id || isEditing && result.template.id !== templateId) {
        throw new Error("Template could not be saved to the main system.");
      }
      if (result?.template?.id) {
        savedTemplateId = result.template.id;
        templateData.id = savedTemplateId;
        automaticTemplateId.current = savedTemplateId;
      }
      setSavedPreviewTemplate({ ...templateData, id: savedTemplateId });
      const savedSnapshotValue = attemptedSnapshot;
      failedSaveSnapshotRef.current = "";
      lastSavedSnapshotRef.current = savedSnapshotValue;
      if (!showAlert) {
        lastAutosaveCompletedSnapshotRef.current = savedSnapshotValue;
      } else {
        lastAutosaveCompletedSnapshotRef.current = "";
      }
      if (!isEditing && savedTemplateId && savedTemplateId !== templateId) {
        loadedTemplateIdRef.current = savedTemplateId;
        justSavedRef.current = true;
        const basePath = isStaffMode ? "/email-editor/" : "/email-editor/";
        navigate(`${basePath}?id=${savedTemplateId}`, { scroll: false });
      }
      const currentDraftSaved = latestTemplateSnapshotRef.current === savedSnapshotValue;
      setSaveStateText(currentDraftSaved ? "All changes saved" : "Unsaved changes");
      if (showAlert) {
        notifyEditor(currentDraftSaved ? "Template saved." : "Unsaved changes");
      }
      return currentDraftSaved;
    } catch (error) {
      void 0;
      failedSaveSnapshotRef.current = attemptedSnapshot;
      setSaveError(error instanceof Error ? error.message : "Template save failed. Keep this editor open and retry.");
      setSaveStateText("Save failed");
      if (showAlert) {
        showMessage(error instanceof Error ? error.message : "Template could not be saved to the main system.");
      }
      return false;
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  };
  const handleSave = async () => {
    if (!templateForm.name || !templateForm.subject || editorElements.length === 0) {
      showMessage("Add a name, a subject, and at least one item before saving.");
      return;
    }
    await persistTemplate(true);
  };
  useEffect4(() => {
    if (!savedPreviewTemplate || openSavedPreview) {
      setSavedPreviewUrl("");
      return;
    }
    let disposed = false, url;
    setSavedPreviewUrl("");
    preparePreview(savedPreviewTemplate).then(({html}) => {
      if (disposed) return;
      url = URL.createObjectURL(new Blob([savedEmailPreviewShell(html, activeEditorView, savedPreviewTemplate.canvasSettings.width)], { type: "text/html" }));
      setSavedPreviewUrl(url);
    }).catch(() => { if (!disposed) setSavedPreviewUrl(""); });
    return () => { disposed = true; if (url) URL.revokeObjectURL(url); };
  }, [savedPreviewTemplate, activeEditorView, openSavedPreview]);
  const autosaveSnapshot = buildTemplateSnapshot({
    name: templateForm.name,
    subject: templateForm.subject,
    type: templateForm.type,
    elements: editorElements,
    canvasSettings: {
      width: canvasSize.width,
      height: canvasSize.height,
      mobileHeight: mobileCanvasHeight,
      autoFitHeight,
      mobileAutoFitHeight,
      mobileFollowsDesktop,
      mobileInitialized,
      mobileLayoutMode,
      mobileBackgroundColor,
      mobileBackgroundImageUrl,
      backgroundColor: canvasBackgroundColor,
      backgroundImageUrl: canvasBackgroundImageUrl.trim() || void 0
    }
  });
  latestTemplateSnapshotRef.current = autosaveSnapshot;
  useLayoutEffect(() => {
    if (loadingTemplate || loadedTemplateIdRef.current !== (templateId || "")) return;
    onDraftChange?.(autosaveSnapshot === lastSavedSnapshotRef.current && !saveInFlight.current ? null : autosaveSnapshot);
  }, [autosaveSnapshot, loadingTemplate, saving, onDraftChange, templateId]);
  useEffect4(() => {
    if (saving) return;
    if (saveError) {
      setSaveStateText("Save failed");
      return;
    }
    const hasAnyContent = Boolean(templateForm.name.trim() || templateForm.subject.trim() || editorElements.length > 0);
    if (!hasAnyContent) {
      setSaveStateText("Add a name, subject and content to save automatically");
      return;
    }
    if (!lastSavedSnapshotRef.current) {
      setSaveStateText("Unsaved changes");
      return;
    }
    if (autosaveSnapshot === lastAutosaveCompletedSnapshotRef.current) {
      setSaveStateText("All changes saved");
      return;
    }
    setSaveStateText(autosaveSnapshot === lastSavedSnapshotRef.current ? "All changes saved" : "Unsaved changes");
  }, [autosaveSnapshot, templateForm.name, templateForm.subject, editorElements.length, saving, saveError]);
  useEffect4(() => {
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    const canAutosave = Boolean(!loadingTemplate && loadedTemplateIdRef.current === (templateId || "") && (!isEditing || lastSavedSnapshotRef.current) && templateForm.name.trim() && templateForm.subject.trim() && editorElements.length > 0 && autosaveSnapshot !== lastSavedSnapshotRef.current && autosaveSnapshot !== failedSaveSnapshotRef.current && autosaveSnapshot !== lastAutosaveCompletedSnapshotRef.current && !saving && !uploadingImage);
    if (!canAutosave) return;
    setSaveStateText("Saving in a moment...");
    autosaveTimerRef.current = setTimeout(() => {
      autosaveTimerRef.current = null;
      if (autosaveSnapshot === lastSavedSnapshotRef.current) return;
      if (autosaveSnapshot === lastAutosaveCompletedSnapshotRef.current) return;
      void persistTemplate(false, autosaveSnapshot);
    }, 1600);
    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
    };
  }, [autosaveSnapshot, isEditing, templateId, loadingTemplate, templateForm.name, templateForm.subject, editorElements.length, saving, uploadingImage]);
  useEffect4(() => {
    const shortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!saving && !uploadingImage && !editingTextElement) void handleSave();
        else if (editingTextElement) showMessage("Finish editing the text before saving. Changes also save automatically.");
      }
    };
    window.addEventListener("keydown", shortcut);
    const beforeBack = (event) => {
      const waitUntil = event.detail?.waitUntil;
      if (!waitUntil) return;
      if (saveInFlight.current || uploadingImageRef.current) {
        waitUntil(Promise.resolve(false));
        return;
      }
      if (autosaveSnapshot === lastSavedSnapshotRef.current) return;
      if (failedSaveSnapshotRef.current === autosaveSnapshot) {
        waitUntil(Promise.resolve(window.confirm("Saving failed. Discard unsaved changes and return to Templates?")));
        return;
      }
      if (!templateForm.name.trim() || !templateForm.subject.trim() || !editorElements.length || saveBlockedByConflict) {
        waitUntil(Promise.resolve(window.confirm("This draft needs a name, subject and content to save. Discard unsaved edits?")));
        return;
      }
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
      waitUntil(persistTemplate(false, autosaveSnapshot));
    };
    window.addEventListener("helfi-editor-before-back", beforeBack);
    return () => {
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("helfi-editor-before-back", beforeBack);
    };
  }, [autosaveSnapshot, persistTemplate]);
  useEffect4(() => {
    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
      }
    };
  }, []);
  const personalizeContent = (content) => {
    return content.replace(/\{\{firstName\}\}/g, "John").replace(/\{\{lastName\}\}/g, "Smith").replace(/\{\{fullName\}\}/g, "John Smith").replace(/\{\{email\}\}/g, "preview@example.com");
  };
  const activeElement = selectedElement ? editorElements.find((el) => el.id === selectedElement) : null;
  const selectedElements = editorElements.filter((el) => selectedIds.includes(el.id) && isElementVisibleInView(el, activeEditorView));
  const selectedDisplayElements = selectedElements.map((element) => activeEditorView === "mobile" ? getElementForView(element, "mobile") : element);
  const multiSelectionBounds = selectedElements.length > 1 ? {
    x: Math.min(...selectedDisplayElements.map((el) => el.style.position.x)),
    y: Math.min(...selectedDisplayElements.map((el) => el.style.position.y)),
    right: Math.max(...selectedDisplayElements.map((el) => el.style.position.x + el.style.width)),
    bottom: Math.max(...selectedDisplayElements.map((el) => el.style.position.y + el.style.height))
  } : null;
  const renderTextSpacingControls = (element, style) => /* @__PURE__ */ jsxs4("div", { className: "space-y-1", children: [
    /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
      /* @__PURE__ */ jsxs4("div", { children: [
        /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Line Height" }),
        /* @__PURE__ */ jsx6(
          "input",
          {
            type: "number",
            "aria-label": "Line Height",
            min: 1,
            max: 3,
            step: 0.1,
            value: Math.max(1, style.lineHeight || (element.type === "heading" ? 1.2 : 1.4)),
            onChange: (e) => updateTextSpacing(element.id, {
              lineHeight: parseFloat(e.target.value) || (element.type === "heading" ? 1.2 : 1.4)
            }),
            className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs4("div", { children: [
        /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Paragraph Gap" }),
        /* @__PURE__ */ jsx6(
          "input",
          {
            type: "number",
            "aria-label": "Paragraph Gap",
            min: 0,
            max: 64,
            value: getElementParagraphSpacing({ style }),
            onChange: (e) => updateTextSpacing(element.id, {
              paragraphSpacing: parseInt(e.target.value, 10) || 0
            }),
            className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-500", children: "Lower Line Height brings the lines closer together." })
  ] });
  const renderMobileElementProperties = (element) => {
    if (element.benefitsList) return renderBenefitsListProperties(element);
    const mobileElement = getElementForView(element, "mobile");
    const mobileStyle = mobileElement.style;
    const isTextual = element.type === "text" || element.type === "heading";
    const isTextLike = isTextual || element.type === "button";
    const isMedia = element.type === "image" || element.type === "graphic" || element.type === "video";
    const safeHex = (value, fallback) => value && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value) ? value : fallback;
    const clampMobileX = (x, width = mobileStyle.width) => Math.max(0, Math.min(MOBILE_EMAIL_SAFE_WIDTH - width, Math.round(x)));
    const clampMobileY = (y, height = mobileStyle.height) => Math.max(0, Math.min(mobileCanvasHeight - height, Math.round(y)));
    const measureMobileTextHeight = (style, content = mobileElement.content, html = mobileElement.contentHtml) => {
      const richHtml = html && html.trim().length > 0 ? html : "";
      return richHtml ? measureHtmlHeight(richHtml, style, element.type) : measureAutoHeight(content || "", style, element.type);
    };
    const updateMobileStylePatch = (patch) => {
      let nextStyle = {
        ...mobileStyle,
        ...patch,
        position: {
          ...mobileStyle.position,
          ...patch.position || {}
        }
      };
      if (isTextual) {
        const affectsTextSize = Object.prototype.hasOwnProperty.call(patch, "fontSize") || Object.prototype.hasOwnProperty.call(patch, "fontFamily") || Object.prototype.hasOwnProperty.call(patch, "fontWeight") || Object.prototype.hasOwnProperty.call(patch, "fontStyle") || Object.prototype.hasOwnProperty.call(patch, "textDecoration") || Object.prototype.hasOwnProperty.call(patch, "padding") || Object.prototype.hasOwnProperty.call(patch, "paddingY") || Object.prototype.hasOwnProperty.call(patch, "width");
        if (affectsTextSize && element.mobile?.manualHeight !== true) {
          nextStyle = {
            ...nextStyle,
            height: measureMobileTextHeight(nextStyle)
          };
        }
      }
      updateMobileElement(element.id, {
        style: {
          ...element.mobile?.style,
          ...nextStyle,
          position: {
            ...element.mobile?.style?.position || {},
            ...nextStyle.position
          }
        }
      });
    };
    const updateMobileText = (nextContent) => {
      const nextStyle = {
        ...mobileStyle,
        height: measureAutoHeight(nextContent, mobileStyle, element.type)
      };
      updateMobileElement(element.id, {
        content: nextContent,
        contentHtml: toSimpleHtml(nextContent, mobileElement.contentHtml),
        style: {
          ...element.mobile?.style,
          height: nextStyle.height
        }
      });
    };
    const updateMobileWidth = (rawValue) => {
      const width = Math.max(MIN_RESIZE_SIZE, Math.min(MOBILE_EMAIL_SAFE_WIDTH, Math.round(rawValue || MIN_RESIZE_SIZE)));
      const ratio = Math.max(0.01, mobileStyle.height / Math.max(1, mobileStyle.width));
      const height = element.type === "video" && mobileElement.videoData?.aspectRatioLinked !== false ? Math.round(width * 9 / 16) : isTextual ? measureMobileTextHeight({ ...mobileStyle, width }) : Math.round(width * ratio);
      updateMobileStylePatch({
        width,
        height,
        position: {
          ...mobileStyle.position,
          x: getResizedMobileX(mobileStyle.position.x, mobileStyle.width, width)
        }
      });
    };
    const updateMobileHeight = (rawValue) => {
      const minHeight = getMinResizeSizeForType(element.type);
      const height = Math.max(minHeight, Math.round(rawValue || minHeight));
      const nextPatch = { height };
      if (element.type === "video" && mobileElement.videoData?.aspectRatioLinked !== false) {
        const width = Math.max(MIN_RESIZE_SIZE, Math.min(MOBILE_EMAIL_SAFE_WIDTH, Math.round(height * 16 / 9)));
        nextPatch.width = width;
        nextPatch.position = {
          ...mobileStyle.position,
          x: getResizedMobileX(mobileStyle.position.x, mobileStyle.width, width)
        };
      }
      updateMobileElement(element.id, {
        manualHeight: isTextual ? true : element.mobile?.manualHeight,
        style: {
          ...element.mobile?.style,
          ...nextPatch,
          position: {
            ...element.mobile?.style?.position || {},
            ...nextPatch.position || {}
          }
        }
      });
    };
    const setMobileMediaFullWidth = (enabled) => {
      const width = enabled ? MOBILE_EMAIL_SAFE_WIDTH : Math.min(mobileStyle.width, MOBILE_EMAIL_SAFE_WIDTH - 32);
      const ratio = Math.max(0.01, mobileStyle.height / Math.max(1, mobileStyle.width));
      const height = element.type === "video" && mobileElement.videoData?.aspectRatioLinked !== false ? Math.round(width * 9 / 16) : Math.round(width * ratio);
      updateMobileElement(element.id, {
        fullWidth: enabled,
        style: {
          ...element.mobile?.style,
          width,
          height,
          position: {
            ...element.mobile?.style?.position || {},
            x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width) / 2))
          }
        }
      });
    };
    return /* @__PURE__ */ jsxs4("div", { className: "space-y-3", children: [
      renderVisibilityControls(element),
      renderSectionBackgroundControls(element),
      renderLayoutSpacingControls(element),
      renderDividerDecorationControls(element),
      renderImageSizeAndCropControls(element),
      renderSymbolControls(element),
      /* @__PURE__ */ jsxs4("div", { className: "space-y-3 rounded-md border border-green-200 bg-green-50 p-3", children: [
        /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsx6("div", { className: "text-sm font-medium text-green-800", children: "Mobile Version" }),
          hasMobileOverride(element) && /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => clearMobileElement(element.id), className: "px-2 py-1 text-xs border border-green-300 rounded text-green-700 hover:bg-white", children: "Reset" })
        ] }),
        element.type === "image" && /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile Image URL" }),
            /* @__PURE__ */ jsx6("input", { type: "url", value: mobileElement.content, onChange: (e) => updateMobileElement(element.id, { content: e.target.value }), className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm", placeholder: element.content })
          ] }),
          /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => handleImageUpload(element.id, "mobile-image"), className: "w-full px-3 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700", children: "Upload Mobile Image" }),
          renderMobileImageCropControls(element, mobileElement),
          /* @__PURE__ */ jsxs4("label", { className: "block text-sm text-gray-700", children: [
            "Mobile Image Link URL",
            /* @__PURE__ */ jsx6("input", { "aria-label": "Mobile Image Link URL", type: "url", value: mobileElement.link?.url || "", onChange: (e) => updateMobileElement(element.id, { link: { url: e.target.value, openInNewTab: mobileElement.link?.openInNewTab ?? true } }), className: "mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm" })
          ] }),
          /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-2 text-sm text-gray-700", children: [
            /* @__PURE__ */ jsx6("input", { type: "checkbox", checked: mobileElement.link?.openInNewTab ?? true, onChange: (e) => updateMobileElement(element.id, { link: { url: mobileElement.link?.url || "", openInNewTab: e.target.checked } }) }),
            "Open link in new tab"
          ] })
        ] }),
        element.type === "video" && /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
          renderVideoExtensionProperties(element),
          /* @__PURE__ */ jsxs4("label", { className: "block text-sm text-gray-700", children: [
            "Video Platform",
            /* @__PURE__ */ jsxs4(
              "select",
              {
                "aria-label": "Mobile Video Platform",
                value: mobileElement.videoData?.platform || "custom",
                onChange: (event) => updateVideoElement(element.id, mobileElement.videoData?.url || mobileElement.content, event.target.value),
                className: "mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm",
                children: [
                  /* @__PURE__ */ jsx6("option", { value: "youtube", children: "YouTube" }),
                  /* @__PURE__ */ jsx6("option", { value: "vimeo", children: "Vimeo" }),
                  /* @__PURE__ */ jsx6("option", { value: "facebook", children: "Facebook" }),
                  /* @__PURE__ */ jsx6("option", { value: "custom", children: "Custom Video URL" })
                ]
              }
            )
          ] }),
          (mobileElement.videoData?.customThumbnail || mobileElement.videoData?.thumbnailUrl) && /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Video Preview" }),
            /* @__PURE__ */ jsx6("img", { src: mobileElement.videoData.customThumbnail || mobileElement.videoData.thumbnailUrl, alt: "Mobile video thumbnail", className: "w-full h-20 object-cover rounded" })
          ] }),
          /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsxs4("label", { className: "block text-sm text-gray-700", children: [
              "Mobile Video URL",
              /* @__PURE__ */ jsx6("input", { "aria-label": "Mobile Video URL", type: "url", value: mobileElement.videoData?.url || mobileElement.content, onChange: (e) => updateVideoElement(element.id, e.target.value), className: "mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm" })
            ] }),
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile Thumbnail URL" }),
            /* @__PURE__ */ jsx6(
              "input",
              {
                type: "url",
                value: mobileElement.videoData?.customThumbnail || "",
                onChange: (e) => updateMobileElement(element.id, {
                  videoData: {
                    ...element.mobile?.videoData,
                    customThumbnail: e.target.value
                  }
                }),
                className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                placeholder: element.videoData?.customThumbnail || element.videoData?.thumbnailUrl || ""
              }
            )
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsx6("button", { type: "button", "aria-label": "Upload Mobile Video Thumbnail", onClick: () => handleImageUpload(element.id, "thumbnail"), className: "flex-1 rounded border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50", children: "Upload Image" }),
            mobileElement.videoData?.customThumbnail && /* @__PURE__ */ jsx6(
              "button",
              {
                type: "button",
                "aria-label": "Remove Mobile Video Thumbnail",
                onClick: () => updateMobileElement(element.id, { videoData: { ...mobileElement.videoData, customThumbnail: "" } }),
                className: "rounded border border-red-300 px-3 py-2 text-sm text-red-600 hover:bg-red-50",
                children: "Remove"
              }
            )
          ] }),
          /* @__PURE__ */ jsx6(
            "button",
            {
              type: "button",
              onMouseDown: handlePanelMouseDown,
              onClick: () => updateMobileElement(element.id, {
                videoData: {
                  ...element.mobile?.videoData,
                  aspectRatioLinked: mobileElement.videoData?.aspectRatioLinked === false
                }
              }),
              className: "px-2 py-1.5 text-xs border border-gray-300 rounded-md text-gray-700 hover:bg-white",
              children: mobileElement.videoData?.aspectRatioLinked === false ? "Link Ratio" : "Unlink Ratio"
            }
          )
        ] }),
        isMedia && /* @__PURE__ */ jsxs4("label", { className: "inline-flex items-center", children: [
          /* @__PURE__ */ jsx6(
            "input",
            {
              type: "checkbox",
              checked: mobileElement.fullWidth === true,
              onChange: (e) => setMobileMediaFullWidth(e.target.checked),
              className: "w-4 h-4 text-green-600 rounded focus:ring-green-500"
            }
          ),
          /* @__PURE__ */ jsx6("span", { className: "ml-2 text-sm text-gray-700", children: "Full width on mobile" })
        ] }),
        element.type === "heading" && /* @__PURE__ */ jsxs4("label", { className: "block text-sm text-gray-700", children: [
          "Heading level",
          /* @__PURE__ */ jsx6("select", { "aria-label": "Mobile Heading level", value: mobileElement.headingLevel || 1, onChange: (e) => updateMobileElement(element.id, { headingLevel: Number(e.target.value), ...host?.textSizes ? { style: { ...mobileStyle, fontSize: editorDefaultFontSize("heading", "mobile", Number(e.target.value), host) } } : {} }), className: "mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm", children: [1, 2, 3, 4, 5, 6].map((level) => /* @__PURE__ */ jsxs4("option", { value: level, children: [
            "Heading ",
            level
          ] }, level)) })
        ] }),
        isTextLike && /* @__PURE__ */ jsxs4("div", { className: "space-y-3", children: [
          /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: element.type === "button" ? "Mobile Button Text" : "Mobile Text" }),
            isTextual ? /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsx6(
                "textarea",
                {
                  ref: propertiesTextAreaRef,
                  "aria-label": "Section content",
                  value: mobileElement.content,
                  onSelect: (e) => savePropertiesTextSelection(element.id, e.currentTarget),
                  onKeyUp: (e) => savePropertiesTextSelection(element.id, e.currentTarget),
                  onMouseUp: (e) => savePropertiesTextSelection(element.id, e.currentTarget),
                  onChange: (e) => {
                    updateMobileText(e.target.value);
                    savePropertiesTextSelection(element.id, e.currentTarget);
                  },
                  className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                  rows: 3
                }
              ),
              renderSelectedTextControls(element, mobileStyle)
            ] }) : /* @__PURE__ */ jsx6(
              "input",
              {
                type: "text",
                value: mobileElement.content,
                onChange: (e) => updateMobileElement(element.id, {
                  content: e.target.value
                }),
                className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              }
            )
          ] }),
          element.type === "button" && /* @__PURE__ */ jsxs4("div", { className: "space-y-2 rounded-md border border-green-200 bg-white p-3", children: [
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Button URL" }),
              /* @__PURE__ */ jsx6(
                "input",
                {
                  type: "url",
                  value: mobileElement.buttonData?.url || "",
                  onChange: (e) => updateElementInActiveView(element.id, {
                    buttonData: {
                      ...mobileElement.buttonData,
                      url: e.target.value,
                      openInNewTab: mobileElement.buttonData?.openInNewTab ?? true
                    }
                  }),
                  className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                  placeholder: "https://example.com"
                }
              ),
              /* @__PURE__ */ jsx6("p", { className: "mt-1 text-xs text-gray-500", children: "This link applies to the mobile version." })
            ] }),
            /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-2 text-sm text-gray-700", children: [
              /* @__PURE__ */ jsx6(
                "input",
                {
                  type: "checkbox",
                  checked: mobileElement.buttonData?.openInNewTab ?? true,
                  onChange: (e) => updateElementInActiveView(element.id, {
                    buttonData: {
                      ...mobileElement.buttonData,
                      url: mobileElement.buttonData?.url || "",
                      openInNewTab: e.target.checked
                    }
                  }),
                  className: "w-4 h-4 text-green-600 rounded focus:ring-green-500"
                }
              ),
              "Open in new tab"
            ] })
          ] }),
          /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Font Family" }),
            /* @__PURE__ */ jsxs4("select", { value: mobileStyle.fontFamily === mobileArialBlackFamily ? ARIAL_BLACK_FONT : mobileStyle.fontFamily || "Arial, sans-serif", onChange: (e) => updateMobileStylePatch({ fontFamily: e.target.value }), className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm", children: [
              /* @__PURE__ */ jsx6("option", { value: "Arial, sans-serif", children: "Arial" }),
              /* @__PURE__ */ jsx6("option", { value: ARIAL_BLACK_FONT, children: "Arial Black" }),
              /* @__PURE__ */ jsx6("option", { value: "Helvetica, sans-serif", children: "Helvetica" }),
              /* @__PURE__ */ jsx6("option", { value: "Georgia, serif", children: "Georgia" }),
              /* @__PURE__ */ jsx6("option", { value: "'Times New Roman', serif", children: "Times New Roman" }),
              /* @__PURE__ */ jsx6("option", { value: "'Courier New', monospace", children: "Courier New" }),
              /* @__PURE__ */ jsx6("option", { value: "Verdana, sans-serif", children: "Verdana" }),
              /* @__PURE__ */ jsx6("option", { value: "'Trebuchet MS', sans-serif", children: "Trebuchet MS" }),
              /* @__PURE__ */ jsx6("option", { value: "'Comic Sans MS', cursive", children: "Comic Sans MS" }),
              /* @__PURE__ */ jsx6("option", { value: "Impact, sans-serif", children: "Impact" }),
              /* @__PURE__ */ jsx6("option", { value: "'Lucida Sans', sans-serif", children: "Lucida Sans" })
            ] })
          ] }),
          isTextual && /* @__PURE__ */ jsx6(
            "button",
            {
              type: "button",
              onMouseDown: handlePanelMouseDown,
              onClick: () => fitTextBoxTightly(element.id, "mobile"),
              className: "w-full px-3 py-2 border border-green-300 rounded-md bg-white text-sm font-medium text-green-800 hover:bg-green-50",
              children: "Tight Fit Top & Bottom"
            }
          ),
          isTextual && /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Side Padding" }),
              /* @__PURE__ */ jsx6("input", { type: "number", min: "0", max: "80", value: Math.round(mobileStyle.padding ?? 10), onChange: (e) => updateMobileStylePatch({ padding: Math.max(0, parseInt(e.target.value) || 0) }), className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm" })
            ] }),
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Top/Bottom" }),
              /* @__PURE__ */ jsx6("input", { type: "number", min: "0", max: "80", value: Math.round(mobileStyle.paddingY ?? mobileStyle.padding ?? 10), "aria-label": "Top/Bottom padding", onChange: (e) => updateTextBoxVerticalPadding(element.id, parseInt(e.target.value) || 0), className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm" })
            ] })
          ] }),
          renderNormalFontSizeControl(element, mobileStyle),
          isTextual && renderTextSpacingControls(element, mobileStyle),
          /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Font Weight" }),
              /* @__PURE__ */ jsxs4("select", { value: mobileStyle.fontWeight || "normal", onChange: (e) => updateMobileStylePatch({ fontWeight: e.target.value }), className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm", children: [
                /* @__PURE__ */ jsx6("option", { value: "normal", children: "Normal" }),
                /* @__PURE__ */ jsx6("option", { value: "bold", children: "Bold" }),
                /* @__PURE__ */ jsx6("option", { value: "lighter", children: "Lighter" }),
                /* @__PURE__ */ jsx6("option", { value: "bolder", children: "Bolder" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Font Style" }),
              /* @__PURE__ */ jsxs4(
                "select",
                {
                  value: mobileStyle.fontStyle || "normal",
                  onChange: (e) => updateMobileStylePatch({
                    fontStyle: e.target.value
                  }),
                  className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                  children: [
                    /* @__PURE__ */ jsx6("option", { value: "normal", children: "Normal" }),
                    /* @__PURE__ */ jsx6("option", { value: "italic", children: "Italic" })
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Text Decoration" }),
            /* @__PURE__ */ jsxs4(
              "select",
              {
                value: mobileStyle.textDecoration || "none",
                onChange: (e) => updateMobileStylePatch({
                  textDecoration: e.target.value
                }),
                className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                children: [
                  /* @__PURE__ */ jsx6("option", { value: "none", children: "None" }),
                  /* @__PURE__ */ jsx6("option", { value: "underline", children: "Underline" }),
                  /* @__PURE__ */ jsx6("option", { value: "line-through", children: "Strike-through" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Text Color" }),
              element.type === "button" ? /* @__PURE__ */ jsx6(EmailColorInput, { label: "Button text colour", value: getButtonPickerHex(mobileStyle.color, "#000000"), onBeforeOpen: () => captureTextColorSelection(element.id), onChange: (chosenColor) => applyTextColorFromProperties(element.id, chosenColor), className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md cursor-pointer" }, `${element.id}-${activeEditorView}-383841`) : /* @__PURE__ */ jsx6(EmailColorInput, { label: "Text colour", value: safeHex(mobileStyle.color, "#000000"), onBeforeOpen: () => captureTextColorSelection(element.id), onChange: (chosenColor) => applyTextColorFromProperties(element.id, chosenColor), className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md" }, `${element.id}-${activeEditorView}-384224`)
            ] }),
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Background" }),
              element.type === "button" ? /* @__PURE__ */ jsx6(EmailColorInput, { label: "Button background colour", value: getButtonPickerHex(mobileStyle.backgroundColor, "#267245"), onChange: (chosenColor) => updateMobileStylePatch({ backgroundColor: chosenColor }), className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md cursor-pointer" }) : /* @__PURE__ */ jsx6(
                EmailColorInput,
                {
                  label: "Text box background colour",
                  value: safeHex(mobileStyle.backgroundColor, "#ffffff"),
                  onChange: (chosenColor) => updateMobileStylePatch({
                    backgroundColor: chosenColor
                  }),
                  className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md"
                }
              )
            ] })
          ] }),
          isTextual && /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Text Align" }),
            /* @__PURE__ */ jsxs4(
              "select",
              {
                value: mobileStyle.textAlign || "left",
                onChange: (e) => updateMobileStylePatch({
                  textAlign: e.target.value
                }),
                className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                children: [
                  /* @__PURE__ */ jsx6("option", { value: "left", children: "Left" }),
                  /* @__PURE__ */ jsx6("option", { value: "center", children: "Center" }),
                  /* @__PURE__ */ jsx6("option", { value: "right", children: "Right" }),
                  /* @__PURE__ */ jsx6("option", { value: "justify", children: "Justify" })
                ]
              }
            )
          ] })
        ] }),
        element.type === "divider" && /* @__PURE__ */ jsxs4("div", { children: [
          /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Line colour" }),
          /* @__PURE__ */ jsx6(EmailColorInput, { label: "Divider line colour", value: safeHex(mobileStyle.backgroundColor, "#e5e7eb"), onChange: (chosenColor) => updateMobileStylePatch({ backgroundColor: chosenColor }), className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md" })
        ] }),
        element.type !== "image" && /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile Width" }),
            /* @__PURE__ */ jsx6("input", { "aria-label": "Mobile Width", type: "number", value: Math.round(mobileStyle.width), onChange: (e) => updateMobileWidth(parseInt(e.target.value)), className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm" })
          ] }),
          /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile Height" }),
            /* @__PURE__ */ jsx6("input", { "aria-label": "Mobile Height", type: "number", min: getMinResizeSizeForType(element.type), value: Math.round(mobileStyle.height), onChange: (e) => updateMobileHeight(parseInt(e.target.value)), className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile X" }),
            /* @__PURE__ */ jsx6(
              "input",
              {
                type: "number",
                value: Math.round(mobileStyle.position.x),
                onChange: (e) => updateMobileStylePatch({
                  position: {
                    ...mobileStyle.position,
                    x: clampMobileX(parseInt(e.target.value) || 0)
                  }
                }),
                className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs4("div", { children: [
            /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile Y" }),
            /* @__PURE__ */ jsx6(
              "input",
              {
                type: "number",
                value: Math.round(mobileStyle.position.y),
                onChange: (e) => updateMobileStylePatch({
                  position: {
                    ...mobileStyle.position,
                    y: clampMobileY(parseInt(e.target.value) || 0)
                  }
                }),
                className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
              }
            )
          ] })
        ] }),
        (isMedia || element.type === "button") && /* @__PURE__ */ jsxs4("div", { children: [
          /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: element.type === "image" || element.type === "button" ? "Mobile Corner Roundness" : "Border Radius" }),
          /* @__PURE__ */ jsx6(
            "input",
            {
              type: "number",
              "aria-label": element.type === "image" || element.type === "button" ? "Mobile Corner Roundness" : "Border Radius",
              min: "0",
              value: Math.round(mobileStyle.borderRadius || 0),
              onChange: (e) => updateMobileStylePatch({
                borderRadius: Math.max(0, parseInt(e.target.value) || 0)
              }),
              className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs4("div", { children: [
          /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Mobile Center" }),
          /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-3 gap-2", children: [
            /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => centerSelectionOnCanvas("horizontal"), className: "px-2 py-1.5 text-xs border border-gray-300 rounded-md text-gray-700 hover:bg-white", children: "Horizontal" }),
            /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => centerSelectionOnCanvas("vertical"), className: "px-2 py-1.5 text-xs border border-gray-300 rounded-md text-gray-700 hover:bg-white", children: "Vertical" }),
            /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => centerSelectionOnCanvas("both"), className: "px-2 py-1.5 text-xs border border-gray-300 rounded-md text-gray-700 hover:bg-white", children: "Both" })
          ] })
        ] })
      ] })
    ] });
  };
  const applyStylePatch = (patch) => {
    if (!activeElement) return;
    const element = getElementForView(activeElement, activeEditorView);
    let nextStyle = { ...element.style, ...patch };
    if (element.type === "text" || element.type === "heading") {
      const affectsTypography = Object.prototype.hasOwnProperty.call(patch, "fontSize") || Object.prototype.hasOwnProperty.call(patch, "fontFamily") || Object.prototype.hasOwnProperty.call(patch, "fontWeight") || Object.prototype.hasOwnProperty.call(patch, "fontStyle") || Object.prototype.hasOwnProperty.call(patch, "textDecoration") || Object.prototype.hasOwnProperty.call(patch, "padding") || Object.prototype.hasOwnProperty.call(patch, "paddingY") || Object.prototype.hasOwnProperty.call(patch, "lineHeight") || Object.prototype.hasOwnProperty.call(patch, "width");
      if (affectsTypography && element.manualHeight !== true) {
        const styleRef = nextStyle;
        const html = element.contentHtml || "";
        const plain = extractPlainText(element);
        const useHtmlMeasure = shouldMeasureHtml(html);
        const newHeight = useHtmlMeasure && html ? measureHtmlHeight(html, styleRef, element.type) : measureAutoHeight(plain, styleRef, element.type);
        nextStyle = { ...styleRef, height: newHeight };
      }
    }
    updateElementInActiveView(activeElement.id, { style: nextStyle });
  };
  const IconBold = ({ className = "w-4 h-4" }) => /* @__PURE__ */ jsx6(Bold, { className });
  const IconItalic = ({ className = "w-4 h-4" }) => /* @__PURE__ */ jsx6(Italic, { className });
  const IconUnderline = ({ className = "w-4 h-4" }) => /* @__PURE__ */ jsx6(Underline, { className });
  const IconColor = ({ className = "w-4 h-4", color = "#000000" }) => /* @__PURE__ */ jsxs4("div", { className: "relative", style: { width: "1rem", height: "1rem" }, children: [
    /* @__PURE__ */ jsx6(Palette, { className }),
    /* @__PURE__ */ jsx6(
      "div",
      {
        className: "absolute bottom-0 right-0 rounded-sm border border-gray-300",
        style: {
          width: "8px",
          height: "8px",
          backgroundColor: color,
          borderColor: "currentColor"
        }
      }
    )
  ] });
  const BUILD_VERSION = "topbar-20250926";
  const clampTextFontSize = (value) => Math.max(8, Math.min(120, Math.round(value || 16)));
  const clampLineHeight = (value) => Math.max(1, Math.min(3, Number((value || 1.4).toFixed(2))));
  const clampParagraphSpacing = (value) => Math.max(0, Math.min(64, Math.round(value || 0)));
  const selectedTextSizeOptions = [8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 42, 48, 56, 64];
  const selectedTextGapOptions = [
    { value: 0, label: "None" },
    { value: 2, label: "Very tight" },
    { value: 4, label: "Tight" },
    { value: 8, label: "Small" },
    { value: 12, label: "Medium" },
    { value: 16, label: "Normal" }
  ];
  const getElementParagraphSpacing = (element) => clampParagraphSpacing(element?.style?.paragraphSpacing ?? 16);
  const getParagraphSpacingHtml = (spacing = 16) => `.editor-richtext p{margin:0 0 ${clampParagraphSpacing(spacing)}px 0;}.editor-richtext p:last-child{margin-bottom:0;}.editor-richtext ul,.editor-richtext ol{margin:0 0 ${clampParagraphSpacing(spacing)}px 0;}.editor-richtext ul:last-child,.editor-richtext ol:last-child{margin-bottom:0;}`;
  const normalizeParagraphSpacingHtml = (html, spacing = 16) => {
    if (!html || typeof DOMParser === "undefined") return html || "";
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");
      const gap = clampParagraphSpacing(spacing);
      doc.body.querySelectorAll("p, ul, ol").forEach((p) => {
        const customGapRaw = p.querySelector(".email-text-gap") ? "0" : p.getAttribute("data-email-gap-after");
        const customGap = customGapRaw !== null ? clampParagraphSpacing(parseInt(customGapRaw, 10) || 0) : null;
        const appliedGap = customGap ?? gap;
        const existing = p.getAttribute("style") || "";
        const withoutMargin = existing.replace(/margin\s*:[^;]+;?/gi, "").trim();
        p.setAttribute("style", `margin:0 0 ${appliedGap}px 0;${withoutMargin ? ` ${withoutMargin}` : ""}`);
        if (customGap !== null) {
          p.setAttribute("data-email-gap-after", String(customGap));
        }
      });
      return doc.body.innerHTML;
    } catch {
      return html || "";
    }
  };
  const normalizeTightFitEditorHtml = (html, spacing = 16) => {
    let next = tightenEmailTextBoxHtml(html || "");
    if (!next || typeof DOMParser === "undefined") return next;
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(next.replace(/<!--[\s\S]*?-->/g, ""), "text/html");
      Array.from(doc.body.querySelectorAll("span")).forEach((span) => {
        const containsBlockContent = !!span.querySelector("p, ul, ol, li, div, table");
        if (!span.hasAttribute("data-teams") && !containsBlockContent) return;
        span.replaceWith(...Array.from(span.childNodes));
      });
      next = normalizeParagraphSpacingHtml(doc.body.innerHTML, spacing);
      return tightenEmailTextBoxHtml(next);
    } catch {
      return tightenEmailTextBoxHtml(next);
    }
  };
  const sanitizeMinimalHtml = (html, paragraphSpacing = 16, logoReferenceHtml = html) => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(expandInlineLogoTokens(html, EMAIL_INLINE_BRAND2, document, logoReferenceHtml), "text/html");
      const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
      const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let node;
      while (node = walker.nextNode()) {
        const txt = node;
        if (!txt.nodeValue) continue;
        const parentEl = txt.parentElement;
        if (parentEl && parentEl.closest("a")) continue;
        if (emailRegex.test(txt.nodeValue)) textNodes.push(txt);
      }
      for (const txt of textNodes) {
        const value = txt.nodeValue || "";
        const parts = value.split(emailRegex);
        const frag = doc.createDocumentFragment();
        for (let i = 0; i < parts.length; i++) {
          const part = parts[i];
          if (i % 2 === 1) {
            const a = doc.createElement("a");
            a.setAttribute("href", `mailto:${part}`);
            a.textContent = part;
            frag.appendChild(a);
          } else if (part) {
            frag.appendChild(doc.createTextNode(part));
          }
        }
        txt.replaceWith(frag);
      }
      const allowed = /* @__PURE__ */ new Set(["P", "STRONG", "B", "EM", "I", "U", "A", "UL", "OL", "LI", "BR", "SPAN", "IMG"]);
      Array.from(doc.body.querySelectorAll("div")).forEach((d) => {
        const p = doc.createElement("p");
        const alignAttr = (d.getAttribute("align") || "").trim().toLowerCase();
        const styleAttr = d.getAttribute("style") || "";
        const match = styleAttr.match(/text-align\s*:\s*([^;]+)\s*;?/i);
        const alignFromStyle = match ? match[1].trim().toLowerCase() : "";
        const align = alignFromStyle || alignAttr;
        if (align && ["left", "center", "right", "justify"].includes(align)) {
          p.setAttribute("style", `text-align: ${align}`);
        }
        p.innerHTML = d.innerHTML;
        d.replaceWith(p);
      });
      const toHex = (n) => n.toString(16).padStart(2, "0");
      const rgbToHex = (rgb) => {
        const m = rgb.trim().match(/^rgba?\((\d{1,3}),(\d{1,3}),(\d{1,3})(?:,(\d*\.?\d+))?\)$/i);
        if (!m) return null;
        const r = Math.min(255, Math.max(0, parseInt(m[1], 10)));
        const g = Math.min(255, Math.max(0, parseInt(m[2], 10)));
        const b = Math.min(255, Math.max(0, parseInt(m[3], 10)));
        const a = m[4] !== void 0 ? parseFloat(m[4]) : 1;
        if (isNaN(a) || a < 1) return null;
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
      };
      const normalizeColorValue = (val) => {
        const v = val.trim().toLowerCase();
        if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) return v;
        if (/^rgba?\(/.test(v)) return rgbToHex(v);
        const named = {
          red: "#ff0000",
          blue: "#267245",
          green: "#008000",
          black: "#000000",
          white: "#ffffff",
          gray: "#808080",
          grey: "#808080"
        };
        return named[v] || null;
      };
      Array.from(doc.body.querySelectorAll("font[color]")).forEach((font) => {
        const raw = font.getAttribute("color") || "";
        const hex = normalizeColorValue(raw);
        const span = doc.createElement("span");
        if (hex) span.setAttribute("style", `color: ${hex}`);
        span.innerHTML = font.innerHTML;
        font.replaceWith(span);
      });
      Array.from(doc.body.querySelectorAll("*[style]")).forEach((el) => {
        const elAny = el;
        const style = elAny.getAttribute("style") || "";
        const match = style.match(/color\s*:\s*([^;]+)\s*;?/i);
        if (match && elAny.tagName !== "SPAN") {
          const hex = normalizeColorValue(match[1]);
          const newStyle = style.replace(/color\s*:\s*([^;]+)\s*;?/i, "").trim();
          if (newStyle) elAny.setAttribute("style", newStyle);
          else elAny.removeAttribute("style");
          if (hex) {
            const span = doc.createElement("span");
            span.setAttribute("style", `color: ${hex}`);
            while (elAny.firstChild) span.appendChild(elAny.firstChild);
            elAny.appendChild(span);
          }
        }
      });
      const walk = (node2) => {
        const el = node2;
        for (const child of Array.from(node2.childNodes)) walk(child);
        if (node2.nodeType === Node.ELEMENT_NODE) {
          const tag = el.tagName;
          if (tag === "HTML" || tag === "BODY") return;
          if (tag === "IMG") {
            el.replaceWith(isInlineLogo(el, EMAIL_INLINE_BRAND2) ? makeInlineLogo(doc, EMAIL_INLINE_BRAND2, getInlineLogoWidth(el.outerHTML, EMAIL_INLINE_BRAND2, doc)) : doc.createTextNode(""));
            return;
          }
          if (!allowed.has(tag)) {
            const text = doc.createTextNode(el.textContent || "");
            el.replaceWith(text);
            return;
          }
          if (tag === "A") {
            const href = el.getAttribute("href") || "#";
            el.getAttributeNames().forEach((n) => {
              if (n !== "href") el.removeAttribute(n);
            });
            el.setAttribute("href", href);
          } else if (tag === "SPAN") {
            const style = (el.getAttribute("style") || "").toLowerCase();
            const rules = style.split(";").map((s) => s.trim()).filter(Boolean);
            const allowedRules = [];
            const rgbToHex2 = (rgb) => {
              const rgbMatch = rgb.match(/^rgba?\((\d{1,3}),(\d{1,3}),(\d{1,3})(?:,(\d*\.?\d+))?\)$/);
              if (!rgbMatch) return null;
              const r = Math.min(255, Math.max(0, parseInt(rgbMatch[1], 10)));
              const g = Math.min(255, Math.max(0, parseInt(rgbMatch[2], 10)));
              const b = Math.min(255, Math.max(0, parseInt(rgbMatch[3], 10)));
              const a = rgbMatch[4] !== void 0 ? parseFloat(rgbMatch[4]) : 1;
              if (isNaN(a) || a < 1) return null;
              const toHex2 = (n) => n.toString(16).padStart(2, "0");
              return `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`;
            };
            for (const rule of rules) {
              const parts = rule.split(":");
              if (parts.length < 2) continue;
              const prop = parts[0].trim();
              const valueRaw = parts.slice(1).join(":").trim().replace(/\s+/g, "");
              if (prop === "color") {
                if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(valueRaw)) {
                  allowedRules.push(`color: ${valueRaw}`);
                } else if (/^rgba?\(/.test(valueRaw)) {
                  const hex = rgbToHex2(valueRaw);
                  if (hex) allowedRules.push(`color: ${hex}`);
                }
              } else if (prop === "font-size") {
                const sizeMatch = valueRaw.match(/^(\d{1,3})px$/);
                if (sizeMatch) {
                  allowedRules.push(`font-size: ${clampTextFontSize(parseInt(sizeMatch[1], 10))}px`);
                }
              } else if (prop === "display" && valueRaw === "block") {
                allowedRules.push("display: block");
              } else if (prop === "margin-bottom") {
                const gapMatch = valueRaw.match(/^(\d{1,2})px$/);
                if (gapMatch) {
                  allowedRules.push(`margin-bottom: ${clampParagraphSpacing(parseInt(gapMatch[1], 10))}px`);
                }
              } else if (prop === "line-height") {
                const lineHeight = Number(valueRaw);
                if (Number.isFinite(lineHeight) && lineHeight >= 1 && lineHeight <= 3) {
                  allowedRules.push(`line-height: ${Number(lineHeight.toFixed(2))}`);
                }
              }
            }
            if (allowedRules.length > 0) {
              el.setAttribute("style", allowedRules.join("; "));
            } else {
              el.removeAttribute("style");
            }
          }
        }
      };
      walk(doc.body);
      return normalizeParagraphSpacingHtml(doc.body.innerHTML, paragraphSpacing);
    } catch {
      return "";
    }
  };
  const stripEditorTrailingBreaks = (html) => {
    let next = html || "";
    let prev = "";
    while (next !== prev) {
      prev = next;
      next = next.replace(/<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\u00a0|\s)*<\/p>\s*$/i, "");
      next = next.replace(/(?:<br\s*\/?>\s*)+$/i, "");
      next = next.replace(/&nbsp;$/i, "");
    }
    return next.trimEnd();
  };
  const normalizeTopBannerSpacing = (elements) => {
    const topBanner = elements.find(isTopBannerElement);
    if (!topBanner) return elements;
    const oldBottom = topBanner.style.position.y + topBanner.style.height;
    const nextBottom = TOP_BANNER_Y + topBanner.style.height;
    const desiredFirstBelowY = nextBottom + BANNER_CONTENT_GAP;
    const firstBelowY = elements.reduce((minY, element) => {
      if (element.id === topBanner.id || element.style.position.y < oldBottom - 1) return minY;
      return Math.min(minY, element.style.position.y);
    }, Number.POSITIVE_INFINITY);
    const belowShift = Number.isFinite(firstBelowY) ? desiredFirstBelowY - firstBelowY : 0;
    return elements.map((element) => {
      if (element.id === topBanner.id) {
        return {
          ...element,
          fullWidth: true,
          style: {
            ...element.style,
            width: canvasSize.width,
            position: {
              ...element.style.position,
              x: 0,
              y: TOP_BANNER_Y
            }
          }
        };
      }
      if (element.style.position.y < oldBottom - 1) return element;
      return {
        ...element,
        style: {
          ...element.style,
          position: {
            ...element.style.position,
            y: Math.max(element.style.position.y + belowShift, desiredFirstBelowY)
          }
        }
      };
    });
  };
  const normalizePlainForHeight = (value) => {
    return (value || "").replace(/\u00a0/g, " ").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n+$/g, "").trimEnd();
  };
  const normalizeLoadedElements = (elements, loadedWidth = canvasSize.width) => {
    loadedTextCandidatesRef.current = { desktop: /* @__PURE__ */ new Set(), mobile: /* @__PURE__ */ new Set() };
    loadedPhoneShrinkRef.current = /* @__PURE__ */ new Set();
    const normalized = (elements || []).map((savedElement) => {
      if ((savedElement.type === "text" || savedElement.type === "heading") && !savedElement.benefitsList) {
        const headers = loadedBrandHeaders(savedElement, getElementForView(savedElement, "mobile"), loadedWidth, EMAIL_INLINE_BRAND2.src, host?.pinnedHeaderLogoPaths);
        if (!headers.desktop) loadedTextCandidatesRef.current.desktop.add(savedElement.id);
        if (!headers.mobile && !(savedElement.mobile?.independent && savedElement.mobile.manualHeight === true)) loadedTextCandidatesRef.current.mobile.add(savedElement.id);
      }
      const el = protectLoadedTextBoxHeights(savedElement);
      const desktopVisible = isElementVisibleInView(el, "desktop");
      const mobileVisible = isElementVisibleInView(el, "mobile");
      const normalizedElement = {
        ...el,
        ...el.contentHtml ? { contentHtml: normalizeInlineLogoHtml(el.contentHtml, EMAIL_INLINE_BRAND2, document) } : {},
        ...el.mobile?.contentHtml ? { mobile: { ...el.mobile, contentHtml: normalizeInlineLogoHtml(el.mobile.contentHtml, EMAIL_INLINE_BRAND2, document) } } : {},
        visibility: {
          ...el.visibility || {},
          desktop: desktopVisible,
          mobile: mobileVisible
        },
        hiddenByUser: {
          ...el.hiddenByUser || {},
          desktop: !desktopVisible,
          mobile: !mobileVisible
        }
      };
      if (normalizedElement.type !== "text" && normalizedElement.type !== "heading") return normalizedElement;
      const rawHtml = normalizedElement.contentHtml || "";
      const paragraphSpacing = getElementParagraphSpacing(normalizedElement);
      const visibleHtml = normalizedElement.style.paddingY !== void 0 ? stripOuterEmptyEmailParagraphs(stripEditorTrailingBreaks(rawHtml)) : stripEditorTrailingBreaks(rawHtml);
      const cleanedHtml = rawHtml ? normalizeParagraphSpacingHtml(visibleHtml, paragraphSpacing) : "";
      const plainSource = cleanedHtml ? htmlToPlainWithParagraphBreaks(cleanedHtml) : normalizedElement.content || "";
      const plain = normalizePlainForHeight(plainSource);
      const htmlForSave = cleanedHtml && cleanedHtml.trim().length > 0 ? cleanedHtml : plain.trim().length > 0 ? toSimpleHtml(plain) : "";
      const normalizedStyle = {
        ...normalizedElement.style,
        ...normalizedElement.style.lineHeight !== void 0 ? { lineHeight: clampLineHeight(normalizedElement.style.lineHeight) } : {},
        ...normalizedElement.style.paragraphSpacing !== void 0 ? {
          paragraphSpacing: clampParagraphSpacing(normalizedElement.style.paragraphSpacing)
        } : {}
      };
      const ready = { ...normalizedElement, content: plain, contentHtml: htmlForSave, style: normalizedStyle };
      const phone = getElementForView(ready, "mobile");
      const html = phone.contentHtml || htmlForSave;
      const phonePlain = html ? htmlToPlainWithParagraphBreaks(html) : phone.content;
      const estimate = shouldMeasureHtml(html) ? measureHtmlHeight(html, phone.style, phone.type) : measureAutoHeight(phonePlain, phone.style, phone.type);
      const legacyStyle = { ...normalizedStyle, width: phone.style.width };
      const legacyEstimate = shouldMeasureHtml(html) ? measureHtmlHeight(html, legacyStyle, phone.type) : measureAutoHeight(phonePlain, legacyStyle, phone.type);
      if (loadedTextCandidatesRef.current.mobile.has(savedElement.id) && loadedPhoneAllowsShrink(savedElement.mobile, phone.style.height, estimate, legacyEstimate)) loadedPhoneShrinkRef.current.add(savedElement.id);
      return ready;
    });
    return normalizeTopBannerSpacing(normalized).map((element) => {
      const prepared = element.mobile?.independent ? element : freezeMobileEmailElement(element, getElementForView(element, "mobile"));
      const raw = elements.find((item) => item.id === element.id)?.mobile;
      return { ...prepared, mobile: {
        ...prepared.mobile,
        ...raw?.heightManuallySet !== void 0 ? { heightManuallySet: raw.heightManuallySet } : {},
        ...loadedPhoneShrinkRef.current.has(element.id) ? { manualHeight: false } : {}
      } };
    });
  };
  const normalizeHtmlForSave = (html, paragraphSpacing = 16) => {
    const sanitized = sanitizeMinimalHtml(html || "", paragraphSpacing);
    return stripEditorTrailingBreaks(sanitized || "");
  };
  const plainFromHtml = (html, fallbackPlain) => {
    const derived = html ? htmlToPlainWithParagraphBreaks(html) : "";
    const source = derived && derived.trim().length > 0 ? derived : fallbackPlain || "";
    return normalizePlainForHeight(source);
  };
  const buildTextSnapshotFromHtml = (rawHtml, fallbackPlain, paragraphSpacing = 16) => {
    const cleanedHtml = normalizeHtmlForSave(rawHtml, paragraphSpacing);
    const plain = plainFromHtml(cleanedHtml, fallbackPlain);
    const htmlForSave = cleanedHtml && cleanedHtml.trim().length > 0 ? cleanedHtml : plain.trim().length > 0 ? toSimpleHtml(plain) : "";
    return { html: htmlForSave, plain };
  };
  const shouldMeasureHtml = (html) => {
    return /<(p|ul|ol|li|br|img)\b/i.test(html || "");
  };
  const handleSharedPaste = (e, paragraphSpacing = 16) => {
    e.preventDefault();
    const dt = e.clipboardData;
    const html = dt.getData("text/html") || "";
    const text = html ? htmlToPlainWithParagraphBreaks(html) : dt.getData("text/plain") || "";
    let minimal = "";
    if (html) {
      minimal = sanitizeMinimalHtml(html, paragraphSpacing);
    }
    return { plain: text, html: minimal };
  };
  const handleRichTextPaste = (e, elementId, matchStyle = false) => {
    if (editingTextElement !== elementId) return;
    const dt = e.clipboardData;
    if (!dt) return;
    const html = dt.getData("text/html") || "";
    const text = dt.getData("text/plain") || "";
    if (!html && !text) return;
    e.preventDefault();
    const paragraphSpacing = getElementParagraphSpacing(editorElements.find((el) => el.id === elementId));
    if (matchStyle) {
      const normalized2 = (text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\u00a0/g, " ");
      insertTextIntoContentEditable(elementId, normalized2);
      return;
    }
    if (html) {
      const sanitized = sanitizeMinimalHtml(html, paragraphSpacing);
      if (sanitized && sanitized.trim().length > 0) {
        insertHtmlIntoContentEditable(elementId, sanitized);
        return;
      }
    }
    const normalized = (text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\u00a0/g, " ");
    insertTextIntoContentEditable(elementId, normalized);
  };
  const insertTextIntoContentEditable = (elementId, text) => {
    const normalizedText = (text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\u00a0/g, " ");
    if (normalizedText.includes("\n")) {
      insertHtmlIntoContentEditable(elementId, toSimpleHtml(normalizedText));
      return;
    }
    const container = getTextContainer(elementId);
    if (!container) return;
    const el = editorElements.find((e) => e.id === elementId);
    if (!el) return;
    const sel = window.getSelection();
    let range = null;
    if (sel && sel.rangeCount > 0) {
      const live = sel.getRangeAt(0);
      if (container.contains(live.commonAncestorContainer)) {
        range = live.cloneRange();
      }
    }
    if (!range && lastTextSelectionRef.current && container.contains(lastTextSelectionRef.current.commonAncestorContainer)) {
      range = lastTextSelectionRef.current.cloneRange();
    }
    if (!range && lastClickCoordinatesRef.current && lastClickCoordinatesRef.current.elementId === elementId) {
      const restored = restoreSelectionFromPoint(container, lastClickCoordinatesRef.current.x, lastClickCoordinatesRef.current.y);
      if (restored && sel && sel.rangeCount > 0) {
        const live = sel.getRangeAt(0);
        if (container.contains(live.commonAncestorContainer)) {
          range = live.cloneRange();
        }
      }
    }
    if (!range || !sel) {
      const textNode = document.createTextNode(normalizedText);
      container.appendChild(textNode);
    } else {
      range.deleteContents();
      const textNode = document.createTextNode(normalizedText);
      range.insertNode(textNode);
      range.setStartAfter(textNode);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
      lastTextSelectionRef.current = range.cloneRange();
    }
    reconcileAfterDomInsert(container, elementId, el);
  };
  const reconcileAfterDomInsert = (container, elementId, snapshotEl) => {
    ;
    container.__lastKnownHtml = container.innerHTML;
    const paragraphSpacing = getElementParagraphSpacing(snapshotEl);
    const sanitized = sanitizeMinimalHtml(container.innerHTML, paragraphSpacing);
    const cleanedHtml = stripEditorTrailingBreaks(sanitized);
    const plainSource = cleanedHtml ? htmlToPlainWithParagraphBreaks(cleanedHtml) : container.innerText || "";
    const plainForSave = normalizePlainForHeight(plainSource);
    const htmlForSave = cleanedHtml && cleanedHtml.trim().length > 0 ? cleanedHtml : plainForSave.trim().length > 0 ? normalizeHtmlForSave(toSimpleHtml(plainForSave), paragraphSpacing) : "";
    const useHtmlMeasure = shouldMeasureHtml(htmlForSave);
    const newHeight = useHtmlMeasure ? measureHtmlHeight(htmlForSave, snapshotEl.style) : measureAutoHeight(plainForSave, snapshotEl.style, snapshotEl.type);
    setContentLock(elementId, htmlForSave, "paste-reconcile");
    updateElement(elementId, {
      content: plainForSave,
      contentHtml: htmlForSave,
      style: { ...snapshotEl.style, height: newHeight }
    });
  };
  const insertHtmlIntoContentEditable = (elementId, html) => {
    const container = getTextContainer(elementId);
    if (!container) return;
    const el = editorElements.find((e) => e.id === elementId);
    if (!el) return;
    const sel = window.getSelection();
    let range = null;
    if (sel && sel.rangeCount > 0) {
      const live = sel.getRangeAt(0);
      if (container.contains(live.commonAncestorContainer)) {
        range = live.cloneRange();
      }
    }
    if (!range && lastTextSelectionRef.current && container.contains(lastTextSelectionRef.current.commonAncestorContainer)) {
      range = lastTextSelectionRef.current.cloneRange();
    }
    if (!range && lastClickCoordinatesRef.current && lastClickCoordinatesRef.current.elementId === elementId) {
      const restored = restoreSelectionFromPoint(container, lastClickCoordinatesRef.current.x, lastClickCoordinatesRef.current.y);
      if (restored && sel && sel.rangeCount > 0) {
        const live = sel.getRangeAt(0);
        if (container.contains(live.commonAncestorContainer)) {
          range = live.cloneRange();
        }
      }
    }
    if (!range || !sel) {
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = html;
      while (tempDiv.firstChild) {
        container.appendChild(tempDiv.firstChild);
      }
    } else {
      range.deleteContents();
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = html;
      const fragment = document.createDocumentFragment();
      let lastInserted = null;
      while (tempDiv.firstChild) {
        const node = tempDiv.firstChild;
        lastInserted = node;
        fragment.appendChild(node);
      }
      range.insertNode(fragment);
      const lastNode = lastInserted || range.startContainer;
      if (lastNode.parentNode) {
        range.setStartAfter(lastNode);
      }
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
      lastTextSelectionRef.current = range.cloneRange();
    }
    reconcileAfterDomInsert(container, elementId, el);
  };
  const handleRichTextCopy = (e, elementId) => {
    if (typeof window === "undefined") return;
    const container = getTextContainer(elementId);
    if (!container) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!container.contains(range.commonAncestorContainer)) return;
    const fragment = range.cloneContents();
    const div = document.createElement("div");
    div.appendChild(fragment);
    const rawHtml = div.innerHTML;
    const fallbackPlain = range.toString();
    const snapshot = buildTextSnapshotFromHtml(rawHtml, fallbackPlain);
    if (!e.clipboardData) return;
    e.preventDefault();
    e.clipboardData.setData("text/plain", snapshot.plain || fallbackPlain || "");
    if (snapshot.html && snapshot.html.trim().length > 0) {
      e.clipboardData.setData("text/html", snapshot.html);
    }
  };
  const lastTextSelectionRef = useRef3(null);
  const lastTextSelectionOffsetRef = useRef3(null);
  useRef3(0);
  const lastTextareaSelectionRef = useRef3(null);
  const toolbarInteractionRef = useRef3(false);
  const lastClickCoordinatesRef = useRef3(null);
  const focusedContentEditableRef = useRef3(null);
  const initiallyRenderedRef = useRef3(/* @__PURE__ */ new Set());
  const saveSelectionIfWithin = (container) => {
    if (typeof window === "undefined") return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!range) return;
    if (container.contains(range.commonAncestorContainer)) {
      lastTextSelectionRef.current = range.cloneRange();
      const elementId = container.getAttribute("data-element-text");
      if (elementId) {
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
        let currentOffset = 0;
        let startOffset = -1;
        let endOffset = -1;
        let node;
        while (node = walker.nextNode()) {
          const nodeLength = node.textContent?.length || 0;
          if (range.startContainer === node) {
            startOffset = currentOffset + range.startOffset;
          }
          if (range.endContainer === node) {
            endOffset = currentOffset + range.endOffset;
            break;
          }
          if (startOffset < 0) {
            currentOffset += nodeLength;
          } else {
            currentOffset += nodeLength;
          }
        }
        if (startOffset < 0 || endOffset < 0) {
          const textBefore = container.textContent || container.innerText || "";
          const rangeText = range.toString();
          if (rangeText) {
            const idx = textBefore.indexOf(rangeText, 0);
            if (idx >= 0) {
              startOffset = idx;
              endOffset = idx + rangeText.length;
            } else {
              startOffset = 0;
              endOffset = Math.min(rangeText.length, textBefore.length);
            }
          } else {
            const containerText = container.textContent || "";
            startOffset = containerText.length > 0 ? Math.max(0, containerText.length - 1) : 0;
            endOffset = startOffset;
          }
        }
        if (startOffset >= 0 && endOffset >= 0) {
          lastTextSelectionOffsetRef.current = {
            start: startOffset,
            end: endOffset,
            elementId
          };
        }
      }
    }
  };
  const restoreSelectionFromPoint = (container, x, y) => {
    if (typeof document === "undefined") return false;
    try {
      let range = null;
      if (document.caretRangeFromPoint) {
        range = document.caretRangeFromPoint(x, y);
      } else if (document.caretPositionFromPoint) {
        const pos = document.caretPositionFromPoint(x, y);
        if (pos) {
          range = document.createRange();
          range.setStart(pos.offsetNode, pos.offset);
          range.collapse(true);
        }
      }
      if (range && container.contains(range.commonAncestorContainer)) {
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
          return true;
        }
      }
    } catch {
    }
    return false;
  };
  const restoreSelectionFromOffset = (container, startOffset, endOffset) => {
    if (typeof window === "undefined") return false;
    try {
      const text = container.textContent || container.innerText || "";
      if (startOffset < 0 || endOffset > text.length || startOffset > endOffset) {
        const endRange = document.createRange();
        endRange.selectNodeContents(container);
        endRange.collapse(false);
        const sel2 = window.getSelection();
        if (sel2) {
          sel2.removeAllRanges();
          sel2.addRange(endRange);
        }
        return false;
      }
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      let currentOffset = 0;
      let startNode = null;
      let startOffsetInNode = 0;
      let endNode = null;
      let endOffsetInNode = 0;
      let node;
      while (node = walker.nextNode()) {
        const nodeLength = node.textContent?.length || 0;
        if (!startNode && currentOffset + nodeLength >= startOffset) {
          startNode = node;
          startOffsetInNode = Math.max(0, Math.min(nodeLength, startOffset - currentOffset));
        }
        if (currentOffset + nodeLength >= endOffset) {
          endNode = node;
          endOffsetInNode = Math.max(0, Math.min(nodeLength, endOffset - currentOffset));
          break;
        }
        currentOffset += nodeLength;
      }
      if (!startNode || !endNode) {
        const endRange = document.createRange();
        if (container.querySelector("li")) {
          const lastLi = container.querySelector("li:last-of-type");
          if (lastLi) {
            endRange.selectNodeContents(lastLi);
            endRange.collapse(false);
          } else {
            endRange.selectNodeContents(container);
            endRange.collapse(false);
          }
        } else {
          endRange.selectNodeContents(container);
          endRange.collapse(false);
        }
        const sel2 = window.getSelection();
        if (sel2) {
          sel2.removeAllRanges();
          sel2.addRange(endRange);
        }
        return false;
      }
      const range = document.createRange();
      range.setStart(startNode, startOffsetInNode);
      range.setEnd(endNode, endOffsetInNode);
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
        return true;
      }
    } catch {
    }
    return false;
  };
  const getTextContainer = (elementId) => {
    if (typeof document === "undefined") return null;
    return document.querySelector(`[data-element-text="${elementId}"]`);
  };
  useEffect4(() => {
    lastPropertiesTextSelectionRef.current = null;
    lastTextSelectionRef.current = null;
    lastTextSelectionOffsetRef.current = null;
    propertiesTextFormatSourceRef.current = "canvas";
  }, [activeEditorView, selectedElement]);
  const attachRichTextMutationObserver = (elementId, container) => {
    if (typeof window === "undefined" || typeof MutationObserver === "undefined") return;
    if (container.__richTextMutationObserverElementId === elementId && richTextMutationObserversRef.current[elementId]) return;
    richTextMutationObserversRef.current[elementId]?.disconnect();
    const observer = new MutationObserver(() => {
      const isEditingNow = editingTextElementRef.current === elementId;
      const wasEditingRecently = (richTextRecentlyEditingRef.current[elementId] || 0) > Date.now();
      if (!isEditingNow && !wasEditingRecently) return;
      const html = container.innerHTML;
      const lastKnownHtml = container.__lastKnownHtml;
      if (html === lastKnownHtml) return;
      const sourceElement = editorElementsRef.current.find((el) => el.id === elementId);
      const viewElement = sourceElement && activeEditorViewRef.current === "mobile" ? getElementForView(sourceElement, "mobile") : sourceElement;
      const stateHtml = viewElement?.contentHtml && viewElement.contentHtml.trim().length > 0 ? viewElement.contentHtml : viewElement ? `<div style="white-space:pre-wrap;">${escapeHtml(viewElement.content ?? PLACEHOLDER_TEXT)}</div>` : "";
      if (normalizeHtml(html) === normalizeHtml(stateHtml)) {
        ;
        container.__lastKnownHtml = html;
        return;
      }
      const existingFrame = richTextMutationFrameRef.current[elementId];
      if (existingFrame) cancelAnimationFrame(existingFrame);
      richTextMutationFrameRef.current[elementId] = requestAnimationFrame(() => {
        delete richTextMutationFrameRef.current[elementId];
        const latestHtml = container.innerHTML;
        if (latestHtml === container.__lastKnownHtml) return;
        container.dispatchEvent(new Event("input", { bubbles: true }));
      });
    });
    observer.observe(container, {
      childList: true,
      characterData: true,
      subtree: true
    });
    richTextMutationObserversRef.current[elementId] = observer;
    container.__richTextMutationObserverElementId = elementId;
  };
  useEffect4(() => {
    if (typeof document === "undefined") return;
    const handler = () => {
      if (!selectedElement) return;
      const container = getTextContainer(selectedElement);
      if (!container) return;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const r = sel.getRangeAt(0);
      if (r && !r.collapsed && container.contains(r.commonAncestorContainer)) {
        lastTextSelectionRef.current = r.cloneRange();
        lastPropertiesTextSelectionRef.current = null;
      }
    };
    document.addEventListener("selectionchange", handler);
    document.addEventListener("mouseup", handler, true);
    return () => {
      document.removeEventListener("selectionchange", handler);
      document.removeEventListener("mouseup", handler, true);
    };
  }, [selectedElement]);
  const saveLiveSelection = () => {
    if (typeof window === "undefined") return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const r = sel.getRangeAt(0);
    if (!r) return;
    lastTextSelectionRef.current = r.cloneRange();
    lastPropertiesTextSelectionRef.current = null;
    const container = r.commonAncestorContainer.nodeType === Node.ELEMENT_NODE ? r.commonAncestorContainer.closest("[data-element-text]") : r.commonAncestorContainer.parentElement?.closest("[data-element-text]");
    if (container) {
      const elementId = container.getAttribute("data-element-text");
      if (elementId) {
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
        let currentOffset = 0;
        let startOffset = -1;
        let endOffset = -1;
        let node;
        while (node = walker.nextNode()) {
          const nodeLength = node.textContent?.length || 0;
          if (r.startContainer === node) {
            startOffset = currentOffset + r.startOffset;
          }
          if (r.endContainer === node) {
            endOffset = currentOffset + r.endOffset;
            break;
          }
          currentOffset += nodeLength;
        }
        if (startOffset < 0 || endOffset < 0) {
          const containerEl = container;
          const textBefore = container.textContent || containerEl.innerText || "";
          const rangeText = r.toString();
          if (rangeText) {
            const idx = textBefore.indexOf(rangeText, 0);
            if (idx >= 0) {
              startOffset = idx;
              endOffset = idx + rangeText.length;
            }
          } else {
            const containerText = container.textContent || "";
            startOffset = Math.floor(containerText.length / 2);
            endOffset = startOffset;
          }
        }
        if (startOffset >= 0 && endOffset >= 0) {
          lastTextSelectionOffsetRef.current = {
            start: startOffset,
            end: endOffset,
            elementId
          };
        }
      }
    }
  };
  const savePropertiesTextSelection = (elementId, target) => {
    const textarea = target || propertiesTextAreaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? start;
    lastPropertiesTextSelectionRef.current = { elementId, start, end };
  };
  const escapeHtml = (input) => input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const syncRichTextDomToState = (elements, forcedIds) => {
    if (typeof document === "undefined") return;
    elements.forEach((baseElement) => {
      const el = getElementForView(baseElement, activeEditorView);
      if (!(el.type === "text" || el.type === "heading")) return;
      const editingInProperties = document.activeElement === propertiesTextAreaRef.current;
      const forced = forcedIds?.has(el.id) === true;
      if (editingTextElement === el.id && !editingInProperties && !forced) return;
      if (focusedContentEditableRef.current === el.id && !editingInProperties && !forced) return;
      if (forced) delete contentLocksRef.current[el.id];
      releaseContentLock(el.id, el.contentHtml, "canvas-sync");
      if (contentLocksRef.current[el.id]) return;
      const container = document.querySelector(`[data-element-text="${el.id}"]`);
      if (!container) return;
      const rawHtml = el.contentHtml && el.contentHtml.trim().length > 0 ? el.contentHtml : `<div style="white-space:pre-wrap;">${escapeHtml(el.content || "")}</div>`;
      const desiredHtml = el.type === "heading" ? trimCenteredHeadingEdges(rawHtml, el.style.textAlign) : rawHtml;
      if (container.innerHTML !== desiredHtml) {
        container.innerHTML = desiredHtml;
        container.__lastKnownHtml = desiredHtml;
      }
    });
  };
  const syncRichTextDomRef = useRef3(() => {
  });
  useLayoutEffect(() => {
    syncRichTextDomRef.current = (ids, view) => {
      if (editorMountedRef.current && (!view || activeEditorView === view)) syncRichTextDomToState(editorElements, ids);
    };
    syncRichTextDomRef.current();
  }, [editorElements, activeEditorView, editingTextElement]);
  const toSimpleHtml = (input, logoReferenceHtml = "") => expandInlineLogoTokens(escapeHtml(input).replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\n/g, "<br/>"), EMAIL_INLINE_BRAND2, document, logoReferenceHtml);
  const wrapHtmlSelectionWithLink = (html, selStart, selEnd, url) => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(inlineLogoHtmlToTokens(html || "", EMAIL_INLINE_BRAND2, document), "text/html");
      const root = doc.body;
      const findDomPos = (idx) => {
        let pos = 0;
        const walk = (node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            const text = node.nodeValue || "";
            const len = text.length;
            if (idx <= pos + len) {
              return { node, offset: Math.max(0, idx - pos) };
            }
            pos += len;
            return null;
          }
          if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node;
            if (el.tagName === "BR") {
              const parent = el.parentNode;
              if (!parent) return null;
              const kids = Array.from(parent.childNodes);
              const childIndex = kids.indexOf(el);
              if (idx === pos) return { node: parent, offset: Math.max(0, childIndex) };
              if (idx === pos + 1) return { node: parent, offset: Math.max(0, childIndex + 1) };
              pos += 1;
              return null;
            }
            for (const child of Array.from(node.childNodes)) {
              const found2 = walk(child);
              if (found2) return found2;
            }
          }
          return null;
        };
        const found = walk(root);
        return found || { node: root, offset: root.childNodes.length };
      };
      const start = Math.max(0, Math.min(selStart, selEnd));
      const end = Math.max(0, Math.max(selStart, selEnd));
      if (start === end) return expandInlineLogoTokens(root.innerHTML, EMAIL_INLINE_BRAND2, doc, html);
      const sp = findDomPos(start);
      const ep = findDomPos(end);
      const startEl = sp.node.nodeType === Node.TEXT_NODE ? sp.node.parentElement : sp.node;
      const existingAnchor = startEl?.closest?.("a");
      if (existingAnchor) {
        existingAnchor.setAttribute("href", url);
        return expandInlineLogoTokens(root.innerHTML, EMAIL_INLINE_BRAND2, doc, html);
      }
      const range = doc.createRange();
      range.setStart(sp.node, sp.offset);
      range.setEnd(ep.node, ep.offset);
      const fragment = range.extractContents();
      const anchors = Array.from(fragment.querySelectorAll?.("a") || []);
      anchors.forEach((a2) => {
        const parent = a2.parentNode;
        if (!parent) return;
        while (a2.firstChild) parent.insertBefore(a2.firstChild, a2);
        parent.removeChild(a2);
      });
      const a = doc.createElement("a");
      a.setAttribute("href", url);
      a.appendChild(fragment);
      range.insertNode(a);
      return expandInlineLogoTokens(root.innerHTML, EMAIL_INLINE_BRAND2, doc, html);
    } catch {
      return html || "";
    }
  };
  const wrapHtmlSelectionWithInlineElement = (html, selStart, selEnd, createWrapper) => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(inlineLogoHtmlToTokens(html || "", EMAIL_INLINE_BRAND2, document), "text/html");
      const root = doc.body;
      const findDomPos = (idx) => {
        let pos = 0;
        const walk = (node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            const text = node.nodeValue || "";
            const len = text.length;
            if (idx <= pos + len) {
              return { node, offset: Math.max(0, idx - pos) };
            }
            pos += len;
            return null;
          }
          if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node;
            if (el.tagName === "BR") {
              const parent = el.parentNode;
              if (!parent) return null;
              const kids = Array.from(parent.childNodes);
              const childIndex = kids.indexOf(el);
              if (idx <= pos + 1)
                return {
                  node: parent,
                  offset: Math.max(0, childIndex + (idx > pos ? 1 : 0))
                };
              pos += 1;
              return null;
            }
            for (const child of Array.from(node.childNodes)) {
              const found = walk(child);
              if (found) return found;
            }
          }
          return null;
        };
        return walk(root) || { node: root, offset: root.childNodes.length };
      };
      const start = Math.max(0, Math.min(selStart, selEnd));
      const end = Math.max(0, Math.max(selStart, selEnd));
      if (start === end) return expandInlineLogoTokens(root.innerHTML, EMAIL_INLINE_BRAND2, doc, html);
      const sp = findDomPos(start);
      const ep = findDomPos(end);
      const range = doc.createRange();
      range.setStart(sp.node, sp.offset);
      range.setEnd(ep.node, ep.offset);
      const wrapper = createWrapper(doc);
      const fragment = range.extractContents();
      wrapper.appendChild(fragment);
      clearNestedTextColors(wrapper);
      range.insertNode(wrapper);
      return expandInlineLogoTokens(root.innerHTML, EMAIL_INLINE_BRAND2, doc, html);
    } catch {
      return html || "";
    }
  };
  const applyGapBelowHtmlSelection = (html, start, end, gap) => {
    const tokens = inlineLogoHtmlToTokens(html || "", EMAIL_INLINE_BRAND2, document);
    return expandInlineLogoTokens(setSelectedLineGap(tokens, start, end, gap, document), EMAIL_INLINE_BRAND2, document, html);
  };
  const getPropertiesTextSelection = (elementId) => {
    const saved = lastPropertiesTextSelectionRef.current?.elementId === elementId ? lastPropertiesTextSelectionRef.current : null;
    if (saved) return saved;
    const textarea = propertiesTextAreaRef.current;
    if (!textarea) return null;
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? start;
    return { elementId, start, end };
  };
  const getSelectedPropertiesTextRange = (elementId) => {
    const textarea = propertiesTextAreaRef.current;
    const current = textarea && typeof document !== "undefined" && document.activeElement === textarea ? {
      elementId,
      start: textarea.selectionStart ?? 0,
      end: textarea.selectionEnd ?? textarea.selectionStart ?? 0
    } : null;
    const saved = lastPropertiesTextSelectionRef.current?.elementId === elementId ? lastPropertiesTextSelectionRef.current : null;
    const selection = current || saved;
    if (!selection) return null;
    if (selection.start === selection.end) return null;
    return selection;
  };
  const preparePropertiesTextFormat = (elementId) => {
    const container = getTextContainer(elementId);
    const liveSelection = typeof window !== "undefined" ? window.getSelection() : null;
    const liveRange = liveSelection?.rangeCount ? liveSelection.getRangeAt(0) : null;
    if (container && liveRange && !liveRange.collapsed && container.contains(liveRange.commonAncestorContainer)) {
      propertiesTextFormatSourceRef.current = "canvas";
      saveLiveSelection();
      return;
    }
    const selection = getSelectedPropertiesTextRange(elementId);
    if (selection) {
      lastPropertiesTextSelectionRef.current = selection;
      propertiesTextFormatSourceRef.current = "properties";
      return;
    }
    propertiesTextFormatSourceRef.current = "canvas";
    saveLiveSelection();
  };
  const runPropertiesTextFormat = (elementId, propertiesAction, canvasAction) => {
    if (propertiesTextFormatSourceRef.current === "properties") {
      propertiesAction();
      return;
    }
    saveLiveSelection();
    canvasAction();
  };
  const applyPropertiesInlineFormat = (elementId, format, value) => {
    const element = editorElements.find((el) => el.id === elementId);
    if (!element || !(element.type === "text" || element.type === "heading")) return;
    const selection = getPropertiesTextSelection(elementId);
    if (!selection) return;
    let start = Math.max(0, Math.min(selection.start, selection.end));
    let end = Math.max(0, Math.max(selection.start, selection.end));
    const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    const sourcePlain = viewElement.content || element.content || "";
    start = Math.min(start, sourcePlain.length);
    end = Math.min(end, sourcePlain.length);
    if (start === end) return;
    const baseHtml = sanitizeMinimalHtml(viewElement.contentHtml && viewElement.contentHtml.trim().length > 0 ? viewElement.contentHtml : toSimpleHtml(sourcePlain), getElementParagraphSpacing(viewElement));
    let nextHtml = baseHtml;
    if (format === "link") {
      const url = typeof value === "string" ? value.trim() : "";
      if (!url) return;
      nextHtml = wrapHtmlSelectionWithLink(baseHtml, start, end, url);
    } else {
      nextHtml = wrapHtmlSelectionWithInlineElement(baseHtml, start, end, (doc) => {
        if (format === "bold") return doc.createElement("strong");
        if (format === "italic") return doc.createElement("em");
        if (format === "underline") return doc.createElement("u");
        const span = doc.createElement("span");
        if (format === "color" && typeof value === "string" && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) {
          span.style.color = value;
        } else if (format === "fontSize") {
          span.style.fontSize = `${clampTextFontSize(parseInt(value || "", 10))}px`;
        }
        return span;
      });
    }
    const snapshot = buildTextSnapshotFromHtml(sanitizeMinimalHtml(nextHtml, getElementParagraphSpacing(viewElement)), sourcePlain, getElementParagraphSpacing(viewElement));
    const htmlForSave = snapshot.html;
    const plain = snapshot.plain;
    const newHeight = shouldMeasureHtml(htmlForSave) ? measureHtmlHeight(htmlForSave, viewElement.style) : measureAutoHeight(plain, viewElement.style, element.type);
    commitTextFormattingUpdate(
      elementId,
      {
        content: plain,
        contentHtml: htmlForSave,
        style: { ...viewElement.style, height: newHeight }
      },
      "Formatted selected text"
    );
    const container = getTextContainer(elementId);
    if (container && container.innerHTML !== htmlForSave) {
      container.innerHTML = htmlForSave;
    }
  };
  const applySelectedTextGap = (elementId, gap, selection) => {
    const element = editorElements.find((candidate) => candidate.id === elementId);
    if (!element || !(element.type === "text" || element.type === "heading") || !selection) return;
    const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    const sourcePlain = viewElement.content || element.content || "";
    const start = Math.max(0, Math.min(sourcePlain.length, Math.min(selection.start, selection.end)));
    const end = Math.max(0, Math.min(sourcePlain.length, Math.max(selection.start, selection.end)));
    if (start === end) return;
    const paragraphSpacing = getElementParagraphSpacing(viewElement);
    const baseHtml = sanitizeMinimalHtml(
      viewElement.contentHtml && viewElement.contentHtml.trim().length > 0 ? viewElement.contentHtml : toSimpleHtml(sourcePlain),
      paragraphSpacing
    );
    const nextHtml = applyGapBelowHtmlSelection(baseHtml, start, end, gap);
    const snapshot = buildTextSnapshotFromHtml(sanitizeMinimalHtml(nextHtml, paragraphSpacing), sourcePlain, paragraphSpacing);
    const newHeight = shouldMeasureHtml(snapshot.html) ? measureHtmlHeight(snapshot.html, viewElement.style) : measureAutoHeight(snapshot.plain, viewElement.style, element.type);
    commitTextFormattingUpdate(
      elementId,
      {
        content: snapshot.plain,
        contentHtml: snapshot.html,
        style: { ...viewElement.style, height: newHeight }
      },
      "Changed gap below selected text"
    );
    const container = getTextContainer(elementId);
    if (container && container.innerHTML !== snapshot.html) {
      container.innerHTML = snapshot.html;
    }
  };
  const applyPropertiesSelectedTextGap = (elementId, gap) => {
    const selection = getPropertiesTextSelection(elementId);
    applySelectedTextGap(elementId, gap, selection ? { start: selection.start, end: selection.end } : null);
  };
  const applyCanvasSelectedTextGap = (elementId, gap) => {
    const selection = lastTextSelectionOffsetRef.current?.elementId === elementId ? lastTextSelectionOffsetRef.current : null;
    applySelectedTextGap(elementId, gap, selection ? { start: selection.start, end: selection.end } : null);
  };
  const applyCanvasSelectedFontSize = (elementId, size) => {
    const safeSize = clampTextFontSize(size);
    return applyInlineWrapToSelection(elementId, `<span style="font-size:${safeSize}px">`, "</span>");
  };
  const captureTextColorSelection = (elementId) => {
    textColorSelectionRef.current = null;
    const propertiesTextarea = propertiesTextAreaRef.current;
    if (propertiesTextarea && document.activeElement === propertiesTextarea) {
      const { selectionStart: start, selectionEnd: end } = propertiesTextarea;
      if (start !== end) textColorSelectionRef.current = { elementId, view: activeEditorView, source: "properties", start, end };
      return;
    }
    const editingTextarea = textEditRef.current;
    if (editingTextarea && document.activeElement === editingTextarea) {
      const { selectionStart: start, selectionEnd: end } = editingTextarea;
      if (start !== end) textColorSelectionRef.current = { elementId, view: activeEditorView, source: "editing", start, end };
      return;
    }
    const container = getTextContainer(elementId);
    const selection = window.getSelection();
    const range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    if (container && range && !range.collapsed && container.contains(range.commonAncestorContainer)) {
      const frozen = captureFontSizeRange(container, range);
      if (frozen) textColorSelectionRef.current = { elementId, view: activeEditorView, source: "canvas", selection: frozen };
      return;
    }
    const savedProperties = lastPropertiesTextSelectionRef.current;
    if (savedProperties?.elementId === elementId && savedProperties.start !== savedProperties.end) {
      textColorSelectionRef.current = { ...savedProperties, view: activeEditorView, source: "properties" };
      return;
    }
    const savedRange = lastTextSelectionRef.current;
    if (container && savedRange && !savedRange.collapsed && container.contains(savedRange.commonAncestorContainer)) {
      const frozen = captureFontSizeRange(container, savedRange);
      if (frozen) textColorSelectionRef.current = { elementId, view: activeEditorView, source: "canvas", selection: frozen };
    }
  };
  const applyTextColorFromProperties = (elementId, color) => {
    const selection = textColorSelectionRef.current;
    if (selection?.elementId === elementId && selection.view === activeEditorView) {
      if (selection.source === "properties") {
        lastPropertiesTextSelectionRef.current = selection;
        applyPropertiesInlineFormat(elementId, "color", color);
        return;
      }
      if (selection.source === "editing") {
        lastTextareaSelectionRef.current = selection;
        applyColorToSelection(color);
        return;
      }
      const element2 = editorElements.find((item) => item.id === elementId);
      if (!element2) return;
      const output = getElementForView(element2, activeEditorView);
      const html = colorCapturedTextSelection(selection.selection, color, document);
      if (html === null) return;
      const safeHtml = sanitizeMinimalHtml(html, getElementParagraphSpacing(output), output.contentHtml);
      commitTextFormattingUpdate(elementId, { content: output.content, contentHtml: safeHtml, style: { ...output.style } }, "Changed highlighted text colour");
      setContentLock(elementId, safeHtml, "color");
      const container = getTextContainer(elementId);
      if (container) container.innerHTML = safeHtml;
      return;
    }
    const element = editorElements.find((candidate) => candidate.id === elementId);
    if (!element) return;
    const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    updateElementInActiveView(elementId, { style: { ...viewElement.style, color } });
  };
  const captureNormalFontSizeSelection = (elementId, previousTarget) => {
    const element = editorElements.find((item) => item.id === elementId);
    if (!element) return;
    const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    let selection = null;
    if (element.type === "text" || element.type === "heading") {
      const source = previousTarget || document.activeElement;
      const textarea = [propertiesTextAreaRef.current, textEditRef.current].find((input) => input && input === source);
      if (textarea) {
        selection = captureFontSizeOffsets(viewElement.contentHtml || toSimpleHtml(viewElement.content || ""), textarea.selectionStart, textarea.selectionEnd, document);
      } else {
        const container = getTextContainer(elementId), selected = window.getSelection();
        if (container && selected?.rangeCount) selection = captureFontSizeRange(container, selected.getRangeAt(0));
      }
    }
    fontSizeSelectionRef.current = { elementId, view: activeEditorView, selection };
  };
  const applyNormalFontSize = (elementId, size) => {
    const element = editorElements.find((item) => item.id === elementId);
    if (!element) return;
    const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    const captured = fontSizeSelectionRef.current;
    const selection = captured?.elementId === elementId && captured.view === activeEditorView ? captured.selection : null;
    const fontSize = clampTextFontSize(size);
    const html = selection ? resizeFontSizeSelection(selection, fontSize, document) : clearHtmlFontSizes(viewElement.contentHtml || toSimpleHtml(viewElement.content || ""), document);
    if (html === null) return;
    const snapshot = buildTextSnapshotFromHtml(sanitizeMinimalHtml(html, getElementParagraphSpacing(viewElement), viewElement.contentHtml), viewElement.content || "", getElementParagraphSpacing(viewElement));
    const style = { ...viewElement.style, ...!selection ? { fontSize } : {} };
    const isText = element.type === "text" || element.type === "heading";
    const height = isText ? Math.max(style.height, measureHtmlHeight(snapshot.html, style, element.type)) : style.height;
    if (isText) setContentLock(elementId, snapshot.html, "font-size");
    if (!interactionRef.current.active) beginTextInteraction();
    commitTextFormattingUpdate(elementId, {
      ...isText ? { content: snapshot.plain, contentHtml: snapshot.html } : {},
      style: { ...style, height }
    }, selection ? "Changed highlighted text size" : "Changed whole text size", true);
    const container = isText ? getTextContainer(elementId) : null;
    if (container) {
      ;
      container.__lastKnownHtml = snapshot.html;
      if (container.innerHTML !== snapshot.html) container.innerHTML = snapshot.html;
    }
  };
  const captureLogoSelection = (elementId, source = document.activeElement) => {
    const element = editorElements.find((item) => item.id === elementId);
    if (!element) return;
    const output = getElementForView(element, activeEditorView);
    const textarea = [propertiesTextAreaRef.current, textEditRef.current].find((input) => input && input === source);
    const container = getTextContainer(elementId), selected = window.getSelection();
    const range = selected?.rangeCount ? selected.getRangeAt(0) : null;
    const selection = textarea ? captureInlineLogoOffsets(output.contentHtml || toSimpleHtml(output.content || ""), textarea.selectionStart, textarea.selectionEnd, EMAIL_INLINE_BRAND2, document) : container && range && container.contains(range.commonAncestorContainer) ? captureInlineLogoRange(container, range) : null;
    inlineLogoSelectionRef.current = { elementId, view: activeEditorView, selection };
  };
  const applyInlineLogo = (elementId, remove = false) => {
    const element = editorElements.find((item) => item.id === elementId);
    if (!element || !(element.type === "text" || element.type === "heading")) return;
    const output = getElementForView(element, activeEditorView), captured = inlineLogoSelectionRef.current;
    const selection = captured?.elementId === elementId && captured.view === activeEditorView ? captured.selection : null;
    inlineLogoSelectionRef.current = null;
    const pendingExit = richTextBlurExitTimeoutsRef.current[elementId];
    if (pendingExit) {
      clearTimeout(pendingExit);
      delete richTextBlurExitTimeoutsRef.current[elementId];
    }
    if (editingTextElement === elementId) {
      focusedContentEditableRef.current = null;
      setTextEditingActive(false);
      setEditingTextElement(null);
    }
    const base = output.contentHtml || toSimpleHtml(output.content || "");
    const raw = remove ? removeInlineLogoHtml(base, EMAIL_INLINE_BRAND2, document) : insertInlineLogoHtml(base, selection, EMAIL_INLINE_BRAND2, document);
    const snapshot = buildTextSnapshotFromHtml(expandInlineLogoTokens(raw, EMAIL_INLINE_BRAND2, document, base), output.content || "", getElementParagraphSpacing(output));
    const height = Math.max(output.style.height, measureHtmlHeight(snapshot.html, output.style), remove ? 0 : EMAIL_INLINE_BRAND2.height + 8);
    beginTextInteraction();
    commitTextFormattingUpdate(elementId, { content: snapshot.plain, contentHtml: snapshot.html, style: { ...output.style, height } }, remove ? "Used brand name instead of logo" : "Inserted inline logo");
    setContentLock(elementId, snapshot.html, "inline-logo");
    const container = getTextContainer(elementId);
    if (container) {
      container.innerHTML = snapshot.html;
      container.__lastKnownHtml = snapshot.html;
    }
  };
  const beginLogoSizing = () => {
    logoSizingRef.current = true;
    beginTextInteraction();
  };
  const finishLogoSizing = () => {
    logoSizingRef.current = false;
    setLogoSizeDraft(null);
    beginTextInteraction();
  };
  const applyInlineLogoSize = (elementId, requested) => {
    const element = editorElements.find((item) => item.id === elementId);
    if (!element || !Number.isFinite(requested)) return;
    const output = getElementForView(element, activeEditorView);
    if (!(output.contentHtml || "").includes(EMAIL_INLINE_BRAND2.src)) return;
    const maxWidth = Math.max(24, Math.min(400, output.style.width - 2 * (output.style.padding || 0) - 8));
    const width = Math.max(24, Math.min(maxWidth, Math.round(requested)));
    if (width === getInlineLogoWidth(output.contentHtml || "", EMAIL_INLINE_BRAND2, document)) return;
    const raw = resizeInlineLogoHtml(output.contentHtml || "", width, EMAIL_INLINE_BRAND2, document);
    const snapshot = buildTextSnapshotFromHtml(raw, output.content || "", getElementParagraphSpacing(output));
    const measured = measureHtmlHeight(snapshot.html, output.style);
    const manualHeight = activeEditorView === "mobile" ? element.mobile?.manualHeight : element.manualHeight;
    const height = manualHeight ? output.style.height : Math.max(output.style.height, measured);
    const phone = activeEditorView === "desktop" ? getElementForView(element, "mobile") : null;
    const pendingExit = richTextBlurExitTimeoutsRef.current[elementId];
    if (pendingExit) {
      clearTimeout(pendingExit);
      delete richTextBlurExitTimeoutsRef.current[elementId];
    }
    if (editingTextElement === elementId) {
      focusedContentEditableRef.current = null;
      setTextEditingActive(false);
      setEditingTextElement(null);
    }
    if (!logoSizingRef.current) beginTextInteraction();
    commitTextFormattingUpdate(elementId, {
      content: snapshot.plain,
      contentHtml: snapshot.html,
      style: { ...output.style, height },
      ...phone ? { mobile: { ...element.mobile, content: phone.content, contentHtml: phone.contentHtml || toSimpleHtml(phone.content || ""), style: { ...phone.style } } } : {}
    }, "Changed inline logo size");
    setContentLock(elementId, snapshot.html, "inline-logo-size");
    const container = getTextContainer(elementId);
    if (container) {
      container.innerHTML = snapshot.html;
      container.__lastKnownHtml = snapshot.html;
    }
  };
  const renderInlineLogoControl = (element) => {
    const output = getElementForView(element, activeEditorView);
    const inserted = (output.contentHtml || "").includes(EMAIL_INLINE_BRAND2.src);
    const width = inserted ? getInlineLogoWidth(output.contentHtml || "", EMAIL_INLINE_BRAND2, document) : EMAIL_INLINE_BRAND2.width;
    const maxWidth = Math.max(width, Math.max(24, Math.min(400, output.style.width - 2 * (output.style.padding || 0) - 8)));
    const draft = logoSizeDraft?.elementId === element.id && logoSizeDraft.view === activeEditorView ? logoSizeDraft.value : null;
    return /* @__PURE__ */ jsxs4("div", { className: "mt-2 space-y-1", children: [
      /* @__PURE__ */ jsxs4(
        "button",
        {
          type: "button",
          "aria-label": inserted ? "Use name instead" : "Insert logo",
          onMouseDown: (event) => {
            event.preventDefault();
            captureLogoSelection(element.id);
          },
          onFocus: (event) => {
            if (!inlineLogoSelectionRef.current) captureLogoSelection(element.id, event.relatedTarget);
          },
          onClick: () => applyInlineLogo(element.id, inserted),
          className: "inline-flex items-center gap-2 rounded border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700 hover:bg-green-50",
          children: [
            /* @__PURE__ */ jsx6(Image2, { className: "h-3.5 w-3.5" }),
            inserted ? "Use name instead" : "Insert logo"
          ]
        }
      ),
      inserted && /* @__PURE__ */ jsxs4("div", { className: "rounded-md border border-slate-200 bg-white p-2", children: [
        /* @__PURE__ */ jsxs4("div", { className: "mb-1.5 flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsx6("label", { htmlFor: `logo-width-${element.id}-${activeEditorView}`, className: "text-xs font-medium text-slate-700", children: "Logo size" }),
          /* @__PURE__ */ jsxs4("span", { className: "inline-flex items-center gap-1 text-xs text-slate-500", children: [
            /* @__PURE__ */ jsx6(
              "input",
              {
                id: `logo-width-${element.id}-${activeEditorView}`,
                "aria-label": "Logo width",
                type: "number",
                min: "24",
                max: maxWidth,
                value: draft ?? width,
                onFocus: (event) => {
                  beginLogoSizing();
                  setLogoSizeDraft({ elementId: element.id, view: activeEditorView, value: event.currentTarget.value });
                },
                onChange: (event) => {
                  const value = event.target.value;
                  setLogoSizeDraft({ elementId: element.id, view: activeEditorView, value });
                  if (value !== "" && Number(value) >= 24 && Number(value) <= maxWidth) applyInlineLogoSize(element.id, Number(value));
                },
                onBlur: (event) => {
                  if (event.currentTarget.value !== "" && Number(event.currentTarget.value) !== width) applyInlineLogoSize(element.id, Number(event.currentTarget.value));
                  finishLogoSizing();
                },
                className: "w-16 rounded border border-slate-300 px-1.5 py-1 text-right text-xs text-slate-700"
              }
            ),
            "px"
          ] })
        ] }),
        /* @__PURE__ */ jsx6("input", { "aria-label": "Logo size", type: "range", min: "24", max: maxWidth, step: "1", value: width, onPointerDown: beginLogoSizing, onPointerUp: finishLogoSizing, onBlur: finishLogoSizing, onChange: (event) => applyInlineLogoSize(element.id, Number(event.target.value)), className: "block w-full accent-green-600" }),
        /* @__PURE__ */ jsxs4("p", { className: "mt-1 text-xs text-slate-500", children: [
          activeEditorView === "mobile" ? "Phone" : "Desktop",
          " only. Shape stays in proportion."
        ] })
      ] }),
      /* @__PURE__ */ jsx6("p", { className: "text-xs text-slate-500", children: inserted ? "The [Logo] marker keeps the logo in this text box." : "Highlight the name to replace it, or place the cursor where you want the logo." })
    ] });
  };
  const renderNormalFontSizeControl = (element, style) => {
    const draft = fontSizeDraft?.elementId === element.id && fontSizeDraft.view === activeEditorView ? fontSizeDraft : null;
    return /* @__PURE__ */ jsxs4("div", { children: [
      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", htmlFor: `normal-font-size-${element.id}-${activeEditorView}`, children: "Font Size" }),
      /* @__PURE__ */ jsx6(
        "input",
        {
          id: `normal-font-size-${element.id}-${activeEditorView}`,
          "aria-label": "Font Size",
          type: "number",
          min: "8",
          max: "120",
          value: draft?.value ?? Math.round(style.fontSize || 16),
          onMouseDown: (event) => {
            if (document.activeElement !== event.currentTarget) captureNormalFontSizeSelection(element.id);
          },
          onFocus: (event) => {
            if (fontSizeSelectionRef.current?.elementId !== element.id || fontSizeSelectionRef.current.view !== activeEditorView) captureNormalFontSizeSelection(element.id, event.relatedTarget);
            const pendingExit = richTextBlurExitTimeoutsRef.current[element.id];
            if (pendingExit) {
              clearTimeout(pendingExit);
              delete richTextBlurExitTimeoutsRef.current[element.id];
            }
            if (editingTextElement === element.id) {
              focusedContentEditableRef.current = null;
              setTextEditingActive(false);
              setEditingTextElement(null);
              interactionRef.current = { active: false, pushed: false };
            }
            beginTextInteraction();
            setFontSizeDraft({ elementId: element.id, view: activeEditorView, value: event.currentTarget.value });
          },
          onChange: (event) => {
            const value = event.target.value;
            setFontSizeDraft({ elementId: element.id, view: activeEditorView, value });
            if (value !== "" && Number(value) >= 8 && Number(value) <= 120) applyNormalFontSize(element.id, Number(value));
          },
          onBlur: (event) => {
            const value = Number(event.currentTarget.value);
            if (event.currentTarget.value !== "" && (value < 8 || value > 120)) applyNormalFontSize(element.id, value);
            fontSizeSelectionRef.current = null;
            setFontSizeDraft(null);
            interactionRef.current = { active: false, pushed: false };
          },
          onKeyDown: (event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          },
          className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
        }
      ),
      (element.type === "text" || element.type === "heading") && /* @__PURE__ */ jsx6("p", { className: "mt-1 text-xs text-gray-500", children: "Changes highlighted words, or the whole text box when nothing is highlighted." })
    ] });
  };
  const updateTextSpacing = (elementId, patch) => {
    const element = editorElements.find((el) => el.id === elementId);
    if (!element || !(element.type === "text" || element.type === "heading")) return;
    const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    const nextStyle = {
      ...viewElement.style,
      ...patch.lineHeight !== void 0 ? { lineHeight: clampLineHeight(patch.lineHeight) } : {},
      ...patch.paragraphSpacing !== void 0 ? { paragraphSpacing: clampParagraphSpacing(patch.paragraphSpacing) } : {}
    };
    const paragraphSpacing = getElementParagraphSpacing({ style: nextStyle });
    const sourcePlain = viewElement.content || element.content || "";
    const baseHtml = viewElement.contentHtml && viewElement.contentHtml.trim().length > 0 ? viewElement.contentHtml : toSimpleHtml(sourcePlain);
    const spacedHtml = prepareEmailTextBoxSpacingHtml(baseHtml, patch.lineHeight !== void 0 ? nextStyle.lineHeight : void 0, patch.paragraphSpacing, document);
    const htmlForSave = normalizeHtmlForSave(spacedHtml, paragraphSpacing);
    const plain = plainFromHtml(htmlForSave, sourcePlain);
    const measure = (html, style) => shouldMeasureHtml(html) ? measureHtmlHeight(html, style, element.type) : measureAutoHeight(plain, style, element.type);
    const oldHeight = measure(baseHtml, { ...viewElement.style, lineHeight: viewElement.style.lineHeight || (element.type === "heading" ? 1.2 : 1.4) });
    const measuredHeight = measure(htmlForSave, nextStyle);
    const newHeight = Math.max(measuredHeight, viewElement.style.height + measuredHeight - oldHeight);
    commitTextFormattingUpdate(elementId, {
      content: plain,
      contentHtml: htmlForSave,
      style: { ...nextStyle, height: newHeight }
    }, "Changed text spacing", true);
    const container = getTextContainer(elementId);
    if (container && container.innerHTML !== htmlForSave) {
      container.innerHTML = htmlForSave;
    }
  };
  const linkPropertiesTextSelection = async (elementId) => {
    const canApply = guardPromptedEdit();
    const url = typeof window !== "undefined" ? await askInline("Enter URL", "https://") : null;
    if (!url || !canApply()) return;
    applyPropertiesInlineFormat(elementId, "link", url);
  };
  const renderSelectedTextControls = (element, viewStyle) => /* @__PURE__ */ jsxs4("div", { className: "rounded-md border border-gray-200 bg-gray-50 p-2", children: [
    /* @__PURE__ */ jsx6("div", { className: "text-xs font-medium text-gray-700 mb-2", children: "Selected Text" }),
    /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap items-center gap-1.5", children: [
      [
        {
          label: "Bold",
          icon: /* @__PURE__ */ jsx6(IconBold, { className: "w-4 h-4" }),
          propertiesAction: () => applyPropertiesInlineFormat(element.id, "bold"),
          canvasAction: () => toggleBoldForSelection(),
          stylePatch: { fontWeight: /^(bold|bolder|[6-9]00)$/.test(viewStyle.fontWeight || "") ? "normal" : "bold" }
        },
        {
          label: "Italic",
          icon: /* @__PURE__ */ jsx6(IconItalic, { className: "w-4 h-4" }),
          propertiesAction: () => applyPropertiesInlineFormat(element.id, "italic"),
          canvasAction: () => toggleItalicForSelection(),
          stylePatch: { fontStyle: viewStyle.fontStyle === "italic" ? "normal" : "italic" }
        },
        {
          label: "Underline",
          icon: /* @__PURE__ */ jsx6(IconUnderline, { className: "w-4 h-4" }),
          propertiesAction: () => applyPropertiesInlineFormat(element.id, "underline"),
          canvasAction: () => toggleUnderlineForSelection(),
          stylePatch: { textDecoration: viewStyle.textDecoration === "underline" ? "none" : "underline" }
        }
      ].map((item) => /* @__PURE__ */ jsx6(
        "button",
        {
          type: "button",
          title: item.label,
          onMouseDown: (e) => {
            e.preventDefault();
            preparePropertiesTextFormat(element.id);
          },
          onClick: () => {
            preparePropertiesTextFormat(element.id);
            if (getSelectedPropertiesTextRange(element.id) || hasActiveSelectionInElement(element.id)) {
              runPropertiesTextFormat(element.id, item.propertiesAction, item.canvasAction);
              return;
            }
            const nextStyle = { ...viewStyle, ...item.stylePatch };
            const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
            const html = viewElement.contentHtml || "";
            const height = shouldMeasureHtml(html) ? measureHtmlHeight(html, nextStyle) : measureAutoHeight(viewElement.content || "", nextStyle, element.type);
            commitTextFormattingUpdate(element.id, { style: { ...nextStyle, height: Math.max(viewStyle.height, height) } }, `Toggled ${item.label.toLowerCase()}`);
          },
          className: "h-8 w-8 inline-flex items-center justify-center rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-100",
          children: item.icon
        },
        item.label
      )),
      /* @__PURE__ */ jsx6(
        EmailColorInput,
        {
          compact: true,
          label: "Selected text colour",
          value: viewStyle.color || "#374151",
          onBeforeOpen: () => captureTextColorSelection(element.id),
          onChange: (color) => applyTextColorFromProperties(element.id, color),
          className: "h-8 w-8 justify-center rounded border border-gray-300"
        },
        `${element.id}-${activeEditorView}-selected-text-color`
      ),
      /* @__PURE__ */ jsxs4("label", { className: "h-8 inline-flex items-center gap-1 rounded border border-gray-300 bg-white px-2 text-xs text-gray-700", children: [
        "Size",
        /* @__PURE__ */ jsx6(
          "select",
          {
            defaultValue: String(viewStyle.fontSize || 16),
            title: "Selected text size",
            onMouseDown: (e) => {
              e.stopPropagation();
              preparePropertiesTextFormat(element.id);
            },
            onChange: (e) => {
              const size = clampTextFontSize(parseInt(e.target.value, 10) || viewStyle.fontSize || 16);
              runPropertiesTextFormat(
                element.id,
                () => applyPropertiesInlineFormat(element.id, "fontSize", String(size)),
                () => applyCanvasSelectedFontSize(element.id, size)
              );
            },
            className: "h-6 w-16 border-0 bg-white p-0 text-xs text-gray-900 focus:outline-none",
            children: selectedTextSizeOptions.map((size) => /* @__PURE__ */ jsxs4("option", { value: size, children: [
              size,
              "px"
            ] }, size))
          },
          `${element.id}-${activeEditorView}-selected-text-size`
        )
      ] }),
      /* @__PURE__ */ jsxs4("label", { className: "h-8 inline-flex items-center gap-1 rounded border border-gray-300 bg-white px-2 text-xs text-gray-700", children: [
        "Gap below",
        /* @__PURE__ */ jsxs4(
          "select",
          {
            defaultValue: "",
            title: "Gap below selected text",
            onMouseDown: (e) => {
              e.stopPropagation();
              preparePropertiesTextFormat(element.id);
            },
            onChange: (e) => {
              if (e.target.value === "") return;
              const gap = clampParagraphSpacing(parseInt(e.target.value, 10));
              runPropertiesTextFormat(
                element.id,
                () => applyPropertiesSelectedTextGap(element.id, gap),
                () => applyCanvasSelectedTextGap(element.id, gap)
              );
            },
            className: "h-6 w-20 border-0 bg-white p-0 text-xs text-gray-900 focus:outline-none",
            children: [
              /* @__PURE__ */ jsx6("option", { value: "", disabled: true, children: "Choose" }),
              selectedTextGapOptions.map((option) => /* @__PURE__ */ jsx6("option", { value: option.value, children: option.label }, option.value))
            ]
          },
          `${element.id}-${activeEditorView}-selected-text-gap`
        )
      ] }),
      /* @__PURE__ */ jsx6(
        "button",
        {
          type: "button",
          title: "Link",
          onMouseDown: (e) => {
            e.preventDefault();
            preparePropertiesTextFormat(element.id);
            runPropertiesTextFormat(
              element.id,
              () => linkPropertiesTextSelection(element.id),
              () => insertLinkForCurrentText()
            );
          },
          className: "h-8 w-8 inline-flex items-center justify-center rounded border border-gray-300 bg-white text-gray-700 hover:bg-gray-100",
          children: /* @__PURE__ */ jsx6(Link2, { className: "w-4 h-4" })
        }
      )
    ] }),
    renderInlineLogoControl(element)
  ] });
  const insertLinkForCurrentText = async () => {
    const canApply = guardPromptedEdit();
    const targetId = editingTextElement || selectedElement;
    if (!targetId) return;
    const element = editorElements.find((el) => el.id === targetId);
    if (!element || !(element.type === "text" || element.type === "heading")) return;
    const url = typeof window !== "undefined" ? await askInline("Enter URL", "https://") : null;
    if (!url || !canApply()) return;
    if (editingTextElement === targetId && textEditRef.current) {
      const plainSource = tempTextContent;
      let selStart = lastTextareaSelectionRef.current?.start ?? textEditRef.current.selectionStart ?? 0;
      let selEnd = lastTextareaSelectionRef.current?.end ?? textEditRef.current.selectionEnd ?? selStart;
      if (selStart === selEnd) {
        selStart = 0;
        selEnd = plainSource.length;
      }
      const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
      const paragraphSpacing = getElementParagraphSpacing(viewElement);
      const baseHtml = sanitizeMinimalHtml(viewElement.contentHtml && viewElement.contentHtml.trim().length > 0 ? viewElement.contentHtml : toSimpleHtml(plainSource), paragraphSpacing);
      const linkedHtmlRaw = wrapHtmlSelectionWithLink(baseHtml, selStart, selEnd, url);
      const linkedHtml = sanitizeMinimalHtml(linkedHtmlRaw, paragraphSpacing);
      const newHeight = measureAutoHeight(plainSource, viewElement.style, element.type);
      commitTextFormattingUpdate(
        targetId,
        {
          content: plainSource,
          contentHtml: linkedHtml,
          style: { ...viewElement.style, height: newHeight }
        },
        "Inserted link"
      );
      return;
    }
    const container = getTextContainer(targetId);
    if (container) {
      const liveSel = typeof window !== "undefined" ? window.getSelection() : null;
      const candidateRange = lastTextSelectionRef.current && container.contains(lastTextSelectionRef.current.commonAncestorContainer) ? lastTextSelectionRef.current : liveSel && liveSel.rangeCount > 0 ? liveSel.getRangeAt(0) : null;
      if (candidateRange && container.contains(candidateRange.commonAncestorContainer)) {
        if (candidateRange.collapsed) {
          return;
        }
        const range = candidateRange.cloneRange();
        const a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        const contents = range.extractContents();
        a.appendChild(contents);
        range.insertNode(a);
        const viewElement2 = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
        const snapshot2 = buildTextSnapshotFromHtml(container.innerHTML, container.textContent || element.content || "", getElementParagraphSpacing(viewElement2));
        const htmlForSave2 = snapshot2.html;
        const plain2 = snapshot2.plain;
        const newHeight2 = shouldMeasureHtml(htmlForSave2) ? measureHtmlHeight(htmlForSave2, viewElement2.style) : measureAutoHeight(plain2, viewElement2.style, element.type);
        updateElementInActiveView(targetId, {
          content: plain2,
          contentHtml: htmlForSave2,
          style: { ...viewElement2.style, height: newHeight2 }
        });
        if (container.innerHTML !== htmlForSave2) {
          container.innerHTML = htmlForSave2;
        }
        lastTextSelectionRef.current = null;
        return;
      }
      const wrapped = `<a href="${url}" target="_blank" rel="noopener noreferrer">${container.innerHTML}</a>`;
      const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
      const snapshot = buildTextSnapshotFromHtml(wrapped, container.textContent || element.content || "", getElementParagraphSpacing(viewElement));
      const htmlForSave = snapshot.html;
      const plain = snapshot.plain;
      const newHeight = shouldMeasureHtml(htmlForSave) ? measureHtmlHeight(htmlForSave, viewElement.style) : measureAutoHeight(plain, viewElement.style, element.type);
      updateElementInActiveView(targetId, {
        content: plain,
        contentHtml: htmlForSave,
        style: { ...viewElement.style, height: newHeight }
      });
      if (container.innerHTML !== htmlForSave) {
        container.innerHTML = htmlForSave;
      }
      return;
    }
  };
  const toggleBoldForSelection = () => {
    const targetId = resolveSelectionTargetId();
    if (!targetId) return;
    if (editingTextElement === targetId && textEditRef.current) {
      const plainSource = tempTextContent;
      let selStart = lastTextareaSelectionRef.current?.start ?? textEditRef.current.selectionStart ?? 0;
      let selEnd = lastTextareaSelectionRef.current?.end ?? textEditRef.current.selectionEnd ?? selStart;
      if (selStart !== selEnd) {
        const before = toSimpleHtml(plainSource.slice(0, selStart));
        const selected = toSimpleHtml(plainSource.slice(selStart, selEnd));
        const after = toSimpleHtml(plainSource.slice(selEnd));
        const html = `${before}<strong>${selected}</strong>${after}`;
        const el = editorElements.find((e) => e.id === targetId);
        if (!el) return;
        const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
        const newHeight = measureAutoHeight(plainSource, viewElement.style, el.type);
        commitTextFormattingUpdate(
          targetId,
          {
            content: plainSource,
            contentHtml: sanitizeMinimalHtml(html, getElementParagraphSpacing(viewElement)),
            style: { ...viewElement.style, height: newHeight }
          },
          "Toggled bold"
        );
        return;
      }
    }
    const applied = applyExecCommandToSelection(targetId, "bold") || applyInlineWrapToSelection(targetId, "<strong>", "</strong>");
    if (!applied) return;
  };
  const toggleItalicForSelection = () => {
    const targetId = resolveSelectionTargetId();
    if (!targetId) return;
    if (editingTextElement === targetId && textEditRef.current) {
      const plainSource = tempTextContent;
      let selStart = lastTextareaSelectionRef.current?.start ?? textEditRef.current.selectionStart ?? 0;
      let selEnd = lastTextareaSelectionRef.current?.end ?? textEditRef.current.selectionEnd ?? selStart;
      if (selStart !== selEnd) {
        const before = toSimpleHtml(plainSource.slice(0, selStart));
        const selected = toSimpleHtml(plainSource.slice(selStart, selEnd));
        const after = toSimpleHtml(plainSource.slice(selEnd));
        const html = `${before}<em>${selected}</em>${after}`;
        const el = editorElements.find((e) => e.id === targetId);
        if (!el) return;
        const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
        const newHeight = measureAutoHeight(plainSource, viewElement.style, el.type);
        commitTextFormattingUpdate(
          targetId,
          {
            content: plainSource,
            contentHtml: sanitizeMinimalHtml(html, getElementParagraphSpacing(viewElement)),
            style: { ...viewElement.style, height: newHeight }
          },
          "Toggled italic"
        );
        return;
      }
    }
    const applied = applyExecCommandToSelection(targetId, "italic") || applyInlineWrapToSelection(targetId, "<em>", "</em>");
    if (!applied) return;
  };
  const toggleUnderlineForSelection = () => {
    const targetId = resolveSelectionTargetId();
    if (!targetId) return;
    if (editingTextElement === targetId && textEditRef.current) {
      const plainSource = tempTextContent;
      let selStart = lastTextareaSelectionRef.current?.start ?? textEditRef.current.selectionStart ?? 0;
      let selEnd = lastTextareaSelectionRef.current?.end ?? textEditRef.current.selectionEnd ?? selStart;
      if (selStart !== selEnd) {
        const before = toSimpleHtml(plainSource.slice(0, selStart));
        const selected = toSimpleHtml(plainSource.slice(selStart, selEnd));
        const after = toSimpleHtml(plainSource.slice(selEnd));
        const html = `${before}<u>${selected}</u>${after}`;
        const el = editorElements.find((e) => e.id === targetId);
        if (!el) return;
        const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
        const newHeight = measureAutoHeight(plainSource, viewElement.style, el.type);
        commitTextFormattingUpdate(
          targetId,
          {
            content: plainSource,
            contentHtml: sanitizeMinimalHtml(html, getElementParagraphSpacing(viewElement)),
            style: { ...viewElement.style, height: newHeight }
          },
          "Toggled underline"
        );
        return;
      }
    }
    const applied = applyExecCommandToSelection(targetId, "underline") || applyInlineWrapToSelection(targetId, "<u>", "</u>");
    if (!applied) return;
  };
  const applyColorToSelection = (hexColor) => {
    const targetId = resolveSelectionTargetId();
    if (!targetId) return;
    const normalized = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hexColor) ? hexColor : null;
    if (!normalized) return;
    if (editingTextElement === targetId && textEditRef.current) {
      const plainSource = tempTextContent;
      let selStart = lastTextareaSelectionRef.current?.start ?? textEditRef.current.selectionStart ?? 0;
      let selEnd = lastTextareaSelectionRef.current?.end ?? textEditRef.current.selectionEnd ?? selStart;
      if (selStart !== selEnd) {
        const before = toSimpleHtml(plainSource.slice(0, selStart));
        const selected = toSimpleHtml(plainSource.slice(selStart, selEnd));
        const after = toSimpleHtml(plainSource.slice(selEnd));
        const html = `${before}<span style="color: ${normalized}">${selected}</span>${after}`;
        const el = editorElements.find((e) => e.id === targetId);
        if (!el) return;
        const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
        const newHeight = measureAutoHeight(plainSource, viewElement.style, el.type);
        const sanitizedHtml = sanitizeMinimalHtml(html, getElementParagraphSpacing(viewElement));
        editingElementHtmlRef.current = {
          elementId: targetId,
          html: sanitizedHtml,
          plain: plainSource
        };
        if (typeof document !== "undefined") {
          const canvasContainer = document.querySelector(`[data-element-text="${targetId}"]`);
          if (canvasContainer) {
            const currentHtml = canvasContainer.innerHTML;
            canvasContainer.innerHTML = sanitizedHtml;
            if (canvasContainer.innerHTML !== sanitizedHtml) {
              canvasContainer.innerHTML = sanitizedHtml;
            }
          }
        }
        commitTextFormattingUpdate(
          targetId,
          {
            content: plainSource,
            contentHtml: sanitizedHtml,
            style: { ...viewElement.style, height: newHeight }
          },
          "Changed text color"
        );
        return;
      }
    }
    const container = getTextContainer(targetId);
    const hasActiveSelection = hasActiveSelectionInElement(targetId);
    if (!hasActiveSelection) {
      const element = editorElements.find((e) => e.id === targetId);
      if (element) {
        const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
        updateElementInActiveView(targetId, {
          style: { ...viewElement.style, color: normalized }
        });
        return;
      }
    }
    const wrapStart = `<span style="color: ${normalized}">`;
    const wrapEnd = "</span>";
    const applied = applyExecCommandToSelection(targetId, "foreColor", normalized) || applyInlineWrapToSelection(targetId, wrapStart, wrapEnd);
    if (!applied) return;
  };
  const unlinkCurrentText = () => {
    const targetId = editingTextElement || selectedElement;
    if (!targetId) return;
    const element = editorElements.find((el) => el.id === targetId);
    if (!element || !(element.type === "text" || element.type === "heading")) return;
    if (editingTextElement === targetId && textEditRef.current) {
      const viewElement2 = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
      const currentHtml2 = viewElement2.contentHtml || "";
      if (!currentHtml2) return;
      const cleaned2 = currentHtml2.replace(/<\/?a\b[^>]*>/gi, "");
      commitTextFormattingUpdate(targetId, { contentHtml: cleaned2 || void 0 }, "Removed link");
      return;
    }
    const container = getTextContainer(targetId);
    const removeAnchor = (anchor) => {
      const parent = anchor.parentNode;
      if (!parent) return;
      while (anchor.firstChild) parent.insertBefore(anchor.firstChild, anchor);
      parent.removeChild(anchor);
    };
    if (container) {
      const sel = typeof window !== "undefined" ? window.getSelection() : null;
      let worked = false;
      const candidateRange = lastTextSelectionRef.current && container.contains(lastTextSelectionRef.current.commonAncestorContainer) ? lastTextSelectionRef.current : sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
      if (candidateRange && container.contains(candidateRange.commonAncestorContainer)) {
        const node = candidateRange.commonAncestorContainer;
        const anchor = (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)?.closest("a");
        if (anchor && container.contains(anchor)) {
          removeAnchor(anchor);
          worked = true;
        } else {
          const acceptor = {
            acceptNode: (n) => n instanceof HTMLAnchorElement ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
          };
          const walker = document.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, acceptor);
          const toRemove = [];
          let cur;
          while (cur = walker.nextNode()) {
            const a = cur;
            if (candidateRange.intersectsNode(a)) toRemove.push(a);
          }
          toRemove.forEach(removeAnchor);
          worked = toRemove.length > 0;
        }
      }
      if (worked) {
        const viewElement2 = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
        const snapshot = buildTextSnapshotFromHtml(container.innerHTML, container.textContent || element.content || "", getElementParagraphSpacing(viewElement2));
        const htmlForSave = snapshot.html;
        const plain = snapshot.plain;
        const newHeight = shouldMeasureHtml(htmlForSave) ? measureHtmlHeight(htmlForSave, viewElement2.style) : measureAutoHeight(plain, viewElement2.style, element.type);
        commitTextFormattingUpdate(
          targetId,
          {
            content: plain,
            contentHtml: htmlForSave,
            style: { ...viewElement2.style, height: newHeight }
          },
          "Removed link"
        );
        if (container.innerHTML !== htmlForSave) {
          container.innerHTML = htmlForSave;
        }
        lastTextSelectionRef.current = null;
        return;
      }
    }
    const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    const currentHtml = viewElement.contentHtml || "";
    if (!currentHtml) return;
    const cleaned = currentHtml.replace(/<\/?a\b[^>]*>/gi, "");
    commitTextFormattingUpdate(targetId, { contentHtml: cleaned || void 0 }, "Removed link");
  };
  const resolveSelectionTargetId = () => {
    if (editingTextElement) return editingTextElement;
    if (typeof window === "undefined") return selectedElement || null;
    const sel = window.getSelection();
    const candidate = lastTextSelectionRef.current || (sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null);
    if (!candidate) return selectedElement || null;
    let node = candidate.commonAncestorContainer;
    if (node && node.nodeType === Node.TEXT_NODE) node = node.parentElement;
    const el = node instanceof HTMLElement ? node.closest("[data-element-text]") : null;
    const id = el?.getAttribute("data-element-text") || null;
    return id || selectedElement || null;
  };
  const hasActiveSelectionInElement = (elementId) => {
    const container = getTextContainer(elementId);
    if (!container || typeof window === "undefined") return false;
    const sel = window.getSelection();
    const candidate = lastTextSelectionRef.current || (sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null);
    if (!candidate) return false;
    if (candidate.collapsed) return false;
    return container.contains(candidate.commonAncestorContainer);
  };
  const applyInlineWrapToSelection = (elementId, wrapStart, wrapEnd) => {
    const element = editorElements.find((el) => el.id === elementId);
    if (!element || !(element.type === "text" || element.type === "heading")) return false;
    const container = getTextContainer(elementId);
    if (!container) return false;
    const liveSel = typeof window !== "undefined" ? window.getSelection() : null;
    const candidateRange = lastTextSelectionRef.current && container.contains(lastTextSelectionRef.current.commonAncestorContainer) ? lastTextSelectionRef.current : liveSel && liveSel.rangeCount > 0 ? liveSel.getRangeAt(0) : null;
    if (!candidateRange || candidateRange.collapsed || !container.contains(candidateRange.commonAncestorContainer)) return false;
    const range = candidateRange.cloneRange();
    const createWrapper = () => {
      const lower = wrapStart.toLowerCase();
      if (lower.startsWith("<strong")) return document.createElement("strong");
      if (lower.startsWith("<em") || lower.startsWith("<i")) return document.createElement("em");
      if (lower.startsWith("<u")) return document.createElement("u");
      if (lower.startsWith("<span")) {
        const span = document.createElement("span");
        const m = lower.match(/color:\s*([^;"]+)/);
        if (m && m[1]) {
          span.style.color = m[1].trim();
        }
        const sizeMatch = lower.match(/font-size:\s*(\d{1,3})px/);
        if (sizeMatch && sizeMatch[1]) {
          span.style.fontSize = `${clampTextFontSize(parseInt(sizeMatch[1], 10))}px`;
        }
        return span;
      }
      return document.createElement("span");
    };
    try {
      const liveSel2 = typeof window !== "undefined" ? window.getSelection() : null;
      if (liveSel2) {
        liveSel2.removeAllRanges();
        liveSel2.addRange(range);
      }
      const wrapperNode = createWrapper();
      range.surroundContents(wrapperNode);
      clearNestedTextColors(wrapperNode);
    } catch {
      const contents = range.extractContents();
      const wrapperNode = createWrapper();
      wrapperNode.appendChild(contents);
      clearNestedTextColors(wrapperNode);
      range.insertNode(wrapperNode);
    }
    const viewElementForSpacing = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    const snapshot = buildTextSnapshotFromHtml(container.innerHTML, container.textContent || element.content || "", getElementParagraphSpacing(viewElementForSpacing));
    const htmlForSave = snapshot.html;
    const plain = snapshot.plain;
    const savedOffset = lastTextSelectionOffsetRef.current?.elementId === elementId ? lastTextSelectionOffsetRef.current : null;
    const newHeight = shouldMeasureHtml(htmlForSave) ? measureHtmlHeight(htmlForSave, viewElementForSpacing.style) : measureAutoHeight(plain, viewElementForSpacing.style, element.type);
    currentActionRef.current = {
      type: "format",
      description: "Formatted selection"
    };
    const viewElement = viewElementForSpacing;
    updateElementInActiveView(elementId, {
      content: plain,
      contentHtml: htmlForSave,
      style: { ...viewElement.style, height: newHeight }
    });
    currentActionRef.current = null;
    if (container.innerHTML !== htmlForSave) {
      container.innerHTML = htmlForSave;
    }
    requestAnimationFrame(() => {
      const updatedContainer = getTextContainer(elementId);
      if (updatedContainer) {
        if (selectedElement !== elementId) {
          setSelectedElement(elementId);
          setSelectedIds([elementId]);
        }
        if (savedOffset) {
          restoreSelectionFromOffset(updatedContainer, savedOffset.start, savedOffset.end);
        } else if (lastTextSelectionRef.current && updatedContainer.contains(lastTextSelectionRef.current.commonAncestorContainer)) {
          try {
            const sel = window.getSelection();
            if (sel) {
              sel.removeAllRanges();
              sel.addRange(lastTextSelectionRef.current);
            }
          } catch {
          }
        }
        updatedContainer.focus();
      }
    });
    lastTextSelectionRef.current = null;
    return true;
  };
  const applyExecCommandToSelection = (elementId, command, value, options) => {
    if (typeof document.execCommand !== "function" || typeof document.queryCommandSupported === "function" && !document.queryCommandSupported(command)) return false;
    const element = editorElements.find((el) => el.id === elementId);
    if (!element || !(element.type === "text" || element.type === "heading")) return false;
    const container = getTextContainer(elementId);
    if (!container) return false;
    const sel = typeof window !== "undefined" ? window.getSelection() : null;
    const candidateRange = lastTextSelectionRef.current && container.contains(lastTextSelectionRef.current.commonAncestorContainer) ? lastTextSelectionRef.current : sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
    if (!candidateRange || !container.contains(candidateRange.commonAncestorContainer)) return false;
    if (candidateRange.collapsed && !options?.allowCollapsed) return false;
    const previousContentEditable = container.getAttribute("contenteditable");
    const previousTabIndex = container.getAttribute("tabindex");
    container.setAttribute("contenteditable", "true");
    if (!previousTabIndex) container.setAttribute("tabindex", "-1");
    try {
      const liveSel = window.getSelection();
      if (liveSel) {
        liveSel.removeAllRanges();
        liveSel.addRange(candidateRange.cloneRange());
      }
      ;
      container.focus({ preventScroll: true });
      document.execCommand(command, false, value);
    } catch {
    } finally {
      const viewElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
      const snapshot = buildTextSnapshotFromHtml(container.innerHTML, container.textContent || element.content || "", getElementParagraphSpacing(viewElement));
      const htmlForSave = snapshot.html;
      const plain = snapshot.plain;
      const savedOffset = lastTextSelectionOffsetRef.current?.elementId === elementId ? lastTextSelectionOffsetRef.current : null;
      const newHeight = shouldMeasureHtml(htmlForSave) ? measureHtmlHeight(htmlForSave, viewElement.style) : measureAutoHeight(plain, viewElement.style, element.type);
      currentActionRef.current = {
        type: "format",
        description: "Formatted selection"
      };
      updateElementInActiveView(elementId, {
        content: plain,
        contentHtml: htmlForSave,
        style: { ...viewElement.style, height: newHeight }
      });
      currentActionRef.current = null;
      if (previousContentEditable === null) {
        container.removeAttribute("contenteditable");
      } else {
        container.setAttribute("contenteditable", previousContentEditable);
      }
      if (previousTabIndex === null) {
        container.removeAttribute("tabindex");
      } else {
        container.setAttribute("tabindex", previousTabIndex);
      }
      if (container.innerHTML !== htmlForSave) {
        container.innerHTML = htmlForSave;
      }
      requestAnimationFrame(() => {
        const updatedContainer = getTextContainer(elementId);
        if (updatedContainer) {
          if (selectedElement !== elementId) {
            setSelectedElement(elementId);
            setSelectedIds([elementId]);
          }
          if (savedOffset) {
            restoreSelectionFromOffset(updatedContainer, savedOffset.start, savedOffset.end);
          } else if (lastTextSelectionRef.current && updatedContainer.contains(lastTextSelectionRef.current.commonAncestorContainer)) {
            try {
              const sel2 = window.getSelection();
              if (sel2) {
                sel2.removeAllRanges();
                sel2.addRange(lastTextSelectionRef.current);
              }
            } catch {
            }
          }
          updatedContainer.focus();
        }
      });
      lastTextSelectionRef.current = null;
    }
    return true;
  };
  const measureAutoHeight = (content, styleRef, elementType) => {
    if (typeof document === "undefined") return styleRef.height || 120;
    const ruler = document.createElement("div");
    ruler.style.position = "absolute";
    ruler.style.visibility = "hidden";
    ruler.style.pointerEvents = "none";
    ruler.style.whiteSpace = "pre-wrap";
    ruler.style.wordBreak = "break-word";
    ruler.style.boxSizing = "border-box";
    ruler.style.width = `${styleRef.width || 300}px`;
    if (styleRef.fontSize) ruler.style.fontSize = `${styleRef.fontSize}px`;
    const fontWeight = elementType === "heading" ? emailHeadingWeight(styleRef) : styleRef.fontWeight;
    if (fontWeight) ruler.style.fontWeight = fontWeight;
    if (styleRef.fontFamily) ruler.style.fontFamily = styleRef.fontFamily;
    if (styleRef.fontStyle) ruler.style.fontStyle = styleRef.fontStyle;
    if (styleRef.textDecoration) ruler.style.textDecoration = styleRef.textDecoration;
    ruler.style.padding = getEmailTextBoxPadding(styleRef).css;
    ruler.style.lineHeight = String(styleRef.lineHeight || (elementType === "heading" ? 1.2 : 1.4));
    ruler.textContent = content;
    document.body.appendChild(ruler);
    const h = Math.ceil(ruler.getBoundingClientRect().height);
    document.body.removeChild(ruler);
    const baselineGap = 2;
    return Math.max(getMinResizeSizeForType(elementType), h + baselineGap);
  };
  const measureHtmlHeight = (html, styleRef, elementType) => {
    if (typeof document === "undefined") return styleRef.height || 120;
    const ruler = document.createElement("div");
    ruler.style.position = "absolute";
    ruler.style.visibility = "hidden";
    ruler.style.pointerEvents = "none";
    ruler.style.boxSizing = "border-box";
    ruler.style.whiteSpace = "normal";
    ruler.style.wordBreak = "break-word";
    ruler.style.width = `${styleRef.width || 300}px`;
    const style = document.createElement("style");
    style.textContent = getParagraphSpacingHtml(styleRef.paragraphSpacing ?? 16);
    ruler.className = "editor-richtext";
    ruler.appendChild(style);
    if (styleRef.fontSize) ruler.style.fontSize = `${styleRef.fontSize}px`;
    const fontWeight = elementType === "heading" ? emailHeadingWeight(styleRef) : styleRef.fontWeight;
    if (fontWeight) ruler.style.fontWeight = fontWeight;
    if (styleRef.fontFamily) ruler.style.fontFamily = styleRef.fontFamily;
    if (styleRef.fontStyle) ruler.style.fontStyle = styleRef.fontStyle;
    if (styleRef.textDecoration) ruler.style.textDecoration = styleRef.textDecoration;
    ruler.style.padding = getEmailTextBoxPadding(styleRef).css;
    ruler.style.lineHeight = String(styleRef.lineHeight || (elementType === "heading" ? 1.2 : 1.4));
    ruler.insertAdjacentHTML("beforeend", html || "");
    document.body.appendChild(ruler);
    const h = Math.ceil(ruler.getBoundingClientRect().height);
    document.body.removeChild(ruler);
    return Math.max(MIN_RESIZE_SIZE, h);
  };
  const updateTextBoxVerticalPadding = (elementId, value) => {
    const element = editorElements.find((item) => item.id === elementId);
    if (!element || element.type !== "text" && element.type !== "heading") return;
    const output = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
    const paddingY = Math.max(0, Math.min(80, Math.round(value || 0)));
    const nextStyle = { ...output.style, paddingY };
    const measuredHeight = output.contentHtml?.trim() ? measureHtmlHeight(output.contentHtml, nextStyle, element.type) : measureAutoHeight(output.content || "", nextStyle, element.type);
    const height = resizeEmailTextBoxForPadding(output.style.height, getEmailTextBoxPadding(output.style).vertical, paddingY, measuredHeight);
    commitTextFormattingUpdate(elementId, { style: { ...nextStyle, height } }, "Changed top and bottom padding", true);
  };
  const getTightTextBoxUpdate = (element, view) => {
    const viewElement = view === "mobile" ? getElementForView(element, "mobile") : element;
    const cleanedHtml = normalizeTightFitEditorHtml(
      viewElement.contentHtml || "",
      viewElement.style.paragraphSpacing ?? 16
    );
    const tightStyle = {
      ...viewElement.style,
      paddingY: TIGHT_TEXT_BOX_VERTICAL_PADDING
    };
    const tightHeight = cleanedHtml.trim().length > 0 ? measureHtmlHeight(cleanedHtml, tightStyle, element.type) : measureAutoHeight(viewElement.content || "", tightStyle, element.type);
    return {
      cleanedHtml,
      content: viewElement.content || "",
      tightHeight
    };
  };
  const syncTightTextBoxDom = (ids, view) => requestAnimationFrame(() => syncRichTextDomRef.current(ids, view));
  const fitTextBoxesTightly = (elements, view, description) => {
    if (!elements.length) return;
    pushHistory("resize", description, view);
    let next = editorElements;
    for (const original of [...elements].sort((a, b) => getElementForView(a, view).style.position.y - getElementForView(b, view).style.position.y)) {
      const current = next.find((item) => item.id === original.id);
      const update = getTightTextBoxUpdate(current, view);
      const output = getElementForView(current, view);
      const fitted = {
        ...output,
        manualHeight: true,
        contentHtml: update.cleanedHtml,
        style: { ...output.style, paddingY: TIGHT_TEXT_BOX_VERTICAL_PADDING, height: update.tightHeight }
      };
      const resized = next.map((item) => item.id !== current.id ? item : view === "mobile" ? freezeMobileEmailElement(item, fitted) : fitted);
      next = reflowTextGrowth(next, resized, current.id, view, true);
    }
    setEditorElements(next);
    const height = getEmailAutoHeight(next.filter((item) => isElementVisibleInView(item, view)).map((item) => getElementForView(item, view)));
    if (view === "mobile") {
      if (mobileAutoFitHeight && height !== void 0) setMobileCanvasHeight(height);
      else ensureMobileCanvasFits(next);
    } else {
      if (autoFitHeight && height !== void 0) setCanvasSize((current) => ({ ...current, height }));
      else ensureCanvasFits(next);
    }
    syncTightTextBoxDom(new Set(elements.map((item) => item.id)), view);
  };
  const fitTextBoxTightly = (elementId, view = activeEditorView) => {
    const element = editorElements.find((candidate) => candidate.id === elementId);
    if (!element || element.benefitsList || element.type !== "text" && element.type !== "heading") return;
    fitTextBoxesTightly([element], view, `Tight fitted ${view} ${element.type}`);
  };
  const fitAllTextBoxesTightly = (view = activeEditorView) => {
    const elements = editorElements.filter((element) => !element.benefitsList && ["text", "heading"].includes(element.type) && isElementVisibleInView(element, view));
    fitTextBoxesTightly(elements, view, `Tight fitted all ${view} text and headings`);
  };
  const extractPlainText = (element) => {
    if (element.contentHtml) {
      const fromHtml = htmlToPlainWithParagraphBreaks(element.contentHtml);
      if (fromHtml.trim().length > 0) {
        return normalizePlainForHeight(fromHtml);
      }
    }
    return normalizePlainForHeight(element.content || "");
  };
  const computeHeightForWidth = (element, targetWidth) => {
    if (targetWidth <= 0) return Math.max(MIN_RESIZE_SIZE, element.style.height);
    if (element.type === "image" || element.type === "video" || element.type === "graphic") {
      const ratio = element.style.height / Math.max(1, element.style.width);
      return Math.max(MIN_RESIZE_SIZE, Math.round(targetWidth * ratio));
    }
    if (element.type === "heading" || element.type === "text") {
      const plain = extractPlainText(element);
      const html = element.contentHtml || "";
      return Math.max(MIN_RESIZE_SIZE, shouldMeasureHtml(html) ? measureHtmlHeight(html, { ...element.style, width: targetWidth }) : measureAutoHeight(plain, { ...element.style, width: targetWidth }, element.type));
    }
    return Math.max(MIN_RESIZE_SIZE, element.style.height);
  };
  const computeWidthForHeight = (element, targetHeight) => {
    if (targetHeight <= 0) return Math.max(MIN_RESIZE_SIZE, element.style.width);
    if (element.type === "image" || element.type === "video" || element.type === "graphic") {
      const ratio = element.style.width / Math.max(1, element.style.height);
      return Math.max(MIN_RESIZE_SIZE, Math.round(targetHeight * ratio));
    }
    return Math.max(MIN_RESIZE_SIZE, element.style.width);
  };
  const enableFullWidthForElement = (element) => {
    const targetWidth = canvasSize.width;
    const nextHeight = computeHeightForWidth(element, targetWidth);
    const nextStyle = {
      ...element.style,
      width: targetWidth,
      height: nextHeight,
      position: { ...element.style.position, x: 0 }
    };
    updateElement(element.id, {
      fullWidth: true,
      fullWidthOriginal: {
        width: element.style.width,
        height: element.style.height,
        x: element.style.position.x
      },
      style: nextStyle
    });
  };
  const disableFullWidthForElement = (element) => {
    const fallback = element.fullWidthOriginal;
    const restoredWidth = fallback?.width ?? element.style.width;
    const restoredHeight = fallback?.height ?? element.style.height;
    const restoredX = fallback?.x ?? element.style.position.x;
    const clampedWidth = Math.max(MIN_RESIZE_SIZE, Math.min(canvasSize.width, Math.round(restoredWidth)));
    const clampedHeight = Math.max(MIN_RESIZE_SIZE, Math.round(restoredHeight));
    const clampedX = Math.max(0, Math.min(canvasSize.width - clampedWidth, Math.round(restoredX)));
    const nextStyle = {
      ...element.style,
      width: clampedWidth,
      height: clampedHeight,
      position: { ...element.style.position, x: clampedX }
    };
    updateElement(element.id, {
      fullWidth: false,
      fullWidthOriginal: void 0,
      style: nextStyle
    });
  };
  const applyFullHeightForElement = (element) => {
    const targetHeight = canvasSize.height;
    let desiredHeight = Math.min(canvasSize.height, Math.max(MIN_RESIZE_SIZE, Math.round(targetHeight)));
    let desiredWidth = element.style.width;
    if (element.type === "image" || element.type === "video" || element.type === "graphic") {
      let widthFromHeight = computeWidthForHeight(element, desiredHeight);
      if (widthFromHeight > canvasSize.width) {
        desiredWidth = canvasSize.width;
        desiredHeight = Math.min(canvasSize.height, computeHeightForWidth(element, desiredWidth));
      } else {
        desiredWidth = widthFromHeight;
      }
    } else if (element.type === "heading" || element.type === "text") {
      desiredWidth = canvasSize.width;
      desiredHeight = Math.min(canvasSize.height, Math.max(MIN_RESIZE_SIZE, computeHeightForWidth(element, desiredWidth)));
    } else {
      desiredWidth = Math.min(canvasSize.width, Math.max(MIN_RESIZE_SIZE, element.style.width));
    }
    const currentCenterX = element.style.position.x + element.style.width / 2;
    const currentCenterY = element.style.position.y + element.style.height / 2;
    let nextX = Math.round(currentCenterX - desiredWidth / 2);
    let nextY = Math.round(currentCenterY - desiredHeight / 2);
    nextX = Math.max(0, Math.min(canvasSize.width - desiredWidth, nextX));
    nextY = Math.max(0, Math.min(canvasSize.height - desiredHeight, nextY));
    const nextStyle = {
      ...element.style,
      width: Math.max(MIN_RESIZE_SIZE, desiredWidth),
      height: Math.max(MIN_RESIZE_SIZE, desiredHeight),
      position: { x: nextX, y: nextY }
    };
    updateElement(element.id, {
      style: nextStyle
    });
  };
  useEffect4(() => {
    if (!contextMenu.open) return;
    const onClickAway = (e) => {
      const target = e.target;
      if (!target.closest("#editor-context-menu")) closeContextMenu();
    };
    const onKey = (e) => {
      if (e.key === "Escape") closeContextMenu();
    };
    const onScroll = () => closeContextMenu();
    document.addEventListener("mousedown", onClickAway);
    document.addEventListener("contextmenu", onClickAway);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onClickAway);
      document.removeEventListener("contextmenu", onClickAway);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [contextMenu.open]);
  useEffect4(() => {
    const onObjectContextMenu = (event) => {
      const target = event.target;
      if (!target) return;
      if (target.closest("#editor-context-menu") || target.closest("#editor-text-context-menu")) return;
      const elementNode = target.closest("[data-editor-element-id]");
      const elementId = elementNode?.dataset.editorElementId;
      if (!elementId || editingTextElement) return;
      event.preventDefault();
      event.stopPropagation();
      if (!selectedIds.includes(elementId)) {
        selectElementOrGroup(elementId);
      } else setSelectedElement(elementId);
      setContextMenu({ open: true, x: event.clientX, y: event.clientY });
    };
    document.addEventListener("contextmenu", onObjectContextMenu, true);
    return () => document.removeEventListener("contextmenu", onObjectContextMenu, true);
  }, [editingTextElement, selectedIds]);
  useEffect4(() => {
    if (!textContextMenu.open) return;
    const onClickAway = (e) => {
      const target = e.target;
      if (!target.closest("#editor-text-context-menu")) closeTextContextMenu();
    };
    const onKey = (e) => {
      if (e.key === "Escape") closeTextContextMenu();
    };
    const onScroll = () => closeTextContextMenu();
    document.addEventListener("mousedown", onClickAway);
    document.addEventListener("contextmenu", onClickAway);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onClickAway);
      document.removeEventListener("contextmenu", onClickAway);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [textContextMenu.open]);
  const activeCanvasWidth = activeEditorView === "mobile" ? MOBILE_EMAIL_SAFE_WIDTH : canvasSize.width;
  useEffect4(() => {
    if (loadingTemplate || isDragging || isResizingElement) return;
    const desktopHeight = autoFitHeight ? getEmailAutoHeight(getVisibleElementsForView("desktop")) ?? canvasSize.height : canvasSize.height;
    const phoneElements = mobileInitialized ? getVisibleElementsForView("mobile") : editorElements.map((item) => copyDesktopEmailElementToMobile(item, canvasSize.width)).filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"));
    const phoneHeight = mobileAutoFitHeight ? getEmailAutoHeight(phoneElements) ?? mobileCanvasHeight : mobileCanvasHeight;
    if (desktopHeight === canvasSize.height && phoneHeight === mobileCanvasHeight) return;
    acceptAutomaticLayoutBaseline(editorElements, { ...currentCanvasSettings(), height: desktopHeight, mobileHeight: phoneHeight });
    if (desktopHeight !== canvasSize.height) setCanvasSize((previous) => ({ ...previous, height: desktopHeight }));
    if (phoneHeight !== mobileCanvasHeight) setMobileCanvasHeight(phoneHeight);
  }, [editorElements, autoFitHeight, mobileAutoFitHeight, mobileInitialized, canvasSize.width, canvasSize.height, mobileCanvasHeight, loadingTemplate, isDragging, isResizingElement]);
  const reconcileLoadedTextOverflow = (view) => {
    if (activeEditorViewRef.current !== view || loadingTemplate || editingTextElement || isDragging || isResizingElement) return;
    const candidates = loadedTextCandidatesRef.current[view];
    const original = editorElementsRef.current;
    let next = original;
    const ordered = original.filter((item) => candidates.has(item.id) && isElementVisibleInView(item, view)).sort((a, b) => getElementForView(a, view).style.position.y - getElementForView(b, view).style.position.y);
    for (const element of ordered) {
      const container = getTextContainer(element.id);
      if (!container) continue;
      const current = next.find((item) => item.id === element.id);
      const resolved = getElementForView(current, view);
      const height2 = loadedEmailTextHeight(resolved.style.height, measureLoadedEmailText(container), view === "mobile" && loadedPhoneShrinkRef.current.has(element.id));
      candidates.delete(element.id);
      if (height2 === resolved.style.height) continue;
      const previous = next;
      next = next.map((item) => item.id !== element.id ? item : view === "mobile" ? { ...item, mobile: { ...item.mobile, style: { ...resolved.style, height: height2 } } } : { ...item, style: { ...item.style, height: height2 } });
      if (view === "mobile" && height2 < resolved.style.height) {
        const phoneBefore = previous.filter((item) => isElementVisibleInView(item, "mobile")).map((item) => getElementForView(item, "mobile"));
        const styles = loadedPhoneShrinkStyles(phoneBefore, element.id, height2);
        next = next.map((item) => !styles.has(item.id) ? item : { ...item, mobile: { ...item.mobile, style: styles.get(item.id) } });
      } else next = reflowTextGrowth(previous, next, element.id, view);
    }
    if (next === original) return;
    const visible = next.filter((item) => isElementVisibleInView(item, view)).map((item) => getElementForView(item, view));
    const previousHeight = view === "mobile" ? mobileCanvasHeight : canvasSize.height;
    const auto = view === "mobile" ? mobileAutoFitHeight : autoFitHeight;
    const height = auto ? getEmailAutoHeight(visible) ?? previousHeight : Math.max(previousHeight, ...visible.map((item) => item.style.position.y + item.style.height + EMAIL_BOTTOM_MARGIN));
    acceptAutomaticLayoutBaseline(next, { ...currentCanvasSettings(), ...view === "mobile" ? { mobileHeight: height } : { height } });
    setEditorElements(next);
    if (view === "mobile") setMobileCanvasHeight(height);
    else setCanvasSize((previous) => ({ ...previous, height }));
  };
  const reconcileLoadedTextOverflowRef = useRef3(reconcileLoadedTextOverflow);
  useLayoutEffect(() => {
    reconcileLoadedTextOverflowRef.current = reconcileLoadedTextOverflow;
  });
  useEffect4(() => {
    if (loadingTemplate || !isEditing || previewMode) return;
    const view = activeEditorView;
    let cancelled = false, first = 0, second = 0;
    const schedule = () => {
      if (cancelled) return;
      first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => {
          if (!cancelled) reconcileLoadedTextOverflowRef.current(view);
        });
      });
    };
    if (document.fonts?.status === "loading") void document.fonts.ready.then(schedule, schedule);
    else schedule();
    return () => {
      cancelled = true;
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [loadingTemplate, isEditing, templateId, activeEditorView, editingTextElement, previewMode, isDragging, isResizingElement]);
  const activeCanvasHeight = activeEditorView === "mobile" ? mobileCanvasHeight : canvasSize.height;
  const activeBackgroundColor = activeEditorView === "mobile" ? mobileBackgroundColor : canvasBackgroundColor;
  const activeBackgroundImageUrl = activeEditorView === "mobile" ? mobileBackgroundImageUrl : canvasBackgroundImageUrl;
  useEffect4(() => {
    if (loadingTemplate || !autoFitCanvas) return;
    const container = document.getElementById("canvas-scroll");
    if (!container) return;
    const fit = () => {
      if (container.clientWidth) setZoom(getCanvasFitZoom(container.clientWidth, activeCanvasWidth));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    return () => observer.disconnect();
  }, [loadingTemplate, activeCanvasWidth, activeEditorView, autoFitCanvas]);
  const desktopPreviewWidth = Math.max(640, canvasSize.width);
  const frameWidth = previewWidth ?? (activeEditorView === "mobile" ? 360 : desktopPreviewWidth);
  const previewScale = previewSpace ? Math.min(1, previewSpace / frameWidth) : 1;
  useEffect4(() => {
    const holder = previewHolder.current;
    if (!previewMode || !holder) return;
    const measure = () => setPreviewSpace(holder.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(holder);
    return () => observer.disconnect();
  }, [previewMode]);
  const priorElements = useRef3(editorElements);
  const revealLayer = (id) => {
    if (previewMode) closePreparedPreview();
    revealDesign?.();
    requestAnimationFrame(() => {
      const canvas = canvasWrapperRef.current;
      const row = canvas?.querySelector(`[data-editor-element-id="${CSS.escape(id)}"]`);
      row?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  };
  useLayoutEffect(() => {
    const previous = priorElements.current;
    priorElements.current = editorElements;
    if (selectedElement && !loadingTemplate && editorElements.length > previous.length && !previous.some((item) => item.id === selectedElement) && editorElements.some((item) => item.id === selectedElement)) {
      revealLayer(selectedElement);
    }
  }, [editorElements, selectedElement, loadingTemplate]);
  const desktopLayerElements = activeEditorView === "desktop" ? getDesktopSortedElements() : [];
  const mobileLayerElements = activeEditorView === "mobile" ? getMobileSortedElements() : [];
  const autoFitActiveHeight = activeEditorView === "mobile" ? mobileAutoFitHeight : autoFitHeight;
  const clipBandHeight = (band) => autoFitActiveHeight ? Math.max(0, Math.min(band.height, activeCanvasHeight - band.top)) : band.height;
  const backgroundBands = getBackgroundBands(activeEditorView);
  const bandById = new Map(backgroundBands.map((band) => [band.id, band]));
  if (loadingTemplate) return /* @__PURE__ */ jsx6("p", { role: "status", className: "p-6", children: "Opening your saved template\u2026" });
  const handleTextInput = (element, e) => {
    const target = e.currentTarget;
    const html = target.innerHTML;
    const plain = target.innerText;
    const el = editorElements.find((el2) => el2.id === element.id);
    const viewElement = el && activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
    if (!el || !viewElement) return;
    const lastKnownHtml = target.__lastKnownHtml;
    if (lastKnownHtml && html === lastKnownHtml) {
      return;
    }
    ;
    target.__lastKnownHtml = html;
    const hasListMarkup = /<[uo]l|<li/i.test(html);
    const paragraphSpacing = getElementParagraphSpacing(viewElement);
    const sanitizedHtml = sanitizeMinimalHtml(html, paragraphSpacing);
    const cleanedHtml = stripEditorTrailingBreaks(sanitizedHtml);
    const plainSource = cleanedHtml ? htmlToPlainWithParagraphBreaks(cleanedHtml) : plain;
    const plainForSave = normalizePlainForHeight(plainSource);
    logTextDebug(element.id, "input", {
      html,
      sanitizedHtml: cleanedHtml,
      plain: plainForSave,
      lastKnownHtml,
      stateHtml: viewElement.contentHtml,
      lock: contentLocksRef.current[element.id],
      focused: focusedContentEditableRef.current
    });
    const isUserClearing = (cleanedHtml || "").trim().length === 0 && plainForSave.trim().length === 0;
    if (isUserClearing) {
      clearedByUserRef.current.add(element.id);
    } else {
      clearedByUserRef.current.delete(element.id);
    }
    const measured = shouldMeasureHtml(cleanedHtml) ? measureHtmlHeight(cleanedHtml, viewElement.style, el.type) : measureAutoHeight(plainForSave, viewElement.style, el.type);
    const newHeight = target.scrollHeight > target.clientHeight ? Math.max(measured, target.scrollHeight) : measured;
    const currentHtml = viewElement.contentHtml || "";
    if (cleanedHtml === currentHtml && plainForSave === viewElement.content && newHeight <= viewElement.style.height) return;
    let savedRange = null;
    if (typeof window !== "undefined") {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const r = sel.getRangeAt(0);
        if (target.contains(r.commonAncestorContainer)) {
          savedRange = r.cloneRange();
          lastTextSelectionRef.current = savedRange;
        }
      }
    }
    setContentLock(element.id, cleanedHtml, "onInput");
    updateElementInActiveView(element.id, {
      content: plainForSave,
      contentHtml: cleanedHtml,
      style: {
        ...viewElement.style,
        height: newHeight
      }
    });
    if (typeof window !== "undefined" && savedRange) {
      requestAnimationFrame(() => {
        const container = getTextContainer(element.id) || target;
        const sel2 = window.getSelection();
        if (!sel2 || !container) return;
        if (hasListMarkup && lastClickCoordinatesRef.current && lastClickCoordinatesRef.current.elementId === element.id && Date.now() - lastClickCoordinatesRef.current.timestamp < 1e3) {
          const restored = restoreSelectionFromPoint(container, lastClickCoordinatesRef.current.x, lastClickCoordinatesRef.current.y);
          if (restored) return;
        }
        let r = null;
        if (savedRange && container.contains(savedRange.commonAncestorContainer)) {
          r = savedRange;
        } else if (lastTextSelectionRef.current && container.contains(lastTextSelectionRef.current.commonAncestorContainer)) {
          r = lastTextSelectionRef.current;
        }
        try {
          if (r) {
            sel2.removeAllRanges();
            sel2.addRange(r);
          }
        } catch {
        }
      });
    }
  };
  return /* @__PURE__ */ jsxs4("div", { className: `bg-gray-50 ${isResizing || isLeftSidebarResizing ? "select-none" : ""} flex flex-col h-full overflow-hidden`, children: [
    /* @__PURE__ */ jsx6("style", { children: `.editor-richtext a,.editor-richtext a:visited{color:${BRAND_LINK_COLOR};text-decoration:underline;} .editor-richtext a:hover,.editor-richtext a:active{color:${BRAND_LINK_COLOR};text-decoration:underline;} .editor-richtext ul{list-style: disc inside; padding-left:1.25em;} .editor-richtext ol{list-style: decimal inside; padding-left:1.25em;} .editor-richtext li{margin:0 0 6px 0;} ${getParagraphSpacingHtml()}` }),
    /* @__PURE__ */ jsxs4("div", { className: "flex flex-1 min-h-0 overflow-hidden", children: [
      /* @__PURE__ */ jsx6("div", { "data-admin-editor-panel": "template", ref: leftSidebarRef, className: "bg-white border-r overflow-y-auto overflow-x-hidden flex-shrink-0 h-full min-w-0", style: { width: leftSidebarWidth }, children: /* @__PURE__ */ jsxs4("div", { className: "p-3 space-y-3 min-w-0", children: [
        /* @__PURE__ */ jsxs4("div", { className: "border-b border-gray-200 pb-3", children: [
          /* @__PURE__ */ jsxs4("button", { onClick: () => setTemplateSettingsCollapsed((prev) => !prev), className: "w-full flex items-center justify-between text-sm font-medium text-gray-900 mb-2 hover:text-gray-700", children: [
            /* @__PURE__ */ jsx6("span", { children: "Template Settings" }),
            /* @__PURE__ */ jsx6("svg", { className: `w-4 h-4 transition-transform ${templateSettingsCollapsed ? "" : "rotate-180"}`, fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 9l-7 7-7-7" }) })
          ] }),
          !templateSettingsCollapsed && /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxs4("label", { className: "flex flex-col", children: [
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium text-gray-600 mb-1", children: "Template Name" }),
              /* @__PURE__ */ jsx6(
                "input",
                {
                  type: "text",
                  value: templateForm.name,
                  onChange: (e) => setTemplateForm({
                    ...templateForm,
                    name: e.target.value
                  }),
                  className: "px-2 py-1.5 border border-gray-300 rounded-md text-sm",
                  placeholder: "Enter template name"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs4("label", { className: "flex flex-col", children: [
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium text-gray-600 mb-1", children: "Email Subject" }),
              /* @__PURE__ */ jsx6(
                "input",
                {
                  type: "text",
                  value: templateForm.subject,
                  onChange: (e) => setTemplateForm({
                    ...templateForm,
                    subject: e.target.value
                  }),
                  className: "px-2 py-1.5 border border-gray-300 rounded-md text-sm",
                  placeholder: "Enter email subject"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs4("label", { className: "flex flex-col", children: [
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium text-gray-600 mb-1", children: "Template Type" }),
              /* @__PURE__ */ jsxs4(
                "select",
                {
                  value: templateForm.type,
                  onChange: (e) => setTemplateForm({
                    ...templateForm,
                    type: e.target.value
                  }),
                  className: "px-2 py-1.5 border border-gray-300 rounded-md text-sm",
                  children: [
                    /* @__PURE__ */ jsx6("option", { value: "newsletter", children: "Newsletter" }),
                    /* @__PURE__ */ jsx6("option", { value: "promotional", children: "Promotional" }),
                    /* @__PURE__ */ jsx6("option", { value: "event", children: "Event" }),
                    /* @__PURE__ */ jsx6("option", { value: "follow-up", children: "Follow-up" })
                  ]
                }
              )
            ] })
          ] })
        ] }),
        activeEditorView === "desktop" && /* @__PURE__ */ jsxs4("div", { className: "border-b border-gray-200 pb-3", children: [
          /* @__PURE__ */ jsxs4("button", { onClick: () => setCanvasControlsCollapsed((prev) => !prev), className: "w-full flex items-center justify-between text-sm font-medium text-gray-900 mb-2 hover:text-gray-700", children: [
            /* @__PURE__ */ jsx6("span", { children: "Canvas Controls" }),
            /* @__PURE__ */ jsx6("svg", { className: `w-4 h-4 transition-transform ${canvasControlsCollapsed ? "" : "rotate-180"}`, fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 9l-7 7-7-7" }) })
          ] }),
          !canvasControlsCollapsed && /* @__PURE__ */ jsxs4("div", { className: "space-y-2 text-sm", children: [
            /* @__PURE__ */ jsxs4("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx6("span", { className: "text-xs text-gray-600", children: "Size:" }),
              /* @__PURE__ */ jsxs4("span", { className: "px-1.5 py-0.5 border border-gray-300 rounded text-xs bg-gray-50", children: [
                canvasSize.width,
                "px"
              ] }),
              /* @__PURE__ */ jsxs4(
                "select",
                {
                  "aria-label": "Email canvas height",
                  value: autoFitHeight ? "auto" : ["600", "800", "1000", "1200", "1500", "2000"].includes(String(canvasSize.height)) ? String(canvasSize.height) : "custom",
                  onChange: async (e) => {
                    const v = e.target.value;
                    if (v === "auto") {
                      pushHistory("format", "Fit desktop length to content", "desktop");
                      setAutoFitHeight(true);
                      return;
                    }
                    if (v === "custom") {
                      const canApply = guardPromptedEdit();
                      const input = await askInline("Enter custom canvas height in pixels (e.g., 2400):", String(canvasSize.height));
                      if (!input || !canApply()) return;
                      const n = parseInt(input, 10);
                      if (Number.isFinite(n) && n >= 400 && n <= 1e4) {
                        setRequestedDesktopCanvasHeight(n);
                      } else {
                        showMessage("Please enter a valid number between 400 and 10000.");
                      }
                      return;
                    }
                    setRequestedDesktopCanvasHeight(parseInt(v, 10));
                  },
                  className: "px-1.5 py-1 border border-gray-300 rounded text-xs flex-1",
                  children: [
                    /* @__PURE__ */ jsx6("option", { value: "auto", children: "Auto fit (+25px)" }),
                    ![600, 800, 1e3, 1200, 1500, 2e3].includes(canvasSize.height) && /* @__PURE__ */ jsxs4("option", { value: "custom", children: [
                      "Custom (",
                      canvasSize.height,
                      "px)"
                    ] }),
                    /* @__PURE__ */ jsx6("option", { value: "600", children: "600px" }),
                    /* @__PURE__ */ jsx6("option", { value: "800", children: "800px" }),
                    /* @__PURE__ */ jsx6("option", { value: "1000", children: "1000px" }),
                    /* @__PURE__ */ jsx6("option", { value: "1200", children: "1200px" }),
                    /* @__PURE__ */ jsx6("option", { value: "1500", children: "1500px" }),
                    /* @__PURE__ */ jsx6("option", { value: "2000", children: "2000px" }),
                    /* @__PURE__ */ jsx6("option", { value: "custom", children: "Custom" })
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxs4("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsx6("span", { className: "text-xs text-gray-600", children: "Background:" }),
              /* @__PURE__ */ jsx6(
                EmailColorInput,
                {
                  id: "canvas-background-color-button",
                  label: "Canvas background colour",
                  value: getButtonPickerHex(canvasBackgroundColor, "#ffffff"),
                  onChange: (chosenColor) => {
                    const color = chosenColor;
                    if (canvasBackgroundColor === color) return;
                    pushHistory("format", "Changed desktop background colour", "desktop");
                    setCanvasBackgroundColor(color);
                  },
                  className: "h-7 min-w-0 flex-1 px-1 border border-gray-300 rounded cursor-pointer"
                }
              )
            ] }),
            /* @__PURE__ */ jsxs4("div", { className: "space-y-1", children: [
              /* @__PURE__ */ jsxs4("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsx6("span", { className: "text-xs text-gray-600 whitespace-nowrap", children: "Pattern:" }),
                /* @__PURE__ */ jsx6("input", { value: canvasBackgroundImageUrl, onChange: (e) => {
                  pushHistory("format", "Changed desktop background image", "desktop");
                  setCanvasBackgroundImageUrl(e.target.value);
                }, placeholder: "Background image URL", className: "min-w-0 flex-1 px-2 py-1 border border-gray-300 rounded text-xs" })
              ] }),
              /* @__PURE__ */ jsxs4("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => handleImageUpload(void 0, "background"), className: "flex-1 px-2 py-1 border border-gray-300 rounded text-xs hover:bg-gray-50", children: "Upload Pattern" }),
                /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => {
                  pushHistory("format", "Removed desktop background image", "desktop");
                  setCanvasBackgroundImageUrl("");
                }, disabled: !canvasBackgroundImageUrl, className: "px-2 py-1 border border-gray-300 rounded text-xs hover:bg-gray-50 disabled:opacity-50", children: "Remove" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs4("div", { className: "flex items-center gap-2 flex-wrap", children: [
              /* @__PURE__ */ jsxs4("label", { className: "inline-flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsx6("input", { type: "checkbox", checked: snapToGrid, onChange: (e) => setSnapToGrid(e.target.checked), className: "w-3 h-3" }),
                /* @__PURE__ */ jsx6("span", { className: "text-xs whitespace-nowrap", children: "Snap" })
              ] }),
              /* @__PURE__ */ jsxs4("label", { className: "inline-flex items-center gap-1.5", children: [
                /* @__PURE__ */ jsx6("input", { type: "checkbox", checked: showGrid, onChange: (e) => setShowGrid(e.target.checked), className: "w-3 h-3" }),
                /* @__PURE__ */ jsx6("span", { className: "text-xs whitespace-nowrap", children: "Grid" })
              ] }),
              /* @__PURE__ */ jsxs4("select", { value: gridSize, onChange: (e) => setGridSize(parseInt(e.target.value, 10)), className: "px-1.5 py-1 border border-gray-300 rounded text-xs", children: [
                /* @__PURE__ */ jsx6("option", { value: "5", children: "5px" }),
                /* @__PURE__ */ jsx6("option", { value: "10", children: "10px" }),
                /* @__PURE__ */ jsx6("option", { value: "20", children: "20px" }),
                /* @__PURE__ */ jsx6("option", { value: "25", children: "25px" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs4("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsx6("div", { className: "text-xs text-gray-600", children: "Zoom:" }),
              /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap gap-1", children: [
                [50, 75, 100, 125, 150, 200].map((v) => /* @__PURE__ */ jsxs4("button", { onClick: () => {
                  setAutoFitCanvas(false);
                  setZoom(v);
                }, className: `px-1.5 py-0.5 text-xs border rounded ${!autoFitCanvas && zoom === v ? "bg-green-600 text-white border-green-600" : "border-gray-300 hover:bg-gray-50"}`, children: [
                  v,
                  "%"
                ] }, v)),
                /* @__PURE__ */ jsx6(
                  "button",
                  {
                    className: "px-1.5 py-0.5 text-xs border border-gray-300 rounded hover:bg-gray-50",
                    onClick: () => {
                      const container = document.getElementById("canvas-scroll");
                      if (container) {
                        setAutoFitCanvas(true);
                        setZoom(getCanvasFitZoom(container.clientWidth, activeCanvasWidth));
                      }
                    },
                    children: "Fit"
                  }
                ),
                /* @__PURE__ */ jsx6(
                  "button",
                  {
                    className: "px-1.5 py-0.5 text-xs border border-gray-300 rounded hover:bg-gray-50",
                    onClick: () => {
                      const container = document.getElementById("canvas-scroll");
                      if (container)
                        container.scrollTo({
                          left: 0,
                          top: 0,
                          behavior: "smooth"
                        });
                    },
                    children: "Center"
                  }
                )
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs4("div", { className: "border-b border-gray-200 pb-3", children: [
          /* @__PURE__ */ jsx6("div", { className: "text-xs font-medium text-gray-600 mb-2", children: "Version" }),
          /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxs4("button", { type: "button", onClick: () => {
              if (editingTextElement) finishEditingText();
              setPreviewWidth(null);
              setActiveEditorView("desktop");
            }, className: `px-2 py-1.5 border rounded-md text-xs flex items-center justify-center gap-1 ${activeEditorView === "desktop" ? "bg-green-50 border-green-300 text-green-700" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`, children: [
              /* @__PURE__ */ jsx6(Monitor, { className: "w-3 h-3" }),
              /* @__PURE__ */ jsx6("span", { children: "Desktop" })
            ] }),
            /* @__PURE__ */ jsxs4("button", { type: "button", onClick: () => {
              setPreviewWidth(null);
              openMobileVersion();
            }, className: `px-2 py-1.5 border rounded-md text-xs flex items-center justify-center gap-1 ${activeEditorView === "mobile" ? "bg-green-50 border-green-300 text-green-700" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`, children: [
              /* @__PURE__ */ jsx6(Smartphone, { className: "w-3 h-3" }),
              /* @__PURE__ */ jsx6("span", { children: "Mobile" })
            ] })
          ] })
        ] }),
        activeEditorView === "mobile" && /* @__PURE__ */ jsxs4("div", { className: "border-b border-gray-200 pb-3", children: [
          /* @__PURE__ */ jsx6("div", { className: "text-xs font-medium text-gray-600 mb-2", children: "Mobile Length" }),
          /* @__PURE__ */ jsxs4("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxs4("span", { className: "px-1.5 py-0.5 border border-gray-300 rounded text-xs bg-gray-50", children: [
              MOBILE_EMAIL_SAFE_WIDTH,
              "px wide"
            ] }),
            /* @__PURE__ */ jsxs4(
              "select",
              {
                "aria-label": "Mobile email height",
                value: mobileAutoFitHeight ? "auto" : ["600", "800", "1000", "1200", "1500", "2000"].includes(String(mobileCanvasHeight)) ? String(mobileCanvasHeight) : "custom",
                onChange: async (e) => {
                  const v = e.target.value;
                  if (v === "auto") {
                    pushHistory("format", "Fit mobile length to content", "mobile");
                    setMobileAutoFitHeight(true);
                    return;
                  }
                  if (v === "custom") {
                    const canApply = guardPromptedEdit();
                    const input = await askInline("Enter mobile length in pixels (e.g., 2400):", String(mobileCanvasHeight));
                    if (!input || !canApply()) return;
                    const n = parseInt(input, 10);
                    if (Number.isFinite(n) && n >= 400 && n <= 1e4) {
                      setRequestedMobileCanvasHeight(n);
                    } else {
                      showMessage("Please enter a valid number between 400 and 10000.");
                    }
                    return;
                  }
                  setRequestedMobileCanvasHeight(parseInt(v, 10));
                },
                className: "px-1.5 py-1 border border-gray-300 rounded text-xs flex-1",
                children: [
                  /* @__PURE__ */ jsx6("option", { value: "auto", children: "Auto fit (+25px)" }),
                  ![600, 800, 1e3, 1200, 1500, 2e3].includes(mobileCanvasHeight) && /* @__PURE__ */ jsxs4("option", { value: "custom", children: [
                    "Custom (",
                    mobileCanvasHeight,
                    "px)"
                  ] }),
                  /* @__PURE__ */ jsx6("option", { value: "600", children: "600px" }),
                  /* @__PURE__ */ jsx6("option", { value: "800", children: "800px" }),
                  /* @__PURE__ */ jsx6("option", { value: "1000", children: "1000px" }),
                  /* @__PURE__ */ jsx6("option", { value: "1200", children: "1200px" }),
                  /* @__PURE__ */ jsx6("option", { value: "1500", children: "1500px" }),
                  /* @__PURE__ */ jsx6("option", { value: "2000", children: "2000px" }),
                  /* @__PURE__ */ jsx6("option", { value: "custom", children: "Custom" })
                ]
              }
            )
          ] })
        ] }),
        activeEditorView === "mobile" && /* @__PURE__ */ jsxs4("div", { className: "border-b border-gray-200 pb-3 space-y-2", children: [
          /* @__PURE__ */ jsx6("div", { className: "text-xs font-medium text-gray-600", children: "Mobile background" }),
          /* @__PURE__ */ jsxs4("label", { className: "flex items-center gap-2 text-xs text-gray-600", children: [
            "Colour",
            /* @__PURE__ */ jsx6(EmailColorInput, { label: "Mobile canvas background colour", value: getButtonPickerHex(mobileBackgroundColor, "#ffffff"), onChange: (chosenColor) => {
              const color = chosenColor;
              if (color === mobileBackgroundColor) return;
              pushHistory("format", "Changed mobile background colour", "mobile");
              setMobileBackgroundColor(color);
            }, className: "h-7 min-w-0 flex-1 rounded border border-gray-300" })
          ] }),
          /* @__PURE__ */ jsx6("input", { "aria-label": "Mobile background image URL", value: mobileBackgroundImageUrl, onChange: (event) => {
            pushHistory("format", "Changed mobile background image", "mobile");
            setMobileBackgroundImageUrl(event.target.value);
          }, placeholder: "Background image URL", className: "w-full rounded border border-gray-300 px-2 py-1 text-xs" }),
          /* @__PURE__ */ jsxs4("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => handleImageUpload(void 0, "background"), className: "flex-1 rounded border border-gray-300 px-2 py-1 text-xs", children: "Upload Pattern" }),
            /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => {
              pushHistory("format", "Removed mobile background image", "mobile");
              setMobileBackgroundImageUrl("");
            }, disabled: !mobileBackgroundImageUrl, className: "rounded border border-gray-300 px-2 py-1 text-xs disabled:opacity-50", children: "Remove" })
          ] })
        ] }),
        activeEditorView === "desktop" && editorElements.length > 0 && /* @__PURE__ */ jsxs4("div", { className: "border-b border-gray-200 pb-3", children: [
          /* @__PURE__ */ jsx6("div", { className: "text-xs font-medium text-gray-600 mb-2", children: "Desktop Layers" }),
          /* @__PURE__ */ jsx6("div", { className: "space-y-1 max-h-48 overflow-y-auto pr-1", children: desktopLayerElements.map((element, index) => {
            const selected = selectedIds.includes(element.id);
            const isTopBanner = isTopBannerElement(element);
            const previousIsTopBanner = index > 0 && isTopBannerElement(desktopLayerElements[index - 1]);
            return /* @__PURE__ */ jsxs4("div", { "data-desktop-layer-id": element.id, className: `flex items-center gap-1 rounded border px-1.5 py-1 ${selected ? "border-green-300 bg-green-50" : "border-gray-200 bg-white"}`, children: [
              /* @__PURE__ */ jsx6(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setSelectedElement(element.id);
                    setSelectedIds([element.id]);
                    revealLayer(element.id);
                  },
                  className: "min-w-0 flex-1 text-left text-xs text-gray-700 hover:text-green-700",
                  title: getLayerLabel(element),
                  children: /* @__PURE__ */ jsx6("span", { className: "block truncate", children: getLayerLabel(element) })
                }
              ),
              /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => moveDesktopLayer(element.id, -1), disabled: index === 0 || isTopBanner || previousIsTopBanner, className: "h-6 w-6 inline-flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40", title: "Move up", children: /* @__PURE__ */ jsx6(ChevronUp, { className: "h-3.5 w-3.5" }) }),
              /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => moveDesktopLayer(element.id, 1), disabled: index === desktopLayerElements.length - 1 || isTopBanner, className: "h-6 w-6 inline-flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40", title: "Move down", children: /* @__PURE__ */ jsx6(ChevronDown, { className: "h-3.5 w-3.5" }) })
            ] }, element.id);
          }) })
        ] }),
        activeEditorView === "mobile" && editorElements.length > 0 && /* @__PURE__ */ jsxs4("div", { className: "border-b border-gray-200 pb-3", children: [
          /* @__PURE__ */ jsx6("div", { className: "text-xs font-medium text-gray-600 mb-2", children: "Mobile Layers" }),
          /* @__PURE__ */ jsx6("div", { className: "space-y-1 max-h-48 overflow-y-auto pr-1", children: mobileLayerElements.map((element, index) => {
            const selected = selectedIds.includes(element.id);
            const isTopBanner = isTopBannerElement(element);
            const previousIsTopBanner = index > 0 && isTopBannerElement(mobileLayerElements[index - 1]);
            return /* @__PURE__ */ jsxs4("div", { className: `flex items-center gap-1 rounded border px-1.5 py-1 ${selected ? "border-green-300 bg-green-50" : "border-gray-200 bg-white"}`, children: [
              /* @__PURE__ */ jsx6(
                "button",
                {
                  type: "button",
                  onClick: () => {
                    setSelectedElement(element.id);
                    setSelectedIds([element.id]);
                    revealLayer(element.id);
                  },
                  className: "min-w-0 flex-1 text-left text-xs text-gray-700 hover:text-green-700",
                  title: getMobileLayerLabel(element),
                  children: /* @__PURE__ */ jsx6("span", { className: "block truncate", children: getMobileLayerLabel(element) })
                }
              ),
              /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => moveMobileLayer(element.id, -1), disabled: index === 0 || isTopBanner || previousIsTopBanner, className: "h-6 w-6 inline-flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40", title: "Move up", children: /* @__PURE__ */ jsx6(ChevronUp, { className: "h-3.5 w-3.5" }) }),
              /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => moveMobileLayer(element.id, 1), disabled: index === mobileLayerElements.length - 1 || isTopBanner, className: "h-6 w-6 inline-flex items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40", title: "Move down", children: /* @__PURE__ */ jsx6(ChevronDown, { className: "h-3.5 w-3.5" }) })
            ] }, element.id);
          }) })
        ] }),
        /* @__PURE__ */ jsxs4("div", { className: "border-b border-gray-200 pb-3", children: [
          /* @__PURE__ */ jsx6("div", { className: "text-xs font-medium text-gray-600 mb-2", children: "Actions" }),
          /* @__PURE__ */ jsxs4("div", { className: "flex gap-2 mb-2", children: [
            /* @__PURE__ */ jsxs4(
              "button",
              {
                onClick: (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (isEditingTextFlagRef.current && editingTextElement) {
                    finishEditingText();
                    setTimeout(() => {
                      historyActionsRef.current.undo();
                    }, 50);
                  } else {
                    undo();
                  }
                },
                disabled: !canUndo,
                className: "flex-1 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1",
                title: "Undo \u2014 up to 100 changes (Cmd+Z / Ctrl+Z)",
                children: [
                  /* @__PURE__ */ jsx6(Undo2, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx6("span", { children: "Undo" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs4(
              "button",
              {
                onClick: (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (isEditingTextFlagRef.current && editingTextElement) {
                    finishEditingText();
                    setTimeout(() => {
                      historyActionsRef.current.redo();
                    }, 50);
                  } else {
                    redo();
                  }
                },
                disabled: !canRedo,
                className: "flex-1 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1",
                title: "Redo (Cmd+Shift+Z / Ctrl+Shift+Z)",
                children: [
                  /* @__PURE__ */ jsx6(Redo2, { className: "w-3 h-3" }),
                  /* @__PURE__ */ jsx6("span", { children: "Redo" })
                ]
              }
            )
          ] }),
          activeEditorView === "desktop" && /* @__PURE__ */ jsx6("button", { onClick: () => fitAllTextBoxesTightly("desktop"), disabled: editorElements.length === 0, className: "w-full mb-2 px-2 py-1.5 border border-green-300 rounded-md text-xs font-medium text-green-800 bg-green-50 hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed", title: "Make every desktop text and heading box fit its visible words with equal top and bottom spacing", children: "Tight Fit All Text & Headings" }),
          activeEditorView === "mobile" && /* @__PURE__ */ jsx6("button", { onClick: () => fitAllTextBoxesTightly("mobile"), disabled: editorElements.length === 0, className: "w-full mb-2 px-2 py-1.5 border border-green-300 rounded-md text-xs font-medium text-green-800 bg-green-50 hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed", title: "Make every mobile text and heading box fit its visible words with equal top and bottom spacing", children: "Tight Fit All Text & Headings" }),
          activeEditorView === "desktop" && /* @__PURE__ */ jsxs4("button", { onClick: tidyCurrentLayout, disabled: editorElements.length === 0, className: "w-full mb-2 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1", title: "Clear overlapping items while keeping the design in place", children: [
            /* @__PURE__ */ jsx6(ArrowUpDown, { className: "w-3 h-3" }),
            /* @__PURE__ */ jsx6("span", { children: "Tidy Layout" })
          ] }),
          activeEditorView === "mobile" && /* @__PURE__ */ jsxs4(Fragment2, { children: [
            /* @__PURE__ */ jsxs4("button", { onClick: tidyCurrentLayout, disabled: editorElements.length === 0, className: "w-full mb-2 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1", title: "Apply mobile spacing and clear overlaps while keeping fonts and image sizes", children: [
              /* @__PURE__ */ jsx6(ArrowUpDown, { className: "w-3 h-3" }),
              /* @__PURE__ */ jsx6("span", { children: "Tidy Layout" })
            ] }),
            /* @__PURE__ */ jsx6("button", { onClick: matchMobileToDesktopDesign, disabled: editorElements.length === 0, className: "w-full mb-2 px-2 py-1.5 border border-green-300 rounded-md text-xs text-green-800 bg-green-50 hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed", title: "Match the complete desktop design at phone width with larger mobile text and room for every line", children: "Match desktop design" }),
            /* @__PURE__ */ jsx6("button", { onClick: matchMobileToDesktopOrder, disabled: editorElements.length === 0, className: "w-full mb-2 px-2 py-1.5 border border-green-300 rounded-md text-xs text-green-800 bg-green-50 hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed", title: "Rebuild the mobile order from the desktop sections, keeping each column together", children: "Match desktop order" }),
            /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-500 mb-2", children: "Match desktop design copies the complete design at phone width, keeps larger mobile text and makes room for it. Backgrounds and everything below move together. Match desktop order only changes the order. Undo restores your previous mobile design." })
          ] }),
          /* @__PURE__ */ jsx6(
            "button",
            {
              type: "button",
              onMouseDown: () => {
                if (editingTextElement) finishEditingText();
              },
              onClick: applySelectionToBothVersions,
              disabled: !selectedElement && !selectedIds.length,
              className: "w-full mb-2 px-2 py-1.5 border border-green-300 rounded-md text-xs text-green-800 bg-green-50 hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed",
              children: "Apply to both versions"
            }
          ),
          /* @__PURE__ */ jsxs4("p", { className: "text-xs text-gray-500 mb-2", children: [
            "Copies the selected item's wording, colours, images and links from ",
            activeEditorView === "mobile" ? "Mobile to Desktop" : "Desktop to Mobile",
            ". A background includes the items inside it. Each version keeps its own fonts, sizes, positions and spacing."
          ] }),
          /* @__PURE__ */ jsxs4("div", { className: "flex flex-wrap items-center gap-2 min-w-0", children: [
            /* @__PURE__ */ jsxs4("div", { className: "relative flex-1", children: [
              /* @__PURE__ */ jsxs4("button", { onClick: () => setHistoryOpen((o) => !o), className: "w-full px-2 py-1.5 border border-gray-300 rounded-md text-xs text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-1", children: [
                "History",
                /* @__PURE__ */ jsx6("svg", { className: `w-3 h-3 transition-transform ${historyOpen ? "rotate-180" : ""}`, fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M19 9l-7 7-7-7" }) })
              ] }),
              historyOpen && /* @__PURE__ */ jsxs4("div", { className: "absolute left-0 right-0 mt-1 max-h-64 overflow-auto bg-white border border-gray-200 rounded-md shadow-lg z-50", children: [
                /* @__PURE__ */ jsx6("div", { className: "p-2 border-b text-xs font-medium text-gray-700", children: "Action History" }),
                /* @__PURE__ */ jsxs4("ul", { className: "divide-y divide-gray-100", children: [
                  historyEntriesRef.current.length === 0 && /* @__PURE__ */ jsx6("li", { className: "p-2 text-xs text-gray-500", children: "No actions yet" }),
                  historyEntriesRef.current.map((entry) => /* @__PURE__ */ jsx6("li", { children: /* @__PURE__ */ jsxs4(
                    "button",
                    {
                      className: "w-full text-left p-2 hover:bg-gray-50",
                      onClick: () => {
                        const current = JSON.parse(JSON.stringify(editorElements));
                        rememberMobilePage(current);
                        historyRef.current.push(current);
                        futureRef.current = [];
                        const snapshotClone = JSON.parse(JSON.stringify(entry.snapshot));
                        restoreMobilePage(entry.snapshot);
                        setEditorElements(snapshotClone);
                        requestAnimationFrame(() => syncRichTextDomRef.current());
                        setSelectedElement(null);
                        setSelectedIds([]);
                        setTextEditingActive(false);
                        setEditingTextElement(null);
                        setHistoryOpen(false);
                      },
                      children: [
                        /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between", children: [
                          /* @__PURE__ */ jsx6("span", { className: "text-[10px] text-gray-500", children: new Date(entry.timestamp).toLocaleString() }),
                          /* @__PURE__ */ jsx6("span", { className: "ml-1 inline-flex items-center rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-700", children: entry.type })
                        ] }),
                        /* @__PURE__ */ jsx6("div", { className: "mt-0.5 text-xs text-gray-700 truncate", children: entry.description })
                      ]
                    }
                  ) }, entry.id))
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx6("span", { className: "text-[11px] text-gray-500 whitespace-nowrap min-w-0", children: saveStateText }),
            /* @__PURE__ */ jsx6("button", { onClick: handleSave, disabled: saving || uploadingImage, className: "px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 text-xs", children: "Save template" }),
            saveError && /* @__PURE__ */ jsx6("button", { onClick: handleSave, disabled: !templateForm.name || !templateForm.subject || editorElements.length === 0 || saving || uploadingImage, className: "px-2 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 text-xs whitespace-nowrap", children: saving ? "Saving..." : "Try saving again" })
          ] }),
          /* @__PURE__ */ jsxs4("p", { className: "mt-2 text-xs text-gray-500", children: [
            "JPG, PNG and WebP images up to 25 MB are resized automatically to fit ",
            host?.name || "Helfi",
            "\u2019s ",
            host?.imageLimits?.limitLabel || "512 KB",
            " upload limit. Animated images must already fit the limit. Review image clarity before sending."
          ] }),
          uploadingImage && /* @__PURE__ */ jsx6("p", { role: "status", className: "mt-2 text-xs text-green-700", children: imageUploadStatus }),
          !uploadingImage && imageUploadSummary && /* @__PURE__ */ jsx6("p", { role: "status", className: "mt-2 text-xs text-green-700", children: imageUploadSummary }),
          uploadError && /* @__PURE__ */ jsx6("p", { role: "alert", className: "mt-2 rounded border border-red-200 bg-red-50 p-2 text-xs text-red-800 break-words", children: uploadError }),
          saveError && /* @__PURE__ */ jsx6("p", { role: "alert", className: "mt-2 rounded border border-red-200 bg-red-50 p-2 text-xs text-red-800 break-words", children: saveError })
        ] }),
        /* @__PURE__ */ jsxs4("div", { className: "border-b border-gray-200 pb-3 space-y-1", children: [
          /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => openBackgroundPlacement(), className: "w-full p-2 text-left text-xs font-medium border border-green-200 rounded-md hover:bg-green-50", children: "Add Background Section" }),
          renderBackgroundPlacement(),
          backgroundBands.map((band, index) => /* @__PURE__ */ jsxs4(
            "button",
            {
              type: "button",
              onClick: () => selectBackgroundSection(band.id),
              "aria-pressed": selectedElement === band.id,
              className: "flex w-full items-center gap-2 rounded border px-2 py-1 text-left text-xs aria-pressed:border-green-500 aria-pressed:bg-green-50",
              children: [
                /* @__PURE__ */ jsx6("span", { className: "h-4 w-4 rounded border", style: { backgroundColor: band.color } }),
                "Background Section ",
                index + 1
              ]
            },
            band.id
          ))
        ] }),
        /* @__PURE__ */ jsx6(
          EmailSavedPreviewControl,
          {
            canOpen: Boolean(savedPreviewTemplate && !saving && !saveError && latestTemplateSnapshotRef.current === lastSavedSnapshotRef.current),
            href: savedPreviewUrl || void 0,
            onHostOpen: openSavedPreview && savedPreviewTemplate ? () => openSavedPreview({ id: savedPreviewTemplate.id, client: "generic", view: activeEditorView }) : void 0,
            onActivate: (event) => {
              if (!savedPreviewTemplate || saving || saveError || latestTemplateSnapshotRef.current !== lastSavedSnapshotRef.current) {
                event.preventDefault();
                showMessage("Save the template first before opening the preview window.");
                return false;
              }
              return true;
            }
          }
        ),
        /* @__PURE__ */ jsxs4("label", { className: "my-2 flex items-center gap-2 text-xs text-gray-700", children: [
          /* @__PURE__ */ jsx6("input", { type: "checkbox", checked: mobileFollowsDesktop, onChange: (event) => toggleMobileFollowing(event.target.checked) }),
          "Keep mobile matched to desktop"
        ] }),
        /* @__PURE__ */ jsx6("p", { className: "mb-3 text-xs text-gray-500", children: "When on, desktop edits update the phone layout. Editing Mobile or matching its order turns this off." }),
        /* @__PURE__ */ jsxs4("div", { className: "space-y-1.5 mb-3", children: [
          /* @__PURE__ */ jsx6("button", { onClick: () => {
            void openPreparedPreview();
          }, className: `w-full p-2 text-left border rounded-md hover:shadow-sm transition-all ${previewMode ? "bg-green-50 border-green-300 text-green-700" : "border-gray-200 hover:bg-gray-50"}`, children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
            /* @__PURE__ */ jsx6(Eye, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
            /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: previewMode ? "Exit Preview" : "Email Preview" })
          ] }) }),
          /* @__PURE__ */ jsx6(
            "button",
            {
              type: "button",
              onClick: () => void openPreparedPreview(frameWidth > 600 ? 360 : desktopPreviewWidth),
              className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all",
              children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
                frameWidth > 600 ? /* @__PURE__ */ jsx6(Smartphone, { className: "w-4 h-4" }) : /* @__PURE__ */ jsx6(Monitor, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: frameWidth > 600 ? "Preview on phone" : "Preview on desktop" })
              ] })
            }
          )
        ] }),
        activeEditorView === "desktop" && /* @__PURE__ */ jsxs4("div", { children: [
          /* @__PURE__ */ jsx6("h4", { className: "font-medium text-gray-900 mb-2 text-sm", children: "Elements" }),
          /* @__PURE__ */ jsxs4("div", { className: "space-y-1.5", children: [
            renderSymbolLibrary(),
            /* @__PURE__ */ jsxs4("button", { type: "button", "aria-label": "Benefits list", onClick: addBenefitsList, className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-green-50", children: [
              /* @__PURE__ */ jsx6("span", { "aria-hidden": "true", className: "mr-2 text-green-700", children: "\u2713" }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Benefits list" })
            ] }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("text"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Type, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Text Block" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("heading"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Heading, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Heading" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => handleImageUpload(), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Image2, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Image" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: addTwoImageRow, className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Image2, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "2 Images" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => handleImageUpload(void 0, "banner"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Maximize2, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Banner" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("button"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(MousePointerClick, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Button" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("video"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Video, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Video" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: addOutreachVideoLayout, className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Video, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Video Email Layout" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: addPromptedYoutubeRow, className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Video, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "2 YouTube Thumbnails" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("divider"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Minus, { className: "w-4 h-4 text-gray-600", strokeWidth: 2.5 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Divider" })
            ] }) }),
            Object.entries(elementExtensions || {}).map(([kind, extension]) => /* @__PURE__ */ jsx6("div", { children: extension?.renderAddControls?.({ view: activeEditorView, insert: insertExtensionElement }) }, `${kind}-${activeEditorView}`))
          ] })
        ] }),
        activeEditorView === "mobile" && /* @__PURE__ */ jsxs4("div", { children: [
          /* @__PURE__ */ jsx6("h4", { className: "font-medium text-gray-900 mb-2 text-sm", children: "Mobile Elements" }),
          Object.entries(elementExtensions || {}).map(([kind, extension]) => /* @__PURE__ */ jsx6("div", { children: extension?.renderAddControls?.({ view: activeEditorView, insert: insertExtensionElement }) }, kind)),
          /* @__PURE__ */ jsxs4("div", { className: "space-y-1.5", children: [
            renderSymbolLibrary(),
            /* @__PURE__ */ jsxs4("button", { type: "button", "aria-label": "Benefits list", onClick: addBenefitsList, className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-green-50", children: [
              /* @__PURE__ */ jsx6("span", { "aria-hidden": "true", className: "mr-2 text-green-700", children: "\u2713" }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Benefits list" })
            ] }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("text"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Type, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Text Block" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("heading"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Heading, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Heading" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => handleImageUpload(void 0, "mobile-image"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Image2, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Image" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("button"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(MousePointerClick, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Button" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("video"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Video, { className: "w-4 h-4 text-gray-600", strokeWidth: 2 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Video" })
            ] }) }),
            /* @__PURE__ */ jsx6("button", { onClick: () => addElement("divider"), className: "w-full p-2 text-left border border-gray-200 rounded-md hover:bg-gray-50 hover:shadow-sm transition-all", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
              /* @__PURE__ */ jsx6(Minus, { className: "w-4 h-4 text-gray-600", strokeWidth: 2.5 }),
              /* @__PURE__ */ jsx6("span", { className: "text-xs font-medium", children: "Divider" })
            ] }) })
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxs4("div", { className: `w-1 bg-gray-200 hover:bg-green-400 cursor-col-resize flex-shrink-0 relative transition-colors ${isLeftSidebarResizing ? "bg-green-500" : ""}`, "data-admin-editor-resizer": true, onMouseDown: handleLeftSidebarResizeStart, onDoubleClick: handleLeftSidebarResizeDoubleClick, title: "Drag to resize settings panel, double-click to reset", children: [
        /* @__PURE__ */ jsx6("div", { className: "absolute inset-y-0 left-0 w-1 bg-green-500 opacity-0 hover:opacity-100 transition-opacity" }),
        /* @__PURE__ */ jsx6("div", { className: "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-gray-300 rounded-full shadow-sm opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center", children: /* @__PURE__ */ jsx6("svg", { className: "w-3 h-3 text-gray-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M8 12h8m-4-4v8" }) }) })
      ] }),
      /* @__PURE__ */ jsx6("div", { "data-admin-editor-panel": "design", className: "flex-1 flex flex-col min-w-0 min-h-0 relative", children: /* @__PURE__ */ jsx6(
        "div",
        {
          id: "canvas-scroll",
          className: "flex-1 bg-gray-100 overflow-auto px-6 pb-4",
          style: previewMode ? { padding: 0 } : { paddingTop: CANVAS_TOP_PADDING },
          onClick: (e) => {
            if (e.target !== e.currentTarget || previewMode) return;
            if (dragStateRef.current.dragStarted || dragStateRef.current.isDragging || selectionDragRef.current.active) return;
            if (editingTextElement) finishEditingText();
            setSelectedElement(null);
            setSelectedIds([]);
            window.getSelection()?.removeAllRanges();
          },
          children: previewMode ? (
            /* Email Client Preview Mode */
            /* @__PURE__ */ jsx6("div", { className: "w-full h-full", children: /* @__PURE__ */ jsxs4("div", { className: "bg-white h-full flex flex-col", children: [
              /* @__PURE__ */ jsx6("div", { className: "bg-gray-50 px-4 py-3 border-b flex-shrink-0", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between", children: [
                /* @__PURE__ */ jsxs4("div", { children: [
                  /* @__PURE__ */ jsxs4("h3", { className: "text-lg font-semibold text-gray-900", children: [
                    frameWidth <= 600 ? "Phone" : "Desktop",
                    " preview \xB7 ",
                    frameWidth,
                    "px"
                  ] }),
                  /* @__PURE__ */ jsxs4("p", { className: "text-sm text-gray-600", children: [
                    templateForm.name || "Untitled Template",
                    " \u2022 Subject: ",
                    preparedPreview?.subject || "No subject"
                  ] }),
                  jsx6("select", { "aria-label": "Inbox display", className:"mt-1 text-sm rounded-lg", value:inboxMode, onChange:e=>setInboxMode(e.target.value),
                    children:Object.entries(inboxModes).map(([key,label])=>jsx6("option",{value:key,children:label},key)) }),
                  jsxs4("p", { className:"mt-1 text-xs text-gray-600", children:[
                    "Prepared for delivery. Display checks are simulations. ", inboxAdvice(preparedPreview?.html || "")
                  ] })
                ] }),
                /* @__PURE__ */ jsx6("button", { onClick: closePreparedPreview, className: "px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700", children: "Back to Editor" })
              ] }) }),
              /* @__PURE__ */ jsx6("div", { ref: previewHolder, className: "flex-1 min-h-0 overflow-hidden", children: /* @__PURE__ */ jsx6("div", { className: "bg-white h-full overflow-hidden mx-auto", style: { width: frameWidth * previewScale }, children: /* @__PURE__ */ jsx6(
                "iframe",
                {
                  sandbox: "",
                  srcDoc: preparedPreview?.snapshot === autosaveSnapshot ? inboxHtml(preparedPreview.html, inboxMode) : "<p>Design changed. Exit and reopen the preview to see your latest edits.</p>",
                  className: "border-0",
                  title: `${frameWidth}px Email Preview`,
                  style: { display: "block", width: frameWidth, maxWidth: "none", height: `${100 / previewScale}%`, transform: `scale(${previewScale})`, transformOrigin: "top left" }
                }
              ) }) })
            ] }) })
          ) : (
            /* Regular Template Editor Mode */
            /* @__PURE__ */ jsxs4(
              "div",
              {
                ref: canvasWrapperRef,
                className: "shadow-lg mx-auto relative",
                tabIndex: -1,
                style: {
                  width: `${Math.round(activeCanvasWidth * (zoom / 100))}px`,
                  height: `${Math.round(activeCanvasHeight * (zoom / 100))}px`,
                  overflow: zoom < 100 ? "clip" : void 0,
                  overflowClipMargin: "20px",
                  backgroundColor: activeBackgroundColor,
                  backgroundImage: activeBackgroundImageUrl ? `url("${activeBackgroundImageUrl}")` : void 0,
                  backgroundRepeat: activeBackgroundImageUrl ? "repeat" : void 0,
                  backgroundSize: activeBackgroundImageUrl ? `${Math.round(420 * (zoom / 100))}px ${Math.round(420 * (zoom / 100))}px` : void 0,
                  border: "1px solid #e5e7eb",
                  marginTop: 16,
                  outline: "none"
                },
                onMouseDown: (e) => {
                  if (canvasWrapperRef.current && !editingTextElement) {
                    setTimeout(() => {
                      if (canvasWrapperRef.current) {
                        canvasWrapperRef.current.focus({ preventScroll: true });
                      }
                    }, 0);
                  }
                  startCanvasSelectionBox(e);
                },
                onClick: (e) => {
                  const timeSinceLastInteraction = Date.now() - lastElementInteractionRef.current;
                  const wasRecentlyInteractingWithElement = timeSinceLastInteraction < 100;
                  const isCurrentlyDragging = dragStateRef.current.dragStarted || dragStateRef.current.isDragging;
                  const justUsedSelectionBox = selectionDragRef.current.dragged;
                  if (!wasRecentlyInteractingWithElement && !isCurrentlyDragging && !justUsedSelectionBox) {
                    setSelectedElement(null);
                    setSelectedIds([]);
                    if (editingTextElement) {
                      finishEditingText();
                    }
                  }
                },
                children: [
                  /* @__PURE__ */ jsx6("div", { className: "fixed inset-0", "aria-hidden": true, style: { pointerEvents: "none" } }),
                  /* @__PURE__ */ jsxs4(
                    "div",
                    {
                      className: "relative",
                      style: {
                        width: `${activeCanvasWidth}px`,
                        height: `${activeCanvasHeight}px`,
                        transform: `scale(${zoom / 100})`,
                        transformOrigin: "top left"
                      },
                      children: [
                        getSectionBackgroundBands(activeEditorView === "mobile" ? getMobileSortedElements().map((item) => [getElementForView(item, "mobile")]) : getDesktopLayerRows(editorElements, true).map((row) => row.ids.map((id) => editorElements.find((item) => item.id === id)).filter(Boolean)), activeCanvasHeight).map((band, index) => /* @__PURE__ */ jsx6("div", { "data-section-background-band": band.color, "aria-hidden": "true", className: "absolute pointer-events-none", style: { left: 0, zIndex: backgroundBands.length ? 1 : void 0, width: "100%", top: band.top, height: clipBandHeight(band), backgroundColor: band.color, boxSizing: "border-box", ...band.topLine ? { borderTop: `${band.topLine.width}px solid ${band.topLine.color}` } : {}, ...band.bottomLine ? { borderBottom: `${band.bottomLine.width}px solid ${band.bottomLine.color}` } : {} } }, index)),
                        showGrid && /* @__PURE__ */ jsx6(
                          "div",
                          {
                            className: "absolute inset-0 pointer-events-none",
                            style: {
                              backgroundImage: `
                      linear-gradient(to right, rgba(0,0,0,0.03) 1px, transparent 1px),
                      linear-gradient(to bottom, rgba(0,0,0,0.03) 1px, transparent 1px)
                    `,
                              backgroundSize: `${gridSize}px ${gridSize}px`,
                              paddingTop: 8
                            }
                          }
                        ),
                        selectionBox?.active && /* @__PURE__ */ jsx6(
                          "div",
                          {
                            className: "absolute pointer-events-none z-[60] rounded-sm border border-green-500 bg-green-500/10",
                            style: {
                              left: selectionBox.x,
                              top: selectionBox.y,
                              width: selectionBox.width,
                              height: selectionBox.height
                            }
                          }
                        ),
                        showAlignmentGuides.map((guide, index) => {
                          const guideColor = guide.color || "#267245";
                          return /* @__PURE__ */ jsx6(
                            "div",
                            {
                              className: "absolute pointer-events-none z-50",
                              style: {
                                ...guide.type === "vertical" ? {
                                  left: guide.position,
                                  top: 0,
                                  width: "1px",
                                  height: "100%",
                                  backgroundColor: guideColor,
                                  boxShadow: `0 0 4px ${guideColor}80`
                                } : {
                                  left: 0,
                                  top: guide.position,
                                  width: "100%",
                                  height: "1px",
                                  backgroundColor: guideColor,
                                  boxShadow: `0 0 4px ${guideColor}80`
                                }
                              },
                              children: /* @__PURE__ */ jsx6(
                                "div",
                                {
                                  className: "absolute text-white px-2 py-1 text-xs rounded shadow-sm",
                                  style: {
                                    backgroundColor: guideColor,
                                    ...guide.type === "vertical" ? {
                                      left: "4px",
                                      top: "10px"
                                    } : {
                                      left: "10px",
                                      top: "-24px"
                                    }
                                  },
                                  children: guide.label
                                }
                              )
                            },
                            index
                          );
                        }),
                        measureOverlays.map((m, i) => /* @__PURE__ */ jsx6(
                          "div",
                          {
                            className: `absolute pointer-events-none z-40 transition-opacity duration-300 ${fadeTick ? "opacity-60" : "opacity-100"}`,
                            style: {
                              left: `${Math.min(m.x1, m.x2)}px`,
                              top: `${Math.min(m.y1, m.y2)}px`,
                              width: `${Math.max(1, Math.abs(m.x2 - m.x1))}px`,
                              height: `${Math.max(1, Math.abs(m.y2 - m.y1))}px`,
                              borderTop: m.y1 === m.y2 ? `1px dashed ${m.color || "#10b981"}` : void 0,
                              borderLeft: m.x1 === m.x2 ? `1px dashed ${m.color || "#10b981"}` : void 0
                            },
                            children: /* @__PURE__ */ jsx6(
                              "div",
                              {
                                className: "absolute -translate-y-1/2 -translate-x-1/2 text-white text-[10px] px-1.5 py-0.5 rounded",
                                style: {
                                  left: "50%",
                                  top: "50%",
                                  background: m.color || "#10b981"
                                },
                                children: m.label
                              }
                            )
                          },
                          `m-${i}`
                        )),
                        neighborHighlights.map((r, i) => /* @__PURE__ */ jsx6(
                          "div",
                          {
                            className: "absolute pointer-events-none z-30",
                            style: {
                              left: r.x,
                              top: r.y,
                              width: r.w,
                              height: r.h,
                              border: "1px solid rgba(38,114,69,0.4)",
                              borderRadius: 2
                            }
                          },
                          `n-${i}`
                        )),
                        multiSelectionBounds && /* @__PURE__ */ jsx6(
                          "div",
                          {
                            className: "absolute pointer-events-none z-40 rounded-sm border-2 border-green-600",
                            style: {
                              left: multiSelectionBounds.x - 6,
                              top: multiSelectionBounds.y - 6,
                              width: multiSelectionBounds.right - multiSelectionBounds.x + 12,
                              height: multiSelectionBounds.bottom - multiSelectionBounds.y + 12,
                              boxShadow: "0 0 0 1px rgba(255,255,255,0.85)"
                            },
                            children: /* @__PURE__ */ jsxs4("div", { className: "absolute -top-7 left-0 rounded bg-green-600 px-2 py-0.5 text-xs font-medium text-white shadow", children: [
                              selectedElements.length,
                              " selected"
                            ] })
                          }
                        ),
                        editorElements.filter((element) => isElementVisibleInView(element, activeEditorView)).map((element) => {
                          const displayElement = activeEditorView === "mobile" ? getElementForView(element, "mobile") : element;
                          const band = bandById.get(element.id);
                          const displayStyle = band ? { ...displayElement.style, position: { x: 0, y: band.top }, width: activeCanvasWidth, height: clipBandHeight(band) } : displayElement.style;
                          const isTextualElement = element.type === "text" || element.type === "heading";
                          const isSelected = selectedIds.includes(element.id);
                          const isSingleSelected = selectedElement === element.id && selectedIds.length <= 1;
                          return /* @__PURE__ */ jsxs4(
                            "div",
                            {
                              "data-editor-element-id": element.id,
                              onDoubleClick: (event) => {
                                if (element.type !== "button" || editingTextElement === element.id) return;
                                event.stopPropagation();
                                startEditingText(element.id);
                              },
                              "data-independent-background": band ? band.color : void 0,
                              className: `absolute ${element.type === "image" && imageDragMode === "image" && hasImageCrop(displayElement.imageCrop) ? "cursor-grab" : "cursor-move"} transition-shadow ${isSelected ? "ring-2 ring-green-500" : ""} ${draggedElement === element.id ? "shadow-lg opacity-80" : ""}`,
                              style: {
                                left: displayStyle.position.x,
                                top: displayStyle.position.y,
                                width: displayStyle.width,
                                height: displayStyle.height,
                                ...band ? {
                                  backgroundColor: band.color,
                                  boxSizing: "border-box",
                                  borderTop: band.topLine ? `${band.topLine.width}px solid ${band.topLine.color}` : void 0,
                                  borderBottom: band.bottomLine ? `${band.bottomLine.width}px solid ${band.bottomLine.color}` : void 0
                                } : {},
                                zIndex: band ? 0 : editingTextElement === element.id ? 30 : isSelected ? 20 : isTextualElement ? 10 : 2,
                                userSelect: "none",
                                transform: displayStyle.rotation ? `rotate(${displayStyle.rotation}deg)` : void 0,
                                transformOrigin: "center center",
                                overflow: isTextualElement || element.type === "button" ? "visible" : void 0,
                                pointerEvents: "auto"
                              },
                              onMouseDown: (e) => {
                                if (editingTextElement && editingTextElement !== element.id) finishEditingText();
                                if (band && (displayElement.sectionBackground?.stickAboveId || displayElement.sectionBackground?.stickBelowId)) {
                                  e.stopPropagation();
                                  selectBackgroundSection(element.id);
                                  return;
                                }
                                if (editingTextElement === element.id) {
                                  e.stopPropagation();
                                  return;
                                }
                                if (e.button === 2) {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  selectElementOrGroup(element.id);
                                  setContextMenu({
                                    open: true,
                                    x: e.clientX,
                                    y: e.clientY
                                  });
                                  return;
                                }
                                if (e.button !== 0) {
                                  selectElementOrGroup(element.id);
                                  return;
                                }
                                const target = e.target;
                                if (target.getAttribute("data-handle") === "true") {
                                  return;
                                }
                                if (element.type === "image" && imageDragMode === "image" && hasImageCrop(displayElement.imageCrop) && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
                                  createImageCropPanHandler(element.id, activeEditorView)(e);
                                  return;
                                }
                                if (activeEditorView === "mobile") {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (e.shiftKey || e.metaKey || e.ctrlKey) {
                                    toggleElementOrGroup(element.id);
                                    return;
                                  }
                                  const mobileElementAlreadySelected = selectedIds.includes(element.id);
                                  const mobileDragSelectionIds = mobileElementAlreadySelected && selectedIds.length > 1 ? [...selectedIds] : getElementSelectionIds(element.id);
                                  if (mobileElementAlreadySelected && selectedIds.length > 1) {
                                    setSelectedElement(element.id);
                                  } else {
                                    selectElementOrGroup(element.id);
                                  }
                                  const startStyle = displayStyle;
                                  const mobileDragElements = editorElements.filter((el) => mobileDragSelectionIds.includes(el.id));
                                  const mobileStartStyles = mobileDragElements.reduce((acc, el) => {
                                    acc[el.id] = getElementForView(el, "mobile").style;
                                    return acc;
                                  }, {});
                                  const mobileStartBounds = {
                                    minX: Math.min(...mobileDragElements.map((el) => mobileStartStyles[el.id].position.x)),
                                    maxRight: Math.max(...mobileDragElements.map((el) => mobileStartStyles[el.id].position.x + mobileStartStyles[el.id].width)),
                                    minY: Math.min(...mobileDragElements.map((el) => mobileStartStyles[el.id].position.y)),
                                    maxBottom: Math.max(...mobileDragElements.map((el) => mobileStartStyles[el.id].position.y + mobileStartStyles[el.id].height))
                                  };
                                  const startPointer2 = clientToCanvasPoint(e.clientX, e.clientY);
                                  const startOffsetX2 = startPointer2.x - startStyle.position.x;
                                  const startOffsetY2 = startPointer2.y - startStyle.position.y;
                                  const startClientX2 = e.clientX;
                                  const startClientY2 = e.clientY;
                                  let animationFrameId2 = 0;
                                  let historyPushed = false;
                                  let finishMobileMove;
                                  const handleMobileMouseMove = (moveEvent) => {
                                    moveEvent.preventDefault();
                                    const deltaX = Math.abs(moveEvent.clientX - startClientX2);
                                    const deltaY = Math.abs(moveEvent.clientY - startClientY2);
                                    if (!dragStateRef.current.dragStarted && (deltaX > 3 || deltaY > 3)) {
                                      dragStateRef.current.dragStarted = true;
                                      dragStateRef.current.isDragging = true;
                                      setIsDragging(true);
                                      setDraggedElement(element.id);
                                    }
                                    if (!dragStateRef.current.dragStarted) return;
                                    if (animationFrameId2) cancelAnimationFrame(animationFrameId2);
                                    finishMobileMove = () => {
                                      if (!editorMountedRef.current || activeEditorViewRef.current !== "mobile") return;
                                      if (!historyPushed) {
                                        pushHistory("move", `Moved mobile ${element.type}`);
                                        historyPushed = true;
                                      }
                                      const pointer = clientToCanvasPoint(moveEvent.clientX, moveEvent.clientY);
                                      const maxX = Math.max(0, MOBILE_EMAIL_SAFE_WIDTH - startStyle.width);
                                      const maxY = Math.max(0, mobileCanvasHeight - startStyle.height);
                                      const nextX = Math.max(0, Math.min(maxX, Math.round(pointer.x - startOffsetX2)));
                                      const nextY = Math.max(0, Math.min(maxY, Math.round(pointer.y - startOffsetY2)));
                                      const wantedDx = nextX - startStyle.position.x;
                                      const wantedDy = nextY - startStyle.position.y;
                                      const snapped = snapMobileRect({ x: mobileStartBounds.minX + wantedDx, y: mobileStartBounds.minY + wantedDy, width: mobileStartBounds.maxRight - mobileStartBounds.minX, height: mobileStartBounds.maxBottom - mobileStartBounds.minY }, getMobileGuideTargets(mobileDragSelectionIds), { width: MOBILE_EMAIL_SAFE_WIDTH, height: mobileCanvasHeight }, { grid: snapToGrid ? gridSize : void 0, bypass: moveEvent.metaKey || moveEvent.ctrlKey });
                                      setShowAlignmentGuides(snapped.guides);
                                      const dx = snapped.rect.x - mobileStartBounds.minX;
                                      const dy = snapped.rect.y - mobileStartBounds.minY;
                                      setEditorElements(
                                        (prevElements) => prevElements.map((candidate) => {
                                          if (!mobileDragSelectionIds.includes(candidate.id)) return candidate;
                                          const candidateStart = mobileStartStyles[candidate.id];
                                          if (!candidateStart) return candidate;
                                          return {
                                            ...candidate,
                                            mobile: {
                                              ...candidate.mobile || {},
                                              style: {
                                                ...candidate.mobile?.style || {},
                                                width: candidateStart.width,
                                                height: candidateStart.height,
                                                position: {
                                                  ...candidate.mobile?.style?.position || {},
                                                  x: candidateStart.position.x + dx,
                                                  y: candidateStart.position.y + dy
                                                }
                                              }
                                            }
                                          };
                                        })
                                      );
                                    };
                                    animationFrameId2 = requestAnimationFrame(() => {
                                      finishMobileMove?.();
                                      finishMobileMove = void 0;
                                    });
                                  };
                                  const handleMobileMouseUp = () => {
                                    if (animationFrameId2) cancelAnimationFrame(animationFrameId2);
                                    finishMobileMove?.();
                                    finishMobileMove = void 0;
                                    setShowAlignmentGuides([]);
                                    lastElementInteractionRef.current = Date.now();
                                    setIsDragging(false);
                                    setDraggedElement(null);
                                    document.removeEventListener("mousemove", handleMobileMouseMove);
                                    document.removeEventListener("mouseup", handleMobileMouseUp);
                                    dragTimeoutRef.current = setTimeout(() => {
                                      dragStateRef.current = {
                                        isDragging: false,
                                        dragStarted: false,
                                        elementId: null
                                      };
                                    }, 50);
                                  };
                                  document.addEventListener("mousemove", handleMobileMouseMove);
                                  document.addEventListener("mouseup", handleMobileMouseUp);
                                  return;
                                }
                                if (target.getAttribute("data-handle") === "true") {
                                  return;
                                }
                                if (e.shiftKey || e.metaKey || e.ctrlKey) {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  toggleElementOrGroup(element.id);
                                  return;
                                }
                                const elementSelectionIds = getElementSelectionIds(element.id);
                                const elementAlreadySelected = elementSelectionIds.some((id) => selectedIds.includes(id));
                                if (!elementAlreadySelected) {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  lastElementInteractionRef.current = Date.now();
                                  const start = clientToCanvasPoint(e.clientX, e.clientY);
                                  const startClientX2 = e.clientX;
                                  const startClientY2 = e.clientY;
                                  let marqueeStarted = false;
                                  const handlePendingMouseMove = (moveEvent) => {
                                    const deltaX = Math.abs(moveEvent.clientX - startClientX2);
                                    const deltaY = Math.abs(moveEvent.clientY - startClientY2);
                                    if (deltaX <= 4 && deltaY <= 4) return;
                                    marqueeStarted = true;
                                    document.removeEventListener("mousemove", handlePendingMouseMove);
                                    document.removeEventListener("mouseup", handlePendingMouseUp);
                                    beginSelectionBox(start, false, moveEvent);
                                  };
                                  const handlePendingMouseUp = () => {
                                    document.removeEventListener("mousemove", handlePendingMouseMove);
                                    document.removeEventListener("mouseup", handlePendingMouseUp);
                                    if (!marqueeStarted) {
                                      selectElementOrGroup(element.id);
                                    }
                                  };
                                  document.addEventListener("mousemove", handlePendingMouseMove);
                                  document.addEventListener("mouseup", handlePendingMouseUp);
                                  return;
                                }
                                if (isResizingElement) {
                                  void 0;
                                  if (isResizingElement.elementId !== element.id) {
                                    void 0;
                                    setIsResizingElement(null);
                                  } else {
                                    return;
                                  }
                                }
                                e.preventDefault();
                                e.stopPropagation();
                                lastElementInteractionRef.current = Date.now();
                                const dragSelectionIds = elementAlreadySelected && selectedIds.length > 1 ? [...selectedIds] : getElementSelectionIds(element.id);
                                if (elementAlreadySelected && selectedIds.length > 1) {
                                  setSelectedElement(element.id);
                                } else {
                                  selectElementOrGroup(element.id);
                                }
                                if (dragTimeoutRef.current) clearTimeout(dragTimeoutRef.current);
                                const base = editorElements.find((el) => el.id === element.id) || element;
                                const dragSelectionElements = editorElements.filter((el) => dragSelectionIds.includes(el.id));
                                const shouldMoveSelection = dragSelectionElements.length > 1;
                                const selectionStartPositions = dragSelectionElements.reduce((acc, el) => {
                                  acc[el.id] = {
                                    x: el.style.position.x,
                                    y: el.style.position.y
                                  };
                                  return acc;
                                }, {});
                                const selectionStartBounds = shouldMoveSelection ? {
                                  minX: Math.min(...dragSelectionElements.map((el) => el.style.position.x)),
                                  maxRight: Math.max(...dragSelectionElements.map((el) => el.style.position.x + el.style.width)),
                                  minY: Math.min(...dragSelectionElements.map((el) => el.style.position.y)),
                                  maxBottom: Math.max(...dragSelectionElements.map((el) => el.style.position.y + el.style.height))
                                } : null;
                                const startPointer = clientToCanvasPoint(e.clientX, e.clientY);
                                const startOffsetX = startPointer.x - base.style.position.x;
                                const startOffsetY = startPointer.y - base.style.position.y;
                                const startClientX = e.clientX;
                                const startClientY = e.clientY;
                                let animationFrameId;
                                const handleMouseMove = (moveEvent) => {
                                  moveEvent.preventDefault();
                                  disableSnapRef.current = moveEvent.metaKey || moveEvent.ctrlKey;
                                  if (!interactionRef.current.active) {
                                    interactionRef.current = {
                                      active: true,
                                      pushed: false
                                    };
                                  }
                                  const deltaX = Math.abs(moveEvent.clientX - startClientX);
                                  const deltaY = Math.abs(moveEvent.clientY - startClientY);
                                  if (!dragStateRef.current.dragStarted && (deltaX > 3 || deltaY > 3)) {
                                    dragStateRef.current.dragStarted = true;
                                    dragStateRef.current.isDragging = true;
                                    setIsDragging(true);
                                    setDraggedElement(element.id);
                                  }
                                  if (dragStateRef.current.dragStarted) {
                                    if (animationFrameId) cancelAnimationFrame(animationFrameId);
                                    animationFrameId = requestAnimationFrame(() => {
                                      const pointer = clientToCanvasPoint(moveEvent.clientX, moveEvent.clientY);
                                      const rawX = pointer.x - startOffsetX;
                                      const rawY = pointer.y - startOffsetY;
                                      const current = editorElements.find((el) => el.id === element.id) || element;
                                      const constrainedX = Math.max(0, Math.min(rawX, canvasSize.width - current.style.width));
                                      const constrainedY = Math.max(0, Math.min(rawY, canvasSize.height - current.style.height));
                                      const { x: newX, y: newY, guides, measurements, neighborRects } = snapPosition(current, constrainedX, constrainedY);
                                      setShowAlignmentGuides(guides);
                                      setMeasureOverlays(measurements);
                                      setNeighborHighlights(neighborRects);
                                      if (shouldMoveSelection && selectionStartBounds) {
                                        const wantedDx = newX - base.style.position.x;
                                        const wantedDy = newY - base.style.position.y;
                                        const dx = Math.max(-selectionStartBounds.minX, Math.min(canvasSize.width - selectionStartBounds.maxRight, wantedDx));
                                        const dy = Math.max(-selectionStartBounds.minY, Math.min(canvasSize.height - selectionStartBounds.maxBottom, wantedDy));
                                        if (!interactionRef.current.pushed) {
                                          pushHistory("move", `Moved ${dragSelectionElements.length} selected element(s)`);
                                          interactionRef.current.pushed = true;
                                        }
                                        setEditorElements(
                                          (prev) => prev.map((el) => {
                                            const start = selectionStartPositions[el.id];
                                            if (!start) return el;
                                            return {
                                              ...el,
                                              style: {
                                                ...el.style,
                                                position: {
                                                  x: start.x + dx,
                                                  y: start.y + dy
                                                }
                                              }
                                            };
                                          })
                                        );
                                      } else {
                                        currentActionRef.current = {
                                          type: "move",
                                          description: `Moved ${current.type} to (${newX}, ${newY})`
                                        };
                                        updateElement(element.id, {
                                          style: {
                                            ...current.style,
                                            position: { x: newX, y: newY }
                                          }
                                        });
                                      }
                                    });
                                  }
                                };
                                const handleMouseUp = () => {
                                  if (animationFrameId) cancelAnimationFrame(animationFrameId);
                                  lastElementInteractionRef.current = Date.now();
                                  setIsDragging(false);
                                  setDraggedElement(null);
                                  setShowAlignmentGuides([]);
                                  setMeasureOverlays([]);
                                  setNeighborHighlights([]);
                                  disableSnapRef.current = false;
                                  document.removeEventListener("mousemove", handleMouseMove);
                                  document.removeEventListener("mouseup", handleMouseUp);
                                  interactionRef.current = {
                                    active: false,
                                    pushed: false
                                  };
                                  currentActionRef.current = null;
                                  dragTimeoutRef.current = setTimeout(() => {
                                    dragStateRef.current = {
                                      isDragging: false,
                                      dragStarted: false,
                                      elementId: null
                                    };
                                  }, 50);
                                };
                                document.addEventListener("mousemove", handleMouseMove);
                                document.addEventListener("mouseup", handleMouseUp);
                              },
                              onClick: (e) => {
                                e.stopPropagation();
                                if (editingTextElement) return;
                                if (e.shiftKey || e.metaKey || e.ctrlKey) return;
                                lastElementInteractionRef.current = Date.now();
                                if (!dragStateRef.current.isDragging && !dragStateRef.current.dragStarted) {
                                  selectElementOrGroup(element.id);
                                }
                              },
                              onContextMenu: (e) => {
                                if (editingTextElement) {
                                  e.preventDefault();
                                  return;
                                }
                                e.preventDefault();
                                if (!selectedIds.includes(element.id)) {
                                  selectElementOrGroup(element.id);
                                }
                                setContextMenu({
                                  open: true,
                                  x: e.clientX,
                                  y: e.clientY
                                });
                              },
                              children: [
                                element.benefitsList && /* @__PURE__ */ jsx6("div", { "data-benefits-list": "true", style: { width: "100%", pointerEvents: "none" }, dangerouslySetInnerHTML: { __html: buildBenefitsListHtml2(displayElement.benefitsList, displayStyle) } }),
                                element.type === "text" && !element.benefitsList && /* @__PURE__ */ jsx6(
                                  "div",
                                  {
                                    className: "w-full h-full editor-richtext",
                                    "data-element-text": element.id,
                                    contentEditable: editingTextElement === element.id,
                                    tabIndex: 0,
                                    suppressContentEditableWarning: true,
                                    style: {
                                      fontSize: displayStyle.fontSize,
                                      fontWeight: displayStyle.fontWeight,
                                      fontFamily: displayStyle.fontFamily,
                                      fontStyle: displayStyle.fontStyle,
                                      textDecoration: displayStyle.textDecoration,
                                      color: displayStyle.color,
                                      backgroundColor: displayStyle.backgroundColor,
                                      padding: getEmailTextBoxPadding(displayStyle).css,
                                      borderRadius: displayStyle.borderRadius,
                                      lineHeight: displayStyle.lineHeight || 1.4,
                                      textAlign: displayStyle.textAlign,
                                      cursor: editingTextElement === element.id ? "text" : "move",
                                      userSelect: editingTextElement === element.id ? "text" : "none",
                                      display: "block",
                                      boxSizing: "border-box",
                                      overflowWrap: "anywhere",
                                      overflow: "hidden",
                                      outline: "none"
                                    },
                                    onClick: (e) => {
                                      e.stopPropagation();
                                      setSelectedElement(element.id);
                                      setSelectedIds([element.id]);
                                    },
                                    onDoubleClick: (e) => {
                                      e.stopPropagation();
                                      startEditingText(element.id);
                                    },
                                    onKeyDown: (e) => {
                                      if (editingTextElement === element.id && e.key === "Escape") {
                                        e.preventDefault();
                                        cancelEditingText();
                                      }
                                    },
                                    onPaste: (e) => handleRichTextPaste(e, element.id),
                                    onCopy: (e) => handleRichTextCopy(e, element.id),
                                    onContextMenu: (e) => {
                                      if (editingTextElement === element.id) {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setTextContextMenu({
                                          open: true,
                                          x: e.clientX,
                                          y: e.clientY
                                        });
                                      }
                                    },
                                    onMouseDown: (e) => {
                                      const target = e.currentTarget;
                                      const isEditing2 = editingTextElement === element.id;
                                      if (isEditing2) {
                                        e.stopPropagation();
                                      }
                                      setSelectedElement(element.id);
                                      setSelectedIds([element.id]);
                                      lastClickCoordinatesRef.current = {
                                        x: e.clientX,
                                        y: e.clientY,
                                        elementId: element.id,
                                        timestamp: Date.now()
                                      };
                                      const currentHtml = target.innerHTML;
                                      target.__lastKnownHtml = currentHtml;
                                      logTextDebug(element.id, "mousedown", {
                                        innerHTML: currentHtml,
                                        contentHtml: element.contentHtml,
                                        focused: focusedContentEditableRef.current,
                                        lock: contentLocksRef.current[element.id],
                                        isEditing: isEditing2
                                      });
                                    },
                                    onMouseUp: (e) => {
                                      const target = e.currentTarget;
                                      saveSelectionIfWithin(target);
                                    },
                                    onFocus: (e) => {
                                      focusedContentEditableRef.current = element.id;
                                      const pendingExit = richTextBlurExitTimeoutsRef.current[element.id];
                                      if (pendingExit) {
                                        clearTimeout(pendingExit);
                                        delete richTextBlurExitTimeoutsRef.current[element.id];
                                      }
                                      const target = e.currentTarget;
                                      ensurePlaceholderCleared(element, target, "focus");
                                      if (target.innerHTML.trim().length === 0 && displayElement.contentHtml) {
                                        target.innerHTML = displayElement.contentHtml;
                                      }
                                      initiallyRenderedRef.current.add(element.id);
                                    },
                                    onBlur: (e) => {
                                      const target = e.currentTarget;
                                      const html = target.innerHTML;
                                      const plain = target.innerText;
                                      const el = editorElements.find((el2) => el2.id === element.id);
                                      const viewElement = el && activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
                                      const finalizeBlur = () => {
                                        scheduleRichTextEditingExit(element.id);
                                      };
                                      if (!el || !viewElement) {
                                        finalizeBlur();
                                        return;
                                      }
                                      const paragraphSpacing = getElementParagraphSpacing(viewElement);
                                      const rawSanitized = sanitizeMinimalHtml(html, paragraphSpacing);
                                      const sanitizedHtml = rawSanitized && rawSanitized.trim().length > 0 ? rawSanitized : toSimpleHtml(plain);
                                      const cleanedHtml = stripEditorTrailingBreaks(sanitizedHtml);
                                      const plainSource = cleanedHtml ? htmlToPlainWithParagraphBreaks(cleanedHtml) : plain;
                                      const plainForSave = normalizePlainForHeight(plainSource);
                                      const normalizePlain = (s) => (s || "").replace(/\u00a0/g, " ").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
                                      const newPlainNorm = normalizePlain(plainForSave);
                                      const prevPlainNorm = normalizePlain(viewElement.content || "");
                                      const newHtmlNorm = (cleanedHtml || "").trim();
                                      const prevHtmlNorm = (viewElement.contentHtml || "").trim();
                                      const lastKnownHtml = target.__lastKnownHtml;
                                      logTextDebug(element.id, "blur-precheck", {
                                        html,
                                        sanitizedHtml: cleanedHtml,
                                        plain: plainForSave,
                                        newHtmlNorm,
                                        prevHtmlNorm,
                                        lastKnownHtml,
                                        focused: focusedContentEditableRef.current,
                                        lock: contentLocksRef.current[element.id],
                                        contentHtml: viewElement.contentHtml,
                                        innerHTML: target.innerHTML
                                      });
                                      if (newHtmlNorm === prevHtmlNorm && newPlainNorm === prevPlainNorm) {
                                        finalizeBlur();
                                        return;
                                      }
                                      const userCleared = clearedByUserRef.current.has(element.id);
                                      const newIsEmpty = newHtmlNorm.length === 0 && newPlainNorm.trim().length === 0;
                                      const prevHasText = prevHtmlNorm.length > 0 || prevPlainNorm.trim().length > 0;
                                      const lastKnownHasText = !!lastKnownHtml && lastKnownHtml.trim().length > 0;
                                      if (newIsEmpty && prevHasText && lastKnownHasText && !userCleared) {
                                        target.innerHTML = viewElement.contentHtml || lastKnownHtml;
                                        finalizeBlur();
                                        return;
                                      }
                                      if (plainForSave.trim().length === 0 && prevPlainNorm.trim().length > 0 && !userCleared) {
                                        finalizeBlur();
                                        return;
                                      }
                                      const htmlToSave = cleanedHtml && cleanedHtml.trim().length > 0 ? cleanedHtml : toSimpleHtml(plainForSave);
                                      if (htmlToSave.trim().length === 0 && plainForSave.trim().length === 0 && !userCleared) {
                                        finalizeBlur();
                                        return;
                                      }
                                      const useHtmlMeasure = shouldMeasureHtml(htmlToSave);
                                      const newHeight = useHtmlMeasure ? measureHtmlHeight(htmlToSave, viewElement.style, el.type) : measureAutoHeight(plainForSave, viewElement.style, el.type);
                                      setContentLock(element.id, htmlToSave, "onBlur");
                                      logTextDebug(element.id, "blur-save", {
                                        htmlToSave,
                                        plain: plainForSave,
                                        lock: contentLocksRef.current[element.id]
                                      });
                                      suppressHistoryRef.current = false;
                                      currentActionRef.current = {
                                        type: "update",
                                        description: "Edited text"
                                      };
                                      updateElementInActiveView(element.id, {
                                        content: plainForSave,
                                        contentHtml: htmlToSave,
                                        style: {
                                          ...viewElement.style,
                                          height: newHeight
                                        }
                                      });
                                      currentActionRef.current = null;
                                      if (userCleared) {
                                        clearedByUserRef.current.delete(element.id);
                                      }
                                      target.innerHTML = htmlToSave;
                                      target.__lastKnownHtml = htmlToSave;
                                      finalizeBlur();
                                    },
                                    onInput: (e) => handleTextInput(element, e),
                                    ref: (el) => {
                                      if (!el) return;
                                      const container = el;
                                      attachRichTextMutationObserver(element.id, container);
                                      const desiredHtml = displayElement.contentHtml && displayElement.contentHtml.trim().length > 0 ? displayElement.contentHtml : `<div style="white-space:pre-wrap;">${escapeHtml(displayElement.content ?? PLACEHOLDER_TEXT)}</div>`;
                                      const isFocusedOrEditing = focusedContentEditableRef.current === element.id || editingTextElement === element.id;
                                      const lastKnownHtml = container.__lastKnownHtml;
                                      const containerHasContent = container.innerText && container.innerText.trim().length > 0;
                                      const stateHasContent = displayElement.contentHtml && displayElement.contentHtml.trim().length > 0;
                                      releaseContentLock(element.id, displayElement.contentHtml, "ref");
                                      const lock = contentLocksRef.current[element.id];
                                      if (isFocusedOrEditing) {
                                        logTextDebug(element.id, "ref-skip-focus", {
                                          focused: focusedContentEditableRef.current,
                                          lock
                                        });
                                        return;
                                      }
                                      if (lock) {
                                        logTextDebug(element.id, "ref-skip-lock", {
                                          lock,
                                          containerHtml: container.innerHTML,
                                          desiredHtml,
                                          stateHtml: displayElement.contentHtml
                                        });
                                        return;
                                      }
                                      if (containerHasContent && lastKnownHtml && container.innerHTML === lastKnownHtml) {
                                        logTextDebug(element.id, "ref-skip-lastKnown", {
                                          lastKnownHtml,
                                          containerHtml: container.innerHTML,
                                          stateHtml: displayElement.contentHtml
                                        });
                                        return;
                                      }
                                      if (container.innerHTML !== desiredHtml) {
                                        if ((!containerHasContent || container.innerText === "Double-click to edit text") && desiredHtml.trim().length > 0) {
                                          container.innerHTML = desiredHtml;
                                          container.__lastKnownHtml = desiredHtml;
                                        }
                                        if (containerHasContent && !stateHasContent) {
                                          return;
                                        }
                                        logTextDebug(element.id, "ref-overwrite", {
                                          containerHtml: container.innerHTML,
                                          desiredHtml,
                                          stateHtml: element.contentHtml
                                        });
                                      }
                                    },
                                    children: /* @__PURE__ */ jsx6("div", { suppressHydrationWarning: true })
                                  }
                                ),
                                element.type === "heading" && /* @__PURE__ */ jsx6(
                                  "div",
                                  {
                                    className: "w-full h-full editor-richtext",
                                    "data-element-text": element.id,
                                    contentEditable: editingTextElement === element.id,
                                    suppressContentEditableWarning: true,
                                    style: {
                                      fontSize: displayStyle.fontSize,
                                      fontWeight: emailHeadingWeight(displayStyle),
                                      fontFamily: activeEditorView === "mobile" ? mobileHeadingFontFamily(displayStyle.fontFamily) : displayStyle.fontFamily,
                                      fontStyle: displayStyle.fontStyle,
                                      textDecoration: displayStyle.textDecoration,
                                      color: displayStyle.color,
                                      backgroundColor: displayStyle.backgroundColor,
                                      padding: getEmailTextBoxPadding(displayStyle).css,
                                      borderRadius: displayStyle.borderRadius,
                                      lineHeight: displayStyle.lineHeight || 1.2,
                                      textAlign: displayStyle.textAlign,
                                      cursor: editingTextElement === element.id ? "text" : "move",
                                      userSelect: editingTextElement === element.id ? "text" : "none",
                                      display: "block",
                                      boxSizing: "border-box",
                                      overflowWrap: "anywhere",
                                      overflow: "hidden",
                                      outline: "none"
                                    },
                                    onClick: (e) => {
                                      e.stopPropagation();
                                      setSelectedElement(element.id);
                                      setSelectedIds([element.id]);
                                    },
                                    onDoubleClick: (e) => {
                                      e.stopPropagation();
                                      startEditingText(element.id);
                                    },
                                    onKeyDown: (e) => {
                                      if (editingTextElement === element.id && e.key === "Escape") {
                                        e.preventDefault();
                                        cancelEditingText();
                                      }
                                    },
                                    onPaste: (e) => handleRichTextPaste(e, element.id),
                                    onCopy: (e) => handleRichTextCopy(e, element.id),
                                    onContextMenu: (e) => {
                                      if (editingTextElement === element.id) {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setTextContextMenu({
                                          open: true,
                                          x: e.clientX,
                                          y: e.clientY
                                        });
                                      }
                                    },
                                    onMouseDown: (e) => {
                                      const target = e.currentTarget;
                                      const isEditing2 = editingTextElement === element.id;
                                      if (isEditing2) {
                                        e.stopPropagation();
                                      }
                                      setSelectedElement(element.id);
                                      setSelectedIds([element.id]);
                                      lastClickCoordinatesRef.current = {
                                        x: e.clientX,
                                        y: e.clientY,
                                        elementId: element.id,
                                        timestamp: Date.now()
                                      };
                                      const currentHtml = target.innerHTML;
                                      target.__lastKnownHtml = currentHtml;
                                      logTextDebug(element.id, "mousedown", {
                                        innerHTML: currentHtml,
                                        contentHtml: element.contentHtml,
                                        focused: focusedContentEditableRef.current,
                                        lock: contentLocksRef.current[element.id]
                                      });
                                    },
                                    onMouseUp: (e) => {
                                      const target = e.currentTarget;
                                      saveSelectionIfWithin(target);
                                    },
                                    onFocus: (e) => {
                                      focusedContentEditableRef.current = element.id;
                                      const pendingExit = richTextBlurExitTimeoutsRef.current[element.id];
                                      if (pendingExit) {
                                        clearTimeout(pendingExit);
                                        delete richTextBlurExitTimeoutsRef.current[element.id];
                                      }
                                      const target = e.currentTarget;
                                      ensurePlaceholderCleared(element, target, "focus");
                                      if (target.innerHTML.trim().length === 0 && displayElement.contentHtml) {
                                        target.innerHTML = displayElement.contentHtml;
                                      }
                                      initiallyRenderedRef.current.add(element.id);
                                    },
                                    onBlur: (e) => {
                                      const target = e.currentTarget;
                                      const html = target.innerHTML;
                                      const plain = target.innerText;
                                      const el = editorElements.find((el2) => el2.id === element.id);
                                      const viewElement = el && activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
                                      const finalizeBlur = () => {
                                        scheduleRichTextEditingExit(element.id);
                                      };
                                      if (!el || !viewElement) {
                                        finalizeBlur();
                                        return;
                                      }
                                      const paragraphSpacing = getElementParagraphSpacing(viewElement);
                                      const sanitizedHtml = sanitizeMinimalHtml(html, paragraphSpacing);
                                      const cleanedHtml = stripEditorTrailingBreaks(sanitizedHtml);
                                      const plainSource = cleanedHtml ? htmlToPlainWithParagraphBreaks(cleanedHtml) : plain;
                                      const plainForSave = normalizePlainForHeight(plainSource);
                                      const normalizePlain = (s) => (s || "").replace(/\u00a0/g, " ").replace(/\r\n/g, "\n");
                                      const newPlainNorm = normalizePlain(plainForSave);
                                      const prevPlainNorm = normalizePlain(viewElement.content || "");
                                      const newHtmlNorm = (cleanedHtml || "").trim();
                                      const prevHtmlNorm = (viewElement.contentHtml || "").trim();
                                      const lastKnownHtml = target.__lastKnownHtml;
                                      logTextDebug(element.id, "blur-precheck", {
                                        html,
                                        sanitizedHtml: cleanedHtml,
                                        plain: plainForSave,
                                        newHtmlNorm,
                                        prevHtmlNorm,
                                        lastKnownHtml,
                                        focused: focusedContentEditableRef.current,
                                        lock: contentLocksRef.current[element.id],
                                        contentHtml: viewElement.contentHtml,
                                        innerHTML: target.innerHTML
                                      });
                                      if (newHtmlNorm === prevHtmlNorm && newPlainNorm === prevPlainNorm) {
                                        finalizeBlur();
                                        return;
                                      }
                                      const userCleared = clearedByUserRef.current.has(element.id);
                                      const newIsEmpty = newHtmlNorm.length === 0 && newPlainNorm.trim().length === 0;
                                      const prevHasText = prevHtmlNorm.length > 0 || prevPlainNorm.trim().length > 0;
                                      const lastKnownHasText = !!lastKnownHtml && lastKnownHtml.trim().length > 0;
                                      if (newIsEmpty && prevHasText && lastKnownHasText && !userCleared) {
                                        target.innerHTML = viewElement.contentHtml || lastKnownHtml;
                                        finalizeBlur();
                                        return;
                                      }
                                      const effectiveHtml = cleanedHtml && cleanedHtml.trim().length > 0 ? cleanedHtml : toSimpleHtml(plainForSave);
                                      if (effectiveHtml.trim().length === 0 && plainForSave.trim().length === 0 && !userCleared) {
                                        finalizeBlur();
                                        return;
                                      }
                                      const useHtmlMeasure = shouldMeasureHtml(effectiveHtml);
                                      const newHeight = useHtmlMeasure ? measureHtmlHeight(effectiveHtml, viewElement.style, el.type) : measureAutoHeight(plainForSave, viewElement.style, el.type);
                                      setContentLock(element.id, effectiveHtml, "onBlur");
                                      logTextDebug(element.id, "blur-save", {
                                        htmlToSave: effectiveHtml,
                                        plain,
                                        lock: contentLocksRef.current[element.id]
                                      });
                                      suppressHistoryRef.current = false;
                                      currentActionRef.current = {
                                        type: "update",
                                        description: "Edited text"
                                      };
                                      updateElementInActiveView(element.id, {
                                        content: plainForSave,
                                        contentHtml: effectiveHtml,
                                        style: {
                                          ...viewElement.style,
                                          height: newHeight
                                        }
                                      });
                                      currentActionRef.current = null;
                                      if (userCleared) {
                                        clearedByUserRef.current.delete(element.id);
                                      }
                                      finalizeBlur();
                                    },
                                    onInput: (e) => handleTextInput(element, e),
                                    ref: (el) => {
                                      if (!el) return;
                                      const container = el;
                                      attachRichTextMutationObserver(element.id, container);
                                      const desiredHtml = displayElement.contentHtml && displayElement.contentHtml.trim().length > 0 ? displayElement.contentHtml : `<div style="white-space:pre-wrap;">${escapeHtml(displayElement.content ?? PLACEHOLDER_TEXT)}</div>`;
                                      const containerHasContent = container.innerText && container.innerText.trim().length > 0;
                                      const isFocusedOrEditing = focusedContentEditableRef.current === element.id || editingTextElement === element.id;
                                      if (!isFocusedOrEditing && !containerHasContent) {
                                        if (container.innerHTML !== desiredHtml) {
                                          container.innerHTML = desiredHtml;
                                          container.__lastKnownHtml = desiredHtml;
                                        }
                                      }
                                    },
                                    children: /* @__PURE__ */ jsx6("div", { suppressHydrationWarning: true })
                                  }
                                ),
                                element.type === "image" && (() => {
                                  const croppedImageStyle = getCroppedImageDisplayStyle(displayElement.imageCrop, displayStyle.width, displayStyle.height);
                                  const imageIsCropped = hasImageCrop(displayElement.imageCrop);
                                  const cropFrame = getImageCropFrame(displayElement.imageCrop, displayStyle.width, displayStyle.height);
                                  return /* @__PURE__ */ jsx6(
                                    "div",
                                    {
                                      style: {
                                        width: "100%",
                                        height: "100%",
                                        borderRadius: displayStyle.borderRadius,
                                        overflow: "hidden",
                                        position: "relative"
                                      },
                                      children: /* @__PURE__ */ jsx6(
                                        "img",
                                        {
                                          src: displayElement.content,
                                          alt: displayElement.imageAlt || "Template Image",
                                          "data-crop-base-width": cropFrame.baseWidth,
                                          "data-crop-base-height": cropFrame.baseHeight,
                                          "data-crop-offset-x": cropFrame.offsetX,
                                          "data-crop-offset-y": cropFrame.offsetY,
                                          "data-crop-active": imageIsCropped ? "true" : "false",
                                          draggable: false,
                                          onLoad: (event) => {
                                            if (activeEditorView !== "mobile") return;
                                            fitMobileImageHeightFromNaturalSize(element.id, event.currentTarget.naturalWidth || event.currentTarget.width, event.currentTarget.naturalHeight || event.currentTarget.height);
                                          },
                                          style: {
                                            position: "absolute",
                                            width: croppedImageStyle.width,
                                            minWidth: croppedImageStyle.width,
                                            maxWidth: "none",
                                            height: croppedImageStyle.height,
                                            left: croppedImageStyle.left,
                                            top: croppedImageStyle.top,
                                            objectFit: imageIsCropped ? "cover" : "contain",
                                            objectPosition: "center center",
                                            borderRadius: displayStyle.borderRadius,
                                            pointerEvents: "none",
                                            userSelect: "none"
                                          }
                                        }
                                      )
                                    }
                                  );
                                })(),
                                element.type === "button" && /* @__PURE__ */ jsx6(Fragment2, { children: editingTextElement === element.id ? /* @__PURE__ */ jsx6(
                                  "textarea",
                                  {
                                    ref: textEditRef,
                                    value: tempTextContent,
                                    onChange: (e) => {
                                      const nextValue = e.target.value;
                                      if (editingTextElement) {
                                        recordTextEditHistoryOnce();
                                        const el = editorElements.find((el2) => el2.id === editingTextElement);
                                        if (el && (el.type === "text" || el.type === "heading" || el.type === "button")) {
                                          const viewElement = activeEditorView === "mobile" ? getElementForView(el, "mobile") : el;
                                          const newH = measureAutoHeight(nextValue, viewElement.style, el.type);
                                          updateElementInActiveView(editingTextElement, {
                                            content: nextValue,
                                            contentHtml: toSimpleHtml(nextValue, viewElement.contentHtml),
                                            style: {
                                              ...viewElement.style,
                                              height: newH
                                            }
                                          });
                                        }
                                      }
                                      setTempTextContent(nextValue);
                                    },
                                    onKeyDown: handleTextEditKeyDown,
                                    onBlur: finishEditingText,
                                    style: {
                                      backgroundColor: displayStyle.backgroundColor,
                                      color: displayStyle.color,
                                      padding: displayStyle.padding,
                                      borderRadius: displayStyle.borderRadius,
                                      width: "100%",
                                      height: "100%",
                                      fontSize: displayStyle.fontSize || 14,
                                      fontWeight: displayStyle.fontWeight || "medium",
                                      fontFamily: displayStyle.fontFamily,
                                      fontStyle: displayStyle.fontStyle,
                                      textDecoration: displayStyle.textDecoration,
                                      border: "2px solid #267245",
                                      outline: "none",
                                      resize: "none",
                                      overflow: "hidden",
                                      textAlign: "center"
                                    },
                                    onContextMenu: (e) => {
                                      e.stopPropagation();
                                      closeTextContextMenu();
                                    },
                                    onClick: (e) => e.stopPropagation(),
                                    onMouseDown: (e) => e.stopPropagation()
                                  }
                                ) : /* @__PURE__ */ jsx6(
                                  "div",
                                  {
                                    style: {
                                      backgroundColor: displayStyle.backgroundColor,
                                      color: displayStyle.color,
                                      padding: displayStyle.padding,
                                      borderRadius: displayStyle.borderRadius,
                                      width: "100%",
                                      height: "100%",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      textAlign: activeEditorView === "mobile" ? "center" : void 0,
                                      cursor: "text",
                                      fontSize: displayStyle.fontSize || 14,
                                      fontWeight: displayStyle.fontWeight || "medium",
                                      fontFamily: displayStyle.fontFamily,
                                      fontStyle: displayStyle.fontStyle,
                                      textDecoration: displayStyle.textDecoration,
                                      pointerEvents: "none"
                                      // allow measurement overlays to show unobstructed on top of buttons
                                    },
                                    children: displayElement.content
                                  }
                                ) }),
                                (element.type === "graphic" || element.type === "video") && elementExtensions?.[element.type] && elementExtensions[element.type].renderCanvas({
                                  element: { ...displayElement, style: displayStyle },
                                  view: activeEditorView,
                                  selected: isSingleSelected,
                                  update: (patch) => updateExtensionElement(element.id, patch)
                                }),
                                element.type === "graphic" && !elementExtensions?.graphic && /* @__PURE__ */ jsx6("div", { role: "alert", children: "Graphic editing is unavailable in this account. The saved graphic is preserved." }),
                                element.type === "video" && !elementExtensions?.video && /* @__PURE__ */ jsx6(
                                  "div",
                                  {
                                    style: {
                                      width: "100%",
                                      height: "100%",
                                      backgroundColor: "#f3f4f6",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      border: displayElement.videoData?.thumbnailUrl ? "none" : "2px dashed #d1d5db",
                                      borderRadius: displayStyle.borderRadius,
                                      overflow: "hidden"
                                    },
                                    children: displayElement.videoData?.thumbnailUrl || displayElement.videoData?.customThumbnail ? /* @__PURE__ */ jsxs4("div", { className: "relative w-full h-full", children: [
                                      /* @__PURE__ */ jsx6(
                                        "img",
                                        {
                                          src: displayElement.videoData?.customThumbnail || displayElement.videoData?.thumbnailUrl,
                                          alt: displayElement.videoData?.title,
                                          style: {
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                            borderRadius: displayStyle.borderRadius
                                          }
                                        }
                                      ),
                                      !displayElement.videoData?.customThumbnail && /* @__PURE__ */ jsx6("div", { className: "absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 hover:bg-opacity-50 transition-opacity", children: /* @__PURE__ */ jsx6("div", { className: "w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center", children: /* @__PURE__ */ jsx6("svg", { className: "w-6 h-6 text-gray-800 ml-1", fill: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { d: "M8 5v14l11-7z" }) }) }) })
                                    ] }) : /* @__PURE__ */ jsxs4("div", { className: "text-center", children: [
                                      /* @__PURE__ */ jsx6("svg", { className: "w-12 h-12 text-gray-400 mx-auto mb-2", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" }) }),
                                      /* @__PURE__ */ jsx6("p", { className: "text-sm text-gray-500", children: "Add Video URL" }),
                                      /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-400", children: "YouTube, Vimeo, Facebook" })
                                    ] })
                                  }
                                ),
                                element.type === "divider" && (() => {
                                  const d = getDividerAppearance(displayElement.dividerDecoration, displayStyle.width, displayStyle.backgroundColor, displayStyle.height);
                                  return d.id === "none" ? /* @__PURE__ */ jsx6("div", { style: { width: "100%", height: "100%", backgroundColor: displayStyle.backgroundColor, borderRadius: displayStyle.borderRadius } }) : /* @__PURE__ */ jsxs4("div", { "data-divider-decoration": d.id, className: "flex h-full w-full items-center", "aria-hidden": "true", style: { color: d.color, fontFamily: "Arial, sans-serif", fontSize: d.size, lineHeight: 1, pointerEvents: "none" }, children: [
                                    /* @__PURE__ */ jsx6("span", { style: { width: d.size + 8, textAlign: "center", flexShrink: 0 }, children: d.left }),
                                    /* @__PURE__ */ jsx6("span", { style: { height: d.thickness, backgroundColor: d.lineColor, flex: 1, minWidth: 0 } }),
                                    /* @__PURE__ */ jsx6("span", { style: { width: d.size + 8, textAlign: "center", flexShrink: 0 }, children: d.right })
                                  ] });
                                })(),
                                isSingleSelected && !band && activeEditorView === "mobile" && element.type !== "background" && /* @__PURE__ */ jsxs4(Fragment2, { children: [
                                  ["nw", "n", "ne", "e", "se", "s", "sw", "w"].map((handle) => {
                                    const left = handle.includes("w"), right = handle.includes("e"), top2 = handle.includes("n"), bottom2 = handle.includes("s");
                                    return /* @__PURE__ */ jsx6(
                                      "div",
                                      {
                                        role: "button",
                                        "aria-label": `Resize mobile ${handle}`,
                                        title: `Resize ${handle}`,
                                        "data-handle": "true",
                                        "data-mobile-resize-handle": handle,
                                        className: "absolute z-20 border border-white bg-green-500 rounded-sm",
                                        style: { width: handle === "n" || handle === "s" ? 24 : 10, height: handle === "w" || handle === "e" ? 24 : 10, left: left ? -5 : right ? void 0 : "50%", right: right ? -5 : void 0, top: top2 ? -5 : bottom2 ? void 0 : "50%", bottom: bottom2 ? -5 : void 0, transform: !left && !right ? "translateX(-50%)" : !top2 && !bottom2 ? "translateY(-50%)" : void 0, cursor: `${handle}-resize` },
                                        onMouseDown: createMobileMediaResizeHandler(element.id, handle)
                                      },
                                      handle
                                    );
                                  }),
                                  resizeHint?.elementId === element.id && /* @__PURE__ */ jsxs4("div", { className: "absolute pointer-events-none text-xs text-white rounded bg-gray-900 px-2 py-1", style: { bottom: -28, right: 0 }, children: [
                                    resizeHint.width,
                                    "px \xD7 ",
                                    resizeHint.height,
                                    "px"
                                  ] })
                                ] }),
                                isSingleSelected && !band && activeEditorView === "desktop" && /* @__PURE__ */ jsxs4(Fragment2, { children: [
                                  resizeHint?.elementId === element.id && /* @__PURE__ */ jsxs4(
                                    "div",
                                    {
                                      className: "absolute pointer-events-none select-none text-xs font-medium text-white rounded px-2 py-1 shadow",
                                      style: {
                                        bottom: -24,
                                        right: 0,
                                        backgroundColor: "rgba(17, 24, 39, 0.9)"
                                      },
                                      children: [
                                        resizeHint.width,
                                        "px x ",
                                        resizeHint.height,
                                        "px"
                                      ]
                                    }
                                  ),
                                  /* @__PURE__ */ jsxs4(Fragment2, { children: [
                                    /* @__PURE__ */ jsx6("div", { className: "absolute w-6 h-6 z-20 cursor-nw-resize", style: { top: -12, left: -12 }, onMouseDown: createResizeHandler(element.id, "nw"), "data-handle": "true" }),
                                    /* @__PURE__ */ jsx6("div", { className: "absolute w-3 h-3 bg-green-500 border border-white rounded-sm pointer-events-none z-10", style: { top: -6, left: -6 } }),
                                    /* @__PURE__ */ jsx6("div", { className: "absolute w-6 h-6 z-20 cursor-ne-resize", style: { top: -12, right: -12 }, onMouseDown: createResizeHandler(element.id, "ne"), "data-handle": "true" }),
                                    /* @__PURE__ */ jsx6("div", { className: "absolute w-3 h-3 bg-green-500 border border-white rounded-sm pointer-events-none z-10", style: { top: -6, right: -6 } }),
                                    /* @__PURE__ */ jsx6("div", { className: "absolute w-6 h-6 z-20 cursor-sw-resize", style: { bottom: -12, left: -12 }, onMouseDown: createResizeHandler(element.id, "sw"), "data-handle": "true" }),
                                    /* @__PURE__ */ jsx6("div", { className: "absolute w-3 h-3 bg-green-500 border border-white rounded-sm pointer-events-none z-10", style: { bottom: -6, left: -6 } }),
                                    /* @__PURE__ */ jsx6("div", { className: "absolute w-6 h-6 z-20 cursor-se-resize", style: { bottom: -12, right: -12 }, onMouseDown: createResizeHandler(element.id, "se"), "data-handle": "true" }),
                                    /* @__PURE__ */ jsx6("div", { className: "absolute w-3 h-3 bg-green-500 border border-white rounded-sm pointer-events-none z-10", style: { bottom: -6, right: -6 } }),
                                    !(element.type === "video" && element.videoData?.aspectRatioLinked !== false) && /* @__PURE__ */ jsxs4(Fragment2, { children: [
                                      /* @__PURE__ */ jsx6(
                                        "div",
                                        {
                                          className: "absolute w-6 h-6 z-20 cursor-w-resize",
                                          style: {
                                            top: "50%",
                                            left: -12,
                                            transform: "translateY(-50%)"
                                          },
                                          onMouseDown: element.type === "image" ? createImageSideCropHandler(element.id, "desktop", "w") : createResizeHandler(element.id, "w"),
                                          "data-handle": "true"
                                        }
                                      ),
                                      /* @__PURE__ */ jsx6(
                                        "div",
                                        {
                                          className: "absolute w-3 h-3 bg-green-500 border border-white rounded-sm pointer-events-none z-10",
                                          style: {
                                            top: "50%",
                                            left: -6,
                                            transform: "translateY(-50%)"
                                          }
                                        }
                                      ),
                                      /* @__PURE__ */ jsx6(
                                        "div",
                                        {
                                          className: "absolute w-6 h-6 z-20 cursor-e-resize",
                                          style: {
                                            top: "50%",
                                            right: -12,
                                            transform: "translateY(-50%)"
                                          },
                                          onMouseDown: element.type === "image" ? createImageSideCropHandler(element.id, "desktop", "e") : createResizeHandler(element.id, "e"),
                                          "data-handle": "true"
                                        }
                                      ),
                                      /* @__PURE__ */ jsx6(
                                        "div",
                                        {
                                          className: "absolute w-3 h-3 bg-green-500 border border-white rounded-sm pointer-events-none z-10",
                                          style: {
                                            top: "50%",
                                            right: -6,
                                            transform: "translateY(-50%)"
                                          }
                                        }
                                      )
                                    ] })
                                  ] }),
                                  isSingleSelected && /* @__PURE__ */ jsxs4(Fragment2, { children: [
                                    /* @__PURE__ */ jsx6("div", { className: "absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 bg-white border border-gray-300 rounded-full cursor-crosshair flex items-center justify-center", onMouseDown: createRotateHandler(element.id), title: "Rotate (snaps to 0/15/30/45/60/90)", children: /* @__PURE__ */ jsx6("svg", { className: "w-4 h-4 text-gray-500", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "2", d: "M4 4v6h6M20 20v-6h-6M20 9a8 8 0 10-7 11" }) }) }),
                                    angleHint !== null && /* @__PURE__ */ jsxs4(Fragment2, { children: [
                                      /* @__PURE__ */ jsx6(
                                        "div",
                                        {
                                          className: "absolute pointer-events-none",
                                          style: {
                                            left: -8,
                                            top: -8,
                                            width: element.style.width + 16,
                                            height: element.style.height + 16,
                                            borderRadius: "9999px",
                                            border: "1px dashed rgba(38,114,69,0.6)"
                                          }
                                        }
                                      ),
                                      /* @__PURE__ */ jsxs4("div", { className: "absolute -top-12 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded shadow", children: [
                                        angleHint,
                                        "\xB0"
                                      ] })
                                    ] })
                                  ] })
                                ] })
                              ]
                            },
                            `${activeEditorView}-${element.id}`
                          );
                        })
                      ]
                    }
                  ),
                  editorElements.length === 0 && /* @__PURE__ */ jsx6("div", { className: "flex items-center justify-center h-full", children: /* @__PURE__ */ jsxs4("div", { className: "text-center", children: [
                    /* @__PURE__ */ jsx6("svg", { className: "w-16 h-16 text-gray-300 mx-auto mb-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 6v6m0 0v6m0-6h6m-6 0H6" }) }),
                    /* @__PURE__ */ jsx6("p", { className: "text-gray-600", children: "Start by selecting an element on the left." })
                  ] }) })
                ]
              }
            )
          )
        }
      ) }),
      selectedElement && selectedIds.length <= 1 && /* @__PURE__ */ jsxs4("div", { className: `w-1 bg-gray-200 hover:bg-green-400 cursor-col-resize flex-shrink-0 relative transition-colors ${isResizing ? "bg-green-500" : ""}`, "data-admin-editor-resizer": true, onMouseDown: handleResizeStart, onDoubleClick: handleResizeDoubleClick, title: "Drag to resize, double-click to reset", children: [
        /* @__PURE__ */ jsx6("div", { className: "absolute inset-y-0 left-0 w-1 bg-green-500 opacity-0 hover:opacity-100 transition-opacity" }),
        /* @__PURE__ */ jsx6("div", { className: "absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-gray-300 rounded-full shadow-sm opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center", children: /* @__PURE__ */ jsx6("svg", { className: "w-3 h-3 text-gray-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M8 9l4-4 4 4m0 6l-4 4-4-4" }) }) })
      ] }),
      /* @__PURE__ */ jsx6("div", { className: "bg-white border-l flex-shrink-0 overflow-hidden h-full", style: { width: propertiesPanelWidth }, "data-admin-editor-panel": "properties", ref: propertiesPanelRef, children: /* @__PURE__ */ jsxs4("div", { className: "h-full overflow-y-auto overflow-x-hidden", children: [
        /* @__PURE__ */ jsx6("div", { className: "sticky top-0 bg-white border-b p-3 z-10", children: /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsx6("h4", { className: "font-medium text-gray-900", children: selectedIds.length > 1 ? "Selection Properties" : "Element Properties" }),
          /* @__PURE__ */ jsx6("div", { className: "flex items-center gap-2", children: /* @__PURE__ */ jsxs4("span", { className: "text-xs text-gray-500 hidden sm:inline", children: [
            propertiesPanelWidth,
            "px"
          ] }) })
        ] }) }),
        /* @__PURE__ */ jsx6("div", { className: "p-4 pb-12 transition-[max-height,opacity] duration-200 ease-out max-h-[calc(100vh-6rem)] opacity-100 overflow-x-hidden", children: previewMode ? /* @__PURE__ */ jsxs4("div", { children: [
          /* @__PURE__ */ jsx6("h4", { className: "font-medium text-gray-900 mb-3", children: "Preview width" }),
          /* @__PURE__ */ jsx6("div", { className: "grid grid-cols-2 gap-2", children: [.../* @__PURE__ */ new Set([320, 360, 390, 430, 640, 800, 1200, desktopPreviewWidth])].sort((a, b) => a - b).map((width) => /* @__PURE__ */ jsxs4(
            "button",
            {
              type: "button",
              "aria-pressed": frameWidth === width,
              onClick: () => setPreviewWidth(width),
              className: `p-2 border rounded-md text-sm ${frameWidth === width ? "bg-green-50 border-green-300 text-green-700" : "border-gray-300 text-gray-700 hover:bg-gray-50"}`,
              children: [
                width <= 600 ? "Phone" : "Desktop",
                " ",
                width,
                "px"
              ]
            },
            width
          )) }),
          /* @__PURE__ */ jsxs4("p", { className: "mt-4 text-sm text-gray-600", children: [
            "Browser preview at ",
            Math.round(previewScale * 100),
            "% scale. Fonts and spacing can vary in email apps."
          ] })
        ] }) : selectedIds.length > 1 ? (() => {
          const hasGroupedSelection = selectedIds.some((id) => editorElements.some((el) => el.id === id && el.groupId));
          const panelButtonClass = "px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed";
          if (activeEditorView === "mobile") {
            return /* @__PURE__ */ jsxs4("div", { className: "space-y-4", children: [
              /* @__PURE__ */ jsx6("div", { className: "rounded-md border border-green-200 bg-green-50 px-3 py-2", children: /* @__PURE__ */ jsxs4("div", { className: "text-sm font-medium text-green-800", children: [
                selectedIds.length,
                " selected"
              ] }) }),
              renderMobileBadgePairSize(selectedIds),
              /* @__PURE__ */ jsxs4("div", { children: [
                /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Move Selection" }),
                /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
                  /* @__PURE__ */ jsxs4("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => moveSelectionLayer(-1), disabled: !canMoveSelectionLayer(-1, "mobile"), className: panelButtonClass, children: [
                    /* @__PURE__ */ jsx6(ChevronUp, { className: "inline-block w-4 h-4 mr-1", strokeWidth: 2 }),
                    "Move Up"
                  ] }),
                  /* @__PURE__ */ jsxs4("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => moveSelectionLayer(1), disabled: !canMoveSelectionLayer(1, "mobile"), className: panelButtonClass, children: [
                    /* @__PURE__ */ jsx6(ChevronDown, { className: "inline-block w-4 h-4 mr-1", strokeWidth: 2 }),
                    "Move Down"
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsxs4("div", { children: [
                /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Mobile Center Selection" }),
                /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-3 gap-2", children: [
                  /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => centerSelectionOnCanvas("horizontal"), className: panelButtonClass, children: "Horizontal" }),
                  /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => centerSelectionOnCanvas("vertical"), className: panelButtonClass, children: "Vertical" }),
                  /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => centerSelectionOnCanvas("both"), className: panelButtonClass, children: "Both" })
                ] })
              ] })
            ] });
          }
          return /* @__PURE__ */ jsxs4("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxs4("div", { className: "rounded-md border border-green-200 bg-green-50 px-3 py-2", children: [
              /* @__PURE__ */ jsxs4("div", { className: "text-sm font-medium text-green-800", children: [
                selectedIds.length,
                " selected"
              ] }),
              /* @__PURE__ */ jsx6("div", { className: "text-xs text-green-700 mt-1", children: "Center moves the selected objects together and keeps their spacing." })
            ] }),
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Move Selection" }),
              /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
                /* @__PURE__ */ jsxs4("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => moveSelectionLayer(-1), disabled: !canMoveSelectionLayer(-1, "desktop"), className: panelButtonClass, children: [
                  /* @__PURE__ */ jsx6(ChevronUp, { className: "inline-block w-4 h-4 mr-1", strokeWidth: 2 }),
                  "Move Up"
                ] }),
                /* @__PURE__ */ jsxs4("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => moveSelectionLayer(1), disabled: !canMoveSelectionLayer(1, "desktop"), className: panelButtonClass, children: [
                  /* @__PURE__ */ jsx6(ChevronDown, { className: "inline-block w-4 h-4 mr-1", strokeWidth: 2 }),
                  "Move Down"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Center Selection" }),
              /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-3 gap-2", children: [
                /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => centerSelectionOnCanvas("horizontal"), className: panelButtonClass, children: "Horizontal" }),
                /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => centerSelectionOnCanvas("vertical"), className: panelButtonClass, children: "Vertical" }),
                /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => centerSelectionOnCanvas("both"), className: panelButtonClass, children: "Both" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Align Selection" }),
              /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
                /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => alignSelected("left"), className: panelButtonClass, children: "Left" }),
                /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => alignSelected("centerX"), className: panelButtonClass, children: "Center" }),
                /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => alignSelected("middle"), className: panelButtonClass, children: "Middle" }),
                /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => alignSelected("right"), className: panelButtonClass, children: "Right" }),
                /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => alignSelected("top"), className: panelButtonClass, children: "Top" }),
                /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => alignSelected("bottom"), className: panelButtonClass, children: "Bottom" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs4("div", { children: [
              /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Selection Actions" }),
              /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
                /* @__PURE__ */ jsxs4("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => groupSelected(), className: panelButtonClass, children: [
                  /* @__PURE__ */ jsx6(Group, { className: "inline-block w-4 h-4 mr-1", strokeWidth: 2 }),
                  "Group"
                ] }),
                /* @__PURE__ */ jsxs4("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => ungroupSelected(), disabled: !hasGroupedSelection, className: panelButtonClass, children: [
                  /* @__PURE__ */ jsx6(Ungroup, { className: "inline-block w-4 h-4 mr-1", strokeWidth: 2 }),
                  "Ungroup"
                ] }),
                /* @__PURE__ */ jsxs4("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => duplicateSelected(), className: panelButtonClass, children: [
                  /* @__PURE__ */ jsx6(Copy, { className: "inline-block w-4 h-4 mr-1", strokeWidth: 2 }),
                  "Duplicate"
                ] }),
                /* @__PURE__ */ jsxs4("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => deleteSelected(), className: `${panelButtonClass} text-red-600 hover:bg-red-50`, children: [
                  /* @__PURE__ */ jsx6(Trash2, { className: "inline-block w-4 h-4 mr-1", strokeWidth: 2 }),
                  "Delete"
                ] })
              ] })
            ] })
          ] });
        })() : selectedElement ? (() => {
          const element = editorElements.find((el) => el.id === selectedElement);
          if (!element) return null;
          const renderProperties = () => {
            if (element.type === "graphic") return renderGraphicExtensionProperties(element);
            if (element.type === "background") return renderIndependentBackgroundProperties(element);
            if (element.benefitsList) return renderBenefitsListProperties(element);
            if (activeEditorView === "mobile") {
              return renderMobileElementProperties(element);
            }
            return /* @__PURE__ */ jsxs4("div", { className: "space-y-3", children: [
              renderVisibilityControls(element),
              renderSectionBackgroundControls(element),
              renderLayoutSpacingControls(element),
              renderDividerDecorationControls(element),
              renderImageSizeAndCropControls(element),
              renderSymbolControls(element),
              /* @__PURE__ */ jsxs4("div", { children: [
                /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Content" }),
                element.type === "text" || element.type === "heading" ? /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
                  /* @__PURE__ */ jsx6(
                    "textarea",
                    {
                      ref: propertiesTextAreaRef,
                      "aria-label": "Section content",
                      value: element.content,
                      onSelect: (e) => savePropertiesTextSelection(element.id, e.currentTarget),
                      onKeyUp: (e) => savePropertiesTextSelection(element.id, e.currentTarget),
                      onMouseUp: (e) => savePropertiesTextSelection(element.id, e.currentTarget),
                      onChange: (e) => {
                        const next = e.target.value;
                        const nextHtml = toSimpleHtml(next, element.contentHtml);
                        const newH = shouldMeasureHtml(nextHtml) ? measureHtmlHeight(nextHtml, element.style, element.type) : measureAutoHeight(next, element.style, element.type);
                        const nextEl = {
                          ...element,
                          content: next,
                          contentHtml: next.includes(INLINE_LOGO_TOKEN) ? nextHtml : void 0,
                          style: { ...element.style, height: newH }
                        };
                        updateElement(element.id, {
                          content: next,
                          contentHtml: next.includes(INLINE_LOGO_TOKEN) ? nextHtml : void 0,
                          style: { ...element.style, height: newH }
                        });
                        savePropertiesTextSelection(element.id, e.currentTarget);
                        requestAnimationFrame(() => {
                          syncRichTextDomRef.current();
                        });
                      },
                      onPaste: async (e) => {
                        const target = e.currentTarget;
                        const currentValue = target.value;
                        const selStart = typeof target.selectionStart === "number" ? target.selectionStart : currentValue.length;
                        const selEnd = typeof target.selectionEnd === "number" ? target.selectionEnd : selStart;
                        const { plain } = handleSharedPaste(e, getElementParagraphSpacing(element));
                        const nextContent = currentValue.slice(0, selStart) + plain + currentValue.slice(selEnd);
                        const nextHtml = normalizeHtmlForSave(toSimpleHtml(nextContent, element.contentHtml), getElementParagraphSpacing(element));
                        const styleRef = {
                          ...element.style,
                          width: element.style.width
                        };
                        const newH = nextHtml.trim().length > 0 ? measureHtmlHeight(nextHtml, styleRef, element.type) : measureAutoHeight(nextContent, styleRef, element.type);
                        const nextEl = {
                          ...element,
                          content: nextContent,
                          contentHtml: nextHtml,
                          style: { ...element.style, height: newH }
                        };
                        updateElement(element.id, {
                          content: nextContent,
                          contentHtml: nextHtml,
                          style: { ...element.style, height: newH }
                        });
                        requestAnimationFrame(() => {
                          syncRichTextDomRef.current();
                          const cursor = selStart + plain.length;
                          target.setSelectionRange(cursor, cursor);
                          savePropertiesTextSelection(element.id, target);
                        });
                      },
                      className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                      rows: 3
                    }
                  ),
                  renderSelectedTextControls(element, element.style)
                ] }) : element.type === "button" ? /* @__PURE__ */ jsx6(
                  "input",
                  {
                    type: "text",
                    value: element.content,
                    onChange: (e) => updateElement(element.id, {
                      content: e.target.value
                    }),
                    className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                    placeholder: "Button text"
                  }
                ) : element.type === "image" ? /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
                  /* @__PURE__ */ jsx6(
                    "input",
                    {
                      type: "url",
                      value: element.content,
                      onChange: (e) => updateElement(element.id, {
                        content: e.target.value
                      }),
                      className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                      placeholder: "Enter image URL"
                    }
                  ),
                  /* @__PURE__ */ jsx6("button", { onClick: () => handleImageUpload(element.id), className: "w-full px-3 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700", children: "Upload Image" }),
                  /* @__PURE__ */ jsxs4("div", { className: "flex items-center", children: [
                    /* @__PURE__ */ jsx6(
                      "input",
                      {
                        type: "checkbox",
                        checked: !!element.fullWidth,
                        onChange: (e) => {
                          if (e.target.checked) {
                            enableFullWidthForElement(element);
                          } else {
                            disableFullWidthForElement(element);
                          }
                        },
                        className: "w-4 h-4 text-green-600 rounded focus:ring-green-500"
                      }
                    ),
                    /* @__PURE__ */ jsx6("label", { className: "ml-2 text-sm text-gray-700", children: "Full width on desktop" })
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { className: "pt-2 border-t border-gray-200", children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Image drag" }),
                    /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
                      /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => setImageDragMode("box"), className: `px-3 py-1.5 text-xs rounded border ${imageDragMode === "box" ? "border-green-600 bg-green-50 text-green-700" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"}`, children: "Move box" }),
                      /* @__PURE__ */ jsx6("button", { type: "button", onClick: () => setImageDragMode("image"), disabled: !hasImageCrop(element.imageCrop), className: `px-3 py-1.5 text-xs rounded border ${imageDragMode === "image" && hasImageCrop(element.imageCrop) ? "border-green-600 bg-green-50 text-green-700" : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"} ${hasImageCrop(element.imageCrop) ? "" : "opacity-50 cursor-not-allowed"}`, children: "Move image" })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { className: "pt-2 space-y-2", children: [
                    /* @__PURE__ */ jsxs4("div", { children: [
                      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Image Link URL" }),
                      /* @__PURE__ */ jsx6(
                        "input",
                        {
                          type: "url",
                          value: element.link?.url || "",
                          onChange: (e) => updateElement(element.id, {
                            link: {
                              url: e.target.value,
                              openInNewTab: element.link?.openInNewTab ?? true
                            }
                          }),
                          className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                          placeholder: "https://example.com"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between", children: [
                      /* @__PURE__ */ jsxs4("label", { className: "inline-flex items-center", children: [
                        /* @__PURE__ */ jsx6(
                          "input",
                          {
                            type: "checkbox",
                            checked: element.link?.openInNewTab ?? true,
                            onChange: (e) => updateElement(element.id, {
                              link: {
                                url: element.link?.url || "",
                                openInNewTab: e.target.checked
                              }
                            }),
                            className: "w-4 h-4 text-green-600 rounded focus:ring-green-500"
                          }
                        ),
                        /* @__PURE__ */ jsx6("span", { className: "ml-2 text-sm text-gray-700", children: "Open in new tab" })
                      ] }),
                      element.link?.url && /* @__PURE__ */ jsx6(
                        "button",
                        {
                          type: "button",
                          onClick: () => updateElement(element.id, {
                            link: void 0
                          }),
                          className: "px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50",
                          children: "Clear Link"
                        }
                      )
                    ] })
                  ] }),
                  hasImageCrop(element.imageCrop) ? /* @__PURE__ */ jsx6("div", { className: "pt-2 border-t border-gray-200", children: /* @__PURE__ */ jsx6(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        setImageDragMode("box");
                        updateElement(element.id, {
                          imageCrop: void 0
                        });
                      },
                      className: "w-full px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50 text-gray-700",
                      children: "Reset Cropping"
                    }
                  ) }) : null
                ] }) : element.type === "video" ? /* @__PURE__ */ jsxs4("div", { className: "space-y-3", children: [
                  renderVideoExtensionProperties(element),
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Video Platform" }),
                    /* @__PURE__ */ jsxs4(
                      "select",
                      {
                        value: element.videoData?.platform || "custom",
                        onChange: (e) => {
                          const platform = e.target.value;
                          updateVideoElement(element.id, element.content, platform);
                        },
                        className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                        children: [
                          /* @__PURE__ */ jsx6("option", { value: "custom", children: "Custom URL" }),
                          /* @__PURE__ */ jsx6("option", { value: "youtube", children: "YouTube" }),
                          /* @__PURE__ */ jsx6("option", { value: "vimeo", children: "Vimeo" }),
                          /* @__PURE__ */ jsx6("option", { value: "facebook", children: "Facebook" })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Video URL" }),
                    /* @__PURE__ */ jsx6("input", { type: "url", value: element.content, onChange: (e) => updateVideoElement(element.id, e.target.value), className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm", placeholder: element.videoData?.platform === "youtube" ? "https://www.youtube.com/watch?v=..." : element.videoData?.platform === "vimeo" ? "https://vimeo.com/..." : element.videoData?.platform === "facebook" ? "https://www.facebook.com/.../videos/..." : "Enter video URL" })
                  ] }),
                  /* @__PURE__ */ jsxs4("label", { className: "inline-flex items-center", children: [
                    /* @__PURE__ */ jsx6(
                      "input",
                      {
                        type: "checkbox",
                        checked: element.fullWidth === true,
                        onChange: (e) => {
                          if (e.target.checked) {
                            enableFullWidthForElement(element);
                          } else {
                            disableFullWidthForElement(element);
                          }
                        },
                        className: "w-4 h-4 text-green-600 rounded focus:ring-green-500"
                      }
                    ),
                    /* @__PURE__ */ jsx6("span", { className: "ml-2 text-sm text-gray-700", children: "Full width on desktop" })
                  ] }),
                  element.videoData?.platform && element.videoData.platform !== "custom" && /* @__PURE__ */ jsxs4("div", { className: "text-xs text-gray-500 bg-gray-50 p-2 rounded", children: [
                    /* @__PURE__ */ jsxs4("strong", { children: [
                      "Tips for ",
                      element.videoData.platform.charAt(0).toUpperCase() + element.videoData.platform.slice(1),
                      ":"
                    ] }),
                    /* @__PURE__ */ jsx6("br", {}),
                    element.videoData.platform === "youtube" && "Use full YouTube URL (watch?v= or youtu.be/)",
                    element.videoData.platform === "vimeo" && "Use standard Vimeo URL (vimeo.com/video-id)",
                    element.videoData.platform === "facebook" && "Use Facebook video URL from the video page"
                  ] }),
                  element.videoData?.thumbnailUrl && /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Video Preview" }),
                    /* @__PURE__ */ jsxs4("div", { className: "border border-gray-300 rounded-md p-2 bg-gray-50", children: [
                      /* @__PURE__ */ jsx6("img", { src: element.videoData.customThumbnail || element.videoData.thumbnailUrl, alt: "Video thumbnail", className: "w-full h-20 object-cover rounded" }),
                      /* @__PURE__ */ jsxs4("p", { className: "text-xs text-gray-600 mt-1", children: [
                        element.videoData.platform?.toUpperCase(),
                        " Video",
                        element.videoData.customThumbnail && /* @__PURE__ */ jsx6("span", { className: "text-green-600 ml-1", children: "(Custom thumbnail)" })
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Custom Thumbnail (Optional)" }),
                    /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
                      /* @__PURE__ */ jsx6(
                        "input",
                        {
                          type: "url",
                          value: element.videoData?.customThumbnail || "",
                          onChange: (e) => updateElement(element.id, {
                            videoData: {
                              platform: element.videoData?.platform || "custom",
                              url: element.videoData?.url || "",
                              ...element.videoData,
                              customThumbnail: e.target.value
                            }
                          }),
                          className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                          placeholder: "https://example.com/custom-thumbnail.jpg"
                        }
                      ),
                      /* @__PURE__ */ jsxs4("div", { className: "flex space-x-2", children: [
                        /* @__PURE__ */ jsx6("button", { onClick: () => handleImageUpload(element.id, "thumbnail"), className: "flex-1 px-3 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50", children: "Upload Image" }),
                        element.videoData?.customThumbnail && /* @__PURE__ */ jsx6(
                          "button",
                          {
                            onClick: () => updateElement(element.id, {
                              videoData: {
                                platform: element.videoData?.platform || "custom",
                                url: element.videoData?.url || "",
                                ...element.videoData,
                                customThumbnail: void 0
                              }
                            }),
                            className: "px-3 py-2 text-sm text-red-600 border border-red-300 rounded hover:bg-red-50",
                            children: "Remove"
                          }
                        )
                      ] })
                    ] })
                  ] })
                ] }) : null
              ] }),
              activeEditorViewRef.current === "mobile" && (element.type === "image" || element.type === "video") && (() => {
                const mobileElement = getElementForView(element, "mobile");
                const mobileStyle = mobileElement.style;
                return /* @__PURE__ */ jsxs4("div", { className: "space-y-3 rounded-md border border-green-200 bg-green-50 p-3", children: [
                  /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between", children: [
                    /* @__PURE__ */ jsx6("div", { className: "text-sm font-medium text-green-800", children: "Mobile Version" }),
                    hasMobileOverride(element) && /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => clearMobileElement(element.id), className: "px-2 py-1 text-xs border border-green-300 rounded text-green-700 hover:bg-white", children: "Reset" })
                  ] }),
                  element.type === "image" && /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
                    /* @__PURE__ */ jsxs4("div", { children: [
                      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile Image URL" }),
                      /* @__PURE__ */ jsx6(
                        "input",
                        {
                          type: "url",
                          value: mobileElement.content,
                          onChange: (e) => updateMobileElement(element.id, {
                            content: e.target.value
                          }),
                          className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                          placeholder: element.content
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsx6("button", { type: "button", onMouseDown: handlePanelMouseDown, onClick: () => handleImageUpload(element.id, "mobile-image"), className: "w-full px-3 py-2 bg-green-600 text-white rounded-md text-sm hover:bg-green-700", children: "Upload Mobile Image" }),
                    /* @__PURE__ */ jsxs4("label", { className: "inline-flex items-center", children: [
                      /* @__PURE__ */ jsx6(
                        "input",
                        {
                          type: "checkbox",
                          checked: mobileElement.fullWidth === true,
                          onChange: (e) => {
                            const width = e.target.checked ? MOBILE_EMAIL_SAFE_WIDTH : Math.min(mobileStyle.width, MOBILE_EMAIL_SAFE_WIDTH - 32);
                            updateMobileElement(element.id, {
                              fullWidth: e.target.checked,
                              style: {
                                ...element.mobile?.style,
                                width,
                                position: {
                                  ...element.mobile?.style?.position || {},
                                  x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width) / 2))
                                }
                              }
                            });
                          },
                          className: "w-4 h-4 text-green-600 rounded focus:ring-green-500"
                        }
                      ),
                      /* @__PURE__ */ jsx6("span", { className: "ml-2 text-sm text-gray-700", children: "Mobile full-width banner" })
                    ] }),
                    renderMobileImageCropControls(element, mobileElement)
                  ] }),
                  element.type === "video" && /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile Thumbnail URL" }),
                    /* @__PURE__ */ jsx6(
                      "input",
                      {
                        type: "url",
                        value: mobileElement.videoData?.customThumbnail || "",
                        onChange: (e) => updateMobileElement(element.id, {
                          videoData: {
                            ...element.mobile?.videoData,
                            customThumbnail: e.target.value
                          }
                        }),
                        className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                        placeholder: element.videoData?.customThumbnail || element.videoData?.thumbnailUrl || ""
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
                    /* @__PURE__ */ jsxs4("div", { children: [
                      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile Width" }),
                      /* @__PURE__ */ jsx6(
                        "input",
                        {
                          type: "number",
                          value: Math.round(mobileStyle.width),
                          onChange: (e) => {
                            const minSize = getMinResizeSizeForType(element.type);
                            const width = Math.max(minSize, Math.min(MOBILE_EMAIL_SAFE_WIDTH, parseInt(e.target.value) || minSize));
                            const ratio = Math.max(0.01, mobileStyle.height / Math.max(1, mobileStyle.width));
                            updateMobileElement(element.id, {
                              style: {
                                ...element.mobile?.style,
                                width,
                                height: element.type === "video" ? Math.round(width * 9 / 16) : Math.round(width * ratio),
                                position: {
                                  ...element.mobile?.style?.position || {},
                                  x: Math.max(0, Math.round((MOBILE_EMAIL_SAFE_WIDTH - width) / 2))
                                }
                              }
                            });
                          },
                          className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxs4("div", { children: [
                      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Mobile Height" }),
                      /* @__PURE__ */ jsx6(
                        "input",
                        {
                          type: "number",
                          min: getMinResizeSizeForType(element.type),
                          value: Math.round(mobileStyle.height),
                          onChange: (e) => {
                            const minHeight = getMinResizeSizeForType(element.type);
                            const height = Math.max(minHeight, parseInt(e.target.value) || minHeight);
                            updateMobileElement(element.id, {
                              style: {
                                ...element.mobile?.style,
                                height
                              }
                            });
                          },
                          className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
                        }
                      )
                    ] })
                  ] })
                ] });
              })(),
              element.type === "button" && /* @__PURE__ */ jsxs4("div", { className: "space-y-3", children: [
                /* @__PURE__ */ jsxs4("div", { children: [
                  /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Button URL" }),
                  /* @__PURE__ */ jsx6(
                    "input",
                    {
                      type: "url",
                      value: element.buttonData?.url || "",
                      onChange: (e) => updateElement(element.id, {
                        buttonData: {
                          ...element.buttonData,
                          url: e.target.value,
                          openInNewTab: element.buttonData?.openInNewTab ?? true
                        }
                      }),
                      className: "w-full px-3 py-2 border border-gray-300 rounded-md text-sm",
                      placeholder: "https://example.com"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs4("div", { className: "flex items-center", children: [
                  /* @__PURE__ */ jsx6(
                    "input",
                    {
                      type: "checkbox",
                      checked: element.buttonData?.openInNewTab ?? true,
                      onChange: (e) => updateElement(element.id, {
                        buttonData: {
                          ...element.buttonData,
                          url: element.buttonData?.url || "",
                          openInNewTab: e.target.checked
                        }
                      }),
                      className: "w-4 h-4 text-green-600 rounded focus:ring-green-500"
                    }
                  ),
                  /* @__PURE__ */ jsx6("label", { className: "ml-2 text-sm text-gray-700", children: "Open in new tab" })
                ] })
              ] }),
              /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
                element.type === "video" && /* @__PURE__ */ jsxs4("div", { className: "flex items-center justify-between", children: [
                  /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700", children: "Dimensions" }),
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        const isLinked = element.videoData?.aspectRatioLinked !== false;
                        updateElement(element.id, {
                          videoData: {
                            ...element.videoData,
                            platform: element.videoData?.platform || "custom",
                            url: element.videoData?.url || "",
                            aspectRatioLinked: !isLinked
                          }
                        });
                      },
                      className: "flex items-center gap-1 px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50",
                      title: element.videoData?.aspectRatioLinked !== false ? "Unlink aspect ratio" : "Link aspect ratio",
                      children: element.videoData?.aspectRatioLinked !== false ? /* @__PURE__ */ jsxs4(Fragment2, { children: [
                        /* @__PURE__ */ jsx6("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" }) }),
                        /* @__PURE__ */ jsx6("span", { children: "Linked" })
                      ] }) : /* @__PURE__ */ jsxs4(Fragment2, { children: [
                        /* @__PURE__ */ jsx6("svg", { className: "w-4 h-4", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M8 9l4-4 4 4m0 6l-4 4-4-4" }) }),
                        /* @__PURE__ */ jsx6("span", { children: "Unlinked" })
                      ] })
                    }
                  )
                ] }),
                element.type !== "image" && /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Width" }),
                    /* @__PURE__ */ jsx6(
                      "input",
                      {
                        type: "number",
                        value: element.style.width,
                        onChange: (e) => {
                          const newWidth = parseInt(e.target.value) || 0;
                          const isLinked = element.type === "video" && element.videoData?.aspectRatioLinked !== false;
                          if (isLinked && element.type === "video") {
                            const newHeight = Math.round(newWidth / (16 / 9));
                            updateElement(element.id, {
                              style: {
                                ...element.style,
                                width: newWidth,
                                height: newHeight
                              }
                            });
                          } else {
                            updateElement(element.id, {
                              style: {
                                ...element.style,
                                width: newWidth
                              }
                            });
                          }
                        },
                        className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Height" }),
                    /* @__PURE__ */ jsx6(
                      "input",
                      {
                        type: "number",
                        min: getMinResizeSizeForType(element.type),
                        value: element.style.height,
                        onChange: (e) => {
                          const minHeight = getMinResizeSizeForType(element.type);
                          const newHeight = Math.max(minHeight, parseInt(e.target.value) || minHeight);
                          const isLinked = element.type === "video" && element.videoData?.aspectRatioLinked !== false;
                          if (isLinked && element.type === "video") {
                            const newWidth = Math.round(newHeight * (16 / 9));
                            updateElement(element.id, {
                              style: {
                                ...element.style,
                                width: newWidth,
                                height: newHeight
                              }
                            });
                          } else {
                            updateElement(element.id, {
                              style: {
                                ...element.style,
                                height: newHeight
                              }
                            });
                          }
                        },
                        className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
                      }
                    )
                  ] })
                ] }),
                (element.type === "image" || element.type === "button") && /* @__PURE__ */ jsxs4("div", { children: [
                  /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Corner Roundness" }),
                  /* @__PURE__ */ jsx6(
                    "input",
                    {
                      type: "number",
                      "aria-label": "Corner Roundness",
                      value: Math.round(element.style.borderRadius ?? 0),
                      min: "0",
                      max: "80",
                      className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                      onChange: (e) => updateElement(element.id, {
                        style: {
                          ...element.style,
                          borderRadius: Math.max(0, parseInt(e.target.value) || 0)
                        }
                      })
                    }
                  )
                ] })
              ] }),
              element.type === "heading" && /* @__PURE__ */ jsxs4("div", { children: [
                /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Heading Level" }),
                /* @__PURE__ */ jsxs4(
                  "select",
                  {
                    value: element.headingLevel || 1,
                    onChange: (e) => updateElement(element.id, {
                      headingLevel: parseInt(e.target.value),
                      ...host?.textSizes ? { style: { ...element.style, fontSize: editorDefaultFontSize("heading", "desktop", Number(e.target.value), host) } } : {}
                    }),
                    className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                    children: [
                      /* @__PURE__ */ jsx6("option", { value: 1, children: "H1 - Main Heading" }),
                      /* @__PURE__ */ jsx6("option", { value: 2, children: "H2 - Section Heading" }),
                      /* @__PURE__ */ jsx6("option", { value: 3, children: "H3 - Sub Heading" }),
                      /* @__PURE__ */ jsx6("option", { value: 4, children: "H4 - Minor Heading" }),
                      /* @__PURE__ */ jsx6("option", { value: 5, children: "H5 - Small Heading" }),
                      /* @__PURE__ */ jsx6("option", { value: 6, children: "H6 - Smallest Heading" })
                    ]
                  }
                )
              ] }),
              (element.type === "text" || element.type === "heading" || element.type === "button") && /* @__PURE__ */ jsxs4(Fragment2, { children: [
                /* @__PURE__ */ jsxs4("div", { children: [
                  /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Font Family" }),
                  /* @__PURE__ */ jsxs4(
                    "select",
                    {
                      value: element.style.fontFamily || "Arial, sans-serif",
                      onChange: (e) => updateElement(element.id, {
                        style: {
                          ...element.style,
                          fontFamily: e.target.value
                        }
                      }),
                      className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                      children: [
                        /* @__PURE__ */ jsx6("option", { value: "Arial, sans-serif", children: "Arial" }),
                        /* @__PURE__ */ jsx6("option", { value: ARIAL_BLACK_FONT, children: "Arial Black" }),
                        /* @__PURE__ */ jsx6("option", { value: "Helvetica, sans-serif", children: "Helvetica" }),
                        /* @__PURE__ */ jsx6("option", { value: "Georgia, serif", children: "Georgia" }),
                        /* @__PURE__ */ jsx6("option", { value: "'Times New Roman', serif", children: "Times New Roman" }),
                        /* @__PURE__ */ jsx6("option", { value: "'Courier New', monospace", children: "Courier New" }),
                        /* @__PURE__ */ jsx6("option", { value: "Verdana, sans-serif", children: "Verdana" }),
                        /* @__PURE__ */ jsx6("option", { value: "'Trebuchet MS', sans-serif", children: "Trebuchet MS" }),
                        /* @__PURE__ */ jsx6("option", { value: "'Comic Sans MS', cursive", children: "Comic Sans MS" }),
                        /* @__PURE__ */ jsx6("option", { value: "Impact, sans-serif", children: "Impact" }),
                        /* @__PURE__ */ jsx6("option", { value: "'Lucida Sans', sans-serif", children: "Lucida Sans" })
                      ]
                    }
                  )
                ] }),
                renderNormalFontSizeControl(element, element.style),
                (element.type === "text" || element.type === "heading") && renderTextSpacingControls(element, element.style),
                /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2", children: [
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Font Weight" }),
                    /* @__PURE__ */ jsxs4(
                      "select",
                      {
                        value: element.style.fontWeight || "normal",
                        onChange: (e) => updateElement(element.id, {
                          style: {
                            ...element.style,
                            fontWeight: e.target.value
                          }
                        }),
                        className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                        children: [
                          /* @__PURE__ */ jsx6("option", { value: "normal", children: "Normal" }),
                          /* @__PURE__ */ jsx6("option", { value: "bold", children: "Bold" }),
                          /* @__PURE__ */ jsx6("option", { value: "lighter", children: "Lighter" }),
                          /* @__PURE__ */ jsx6("option", { value: "bolder", children: "Bolder" })
                        ]
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Font Style" }),
                    /* @__PURE__ */ jsxs4(
                      "select",
                      {
                        value: element.style.fontStyle || "normal",
                        onChange: (e) => updateElement(element.id, {
                          style: {
                            ...element.style,
                            fontStyle: e.target.value
                          }
                        }),
                        className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                        children: [
                          /* @__PURE__ */ jsx6("option", { value: "normal", children: "Normal" }),
                          /* @__PURE__ */ jsx6("option", { value: "italic", children: "Italic" })
                        ]
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxs4("div", { children: [
                  /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Text Decoration" }),
                  /* @__PURE__ */ jsxs4(
                    "select",
                    {
                      value: element.style.textDecoration || "none",
                      onChange: (e) => updateElement(element.id, {
                        style: {
                          ...element.style,
                          textDecoration: e.target.value
                        }
                      }),
                      className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                      children: [
                        /* @__PURE__ */ jsx6("option", { value: "none", children: "None" }),
                        /* @__PURE__ */ jsx6("option", { value: "underline", children: "Underline" }),
                        /* @__PURE__ */ jsx6("option", { value: "line-through", children: "Strike-through" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs4("div", { children: [
                  /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Text Color" }),
                  element.type === "button" ? /* @__PURE__ */ jsx6(EmailColorInput, { label: "Button text colour", value: getButtonPickerHex(element.style.color, "#000000"), onBeforeOpen: () => captureTextColorSelection(element.id), onChange: (chosenColor) => applyTextColorFromProperties(element.id, chosenColor), className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md cursor-pointer" }, `${element.id}-${activeEditorView}-733457`) : /* @__PURE__ */ jsx6(EmailColorInput, { label: "Text colour", value: getButtonPickerHex(element.style.color, "#000000"), onBeforeOpen: () => captureTextColorSelection(element.id), onChange: (chosenColor) => applyTextColorFromProperties(element.id, chosenColor), className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md cursor-pointer" }, `${element.id}-${activeEditorView}-733866`)
                ] }),
                (element.type === "text" || element.type === "heading") && /* @__PURE__ */ jsxs4(Fragment2, { children: [
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Background Color" }),
                    /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
                      /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
                        /* @__PURE__ */ jsx6(
                          "input",
                          {
                            type: "checkbox",
                            id: `transparent-${element.id}`,
                            checked: element.style.backgroundColor === "transparent",
                            onChange: (e) => updateElement(element.id, {
                              style: {
                                ...element.style,
                                backgroundColor: e.target.checked ? "transparent" : "#f9fafb"
                              }
                            }),
                            className: "w-4 h-4"
                          }
                        ),
                        /* @__PURE__ */ jsx6("label", { htmlFor: `transparent-${element.id}`, className: "text-sm text-gray-700", children: "Transparent background" })
                      ] }),
                      element.style.backgroundColor !== "transparent" && /* @__PURE__ */ jsx6(
                        EmailColorInput,
                        {
                          label: "Text box background colour",
                          value: getButtonPickerHex(element.style.backgroundColor, "#f9fafb"),
                          onChange: (chosenColor) => updateElement(element.id, { style: { ...element.style, backgroundColor: chosenColor } }),
                          className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md cursor-pointer"
                        },
                        `${element.id}-${activeEditorView}-736014`
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      type: "button",
                      onMouseDown: handlePanelMouseDown,
                      onClick: () => fitTextBoxTightly(element.id, "desktop"),
                      className: "w-full px-3 py-2 border border-green-300 rounded-md bg-green-50 text-sm font-medium text-green-800 hover:bg-green-100",
                      children: "Tight Fit Top & Bottom"
                    }
                  ),
                  /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-3 gap-2", children: [
                    /* @__PURE__ */ jsxs4("div", { children: [
                      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Side Padding" }),
                      /* @__PURE__ */ jsx6(
                        "input",
                        {
                          type: "number",
                          value: Math.round(element.style.padding ?? 10),
                          min: "0",
                          max: "80",
                          onChange: (e) => applyStylePatch({
                            padding: Math.max(0, parseInt(e.target.value) || 0)
                          }),
                          className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxs4("div", { children: [
                      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Top/Bottom" }),
                      /* @__PURE__ */ jsx6(
                        "input",
                        {
                          type: "number",
                          value: Math.round(element.style.paddingY ?? element.style.padding ?? 10),
                          min: "0",
                          max: "80",
                          "aria-label": "Top/Bottom padding",
                          onChange: (e) => updateTextBoxVerticalPadding(element.id, parseInt(e.target.value) || 0),
                          className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsxs4("div", { children: [
                      /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Corner Radius" }),
                      /* @__PURE__ */ jsx6(
                        "input",
                        {
                          type: "number",
                          value: Math.round(element.style.borderRadius ?? 0),
                          min: "0",
                          max: "80",
                          onChange: (e) => applyStylePatch({
                            borderRadius: Math.max(0, parseInt(e.target.value) || 0)
                          }),
                          className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm"
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Text Align" }),
                    /* @__PURE__ */ jsxs4(
                      "select",
                      {
                        value: element.style.textAlign || "left",
                        onChange: (e) => updateElement(element.id, {
                          style: {
                            ...element.style,
                            textAlign: e.target.value
                          }
                        }),
                        className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                        children: [
                          /* @__PURE__ */ jsx6("option", { value: "left", children: "Left" }),
                          /* @__PURE__ */ jsx6("option", { value: "center", children: "Center" }),
                          /* @__PURE__ */ jsx6("option", { value: "right", children: "Right" })
                        ]
                      }
                    )
                  ] })
                ] })
              ] }),
              (element.type === "button" || element.type === "divider") && /* @__PURE__ */ jsxs4("div", { children: [
                /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: element.type === "divider" ? "Line colour" : "Background Color" }),
                /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
                  /* @__PURE__ */ jsxs4("div", { className: "flex items-center space-x-2", children: [
                    /* @__PURE__ */ jsx6(
                      "input",
                      {
                        type: "checkbox",
                        id: `transparent-${element.id}`,
                        checked: element.style.backgroundColor === "transparent",
                        onChange: (e) => updateElement(element.id, {
                          style: {
                            ...element.style,
                            backgroundColor: e.target.checked ? "transparent" : element.type === "button" ? "#267245" : "#e5e7eb"
                          }
                        }),
                        className: "w-4 h-4"
                      }
                    ),
                    /* @__PURE__ */ jsx6("label", { htmlFor: `transparent-${element.id}`, className: "text-sm text-gray-700", children: "Transparent background" })
                  ] }),
                  element.style.backgroundColor !== "transparent" && (element.type === "divider" ? /* @__PURE__ */ jsx6(EmailColorInput, { label: "Divider line colour", value: /^#[0-9a-f]{6}$/i.test(element.style.backgroundColor || "") ? element.style.backgroundColor : "#e5e7eb", onChange: (chosenColor) => updateElement(element.id, { style: { ...element.style, backgroundColor: chosenColor } }), className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md cursor-pointer" }, `${element.id}-${activeEditorView}-743123`) : /* @__PURE__ */ jsx6(EmailColorInput, { label: "Button background colour", value: getButtonPickerHex(element.style.backgroundColor, "#267245"), onChange: (chosenColor) => updateElement(element.id, { style: { ...element.style, backgroundColor: chosenColor } }), className: "w-full h-9 px-1 py-1 border border-gray-300 rounded-md cursor-pointer" }, `${element.id}-${activeEditorView}-743563`))
                ] })
              ] }),
              (element.type === "text" || element.type === "heading") && /* @__PURE__ */ jsxs4("div", { className: "space-y-2", children: [
                /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-1", children: "Link selected text" }),
                /* @__PURE__ */ jsxs4("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      type: "button",
                      onMouseDown: (e) => {
                        e.preventDefault();
                        setSelectedElement(element.id);
                        insertLinkForCurrentText();
                      },
                      onClick: (e) => {
                        e.preventDefault();
                        setSelectedElement(element.id);
                        insertLinkForCurrentText();
                      },
                      className: "px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50",
                      children: "Link\u2026"
                    }
                  ),
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      type: "button",
                      onMouseDown: (e) => {
                        e.preventDefault();
                        setSelectedElement(element.id);
                        unlinkCurrentText();
                      },
                      onClick: (e) => {
                        e.preventDefault();
                        setSelectedElement(element.id);
                        unlinkCurrentText();
                      },
                      className: "px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50",
                      children: "Unlink"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsx6("p", { className: "text-xs text-gray-500", children: "Select text on the canvas, then press Link." })
              ] }),
              /* @__PURE__ */ jsxs4("div", { children: [
                /* @__PURE__ */ jsx6("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Precise Positioning" }),
                /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-2 mb-2", children: [
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-xs text-gray-500 mb-1", children: "X Position" }),
                    /* @__PURE__ */ jsx6(
                      "input",
                      {
                        type: "number",
                        value: element.style.position.x,
                        onChange: (e) => updateElement(element.id, {
                          style: {
                            ...element.style,
                            position: {
                              ...element.style.position,
                              x: parseInt(e.target.value) || 0
                            }
                          }
                        }),
                        className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                        min: "0",
                        max: canvasSize.width - element.style.width
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs4("div", { children: [
                    /* @__PURE__ */ jsx6("label", { className: "block text-xs text-gray-500 mb-1", children: "Y Position" }),
                    /* @__PURE__ */ jsx6(
                      "input",
                      {
                        type: "number",
                        value: element.style.position.y,
                        onChange: (e) => updateElement(element.id, {
                          style: {
                            ...element.style,
                            position: {
                              ...element.style.position,
                              y: parseInt(e.target.value) || 0
                            }
                          }
                        }),
                        className: "w-full px-2 py-1 border border-gray-300 rounded-md text-sm",
                        min: "0",
                        max: canvasSize.height - element.style.height
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-3 gap-1 mb-2", children: [
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      onClick: () => updateElement(element.id, {
                        style: {
                          ...element.style,
                          position: {
                            ...element.style.position,
                            x: 0
                          }
                        }
                      }),
                      className: "px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50",
                      title: "Align to Left Edge",
                      children: "\u2190 Left"
                    }
                  ),
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      onClick: () => updateElement(element.id, {
                        style: {
                          ...element.style,
                          position: {
                            ...element.style.position,
                            x: (canvasSize.width - element.style.width) / 2
                          }
                        }
                      }),
                      className: "px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50",
                      title: "Center Horizontally",
                      children: "\u2194\uFE0F Center"
                    }
                  ),
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      onClick: () => updateElement(element.id, {
                        style: {
                          ...element.style,
                          position: {
                            ...element.style.position,
                            x: canvasSize.width - element.style.width
                          }
                        }
                      }),
                      className: "px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50",
                      title: "Align to Right Edge",
                      children: "Right \u2192"
                    }
                  ),
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      onClick: () => updateElement(element.id, {
                        style: {
                          ...element.style,
                          position: {
                            ...element.style.position,
                            y: 0
                          }
                        }
                      }),
                      className: "px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50",
                      title: "Align to Top Edge",
                      children: "\u2191 Top"
                    }
                  ),
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      onClick: () => updateElement(element.id, {
                        style: {
                          ...element.style,
                          position: {
                            ...element.style.position,
                            y: (canvasSize.height - element.style.height) / 2
                          }
                        }
                      }),
                      className: "px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50",
                      title: "Center Vertically",
                      children: "\u2195\uFE0F Middle"
                    }
                  ),
                  /* @__PURE__ */ jsx6(
                    "button",
                    {
                      onClick: () => updateElement(element.id, {
                        style: {
                          ...element.style,
                          position: {
                            ...element.style.position,
                            y: canvasSize.height - element.style.height
                          }
                        }
                      }),
                      className: "px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50",
                      title: "Align to Bottom Edge",
                      children: "\u2193 Bottom"
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs4("div", { className: "grid grid-cols-2 gap-1", children: [
                  /* @__PURE__ */ jsx6("button", { onClick: () => element.fullWidth ? disableFullWidthForElement(element) : enableFullWidthForElement(element), className: "px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50", title: "Stretch Full Width", children: "\u2194\uFE0F Full Width" }),
                  /* @__PURE__ */ jsx6("button", { onClick: () => applyFullHeightForElement(element), className: "px-2 py-1 text-xs border border-gray-300 rounded hover:bg-gray-50", title: "Stretch Full Height", children: "\u2195\uFE0F Full Height" })
                ] }),
                /* @__PURE__ */ jsx6("div", { "aria-hidden": "true", style: { height: 120, minHeight: 120 } })
              ] })
            ] });
          };
          return /* @__PURE__ */ jsxs4(Fragment2, { children: [
            renderProperties(),
            element.type !== "background" && /* @__PURE__ */ jsxs4(Fragment2, { children: [
              (activeEditorView === "mobile" || element.type === "graphic") && renderActiveElementAlignment(element),
              renderElementDeleteControl(element)
            ] })
          ] });
        })() : (
          /* Empty state when no element is selected */
          /* @__PURE__ */ jsxs4("div", { className: "flex flex-col items-center justify-center h-64 text-center", children: [
            /* @__PURE__ */ jsx6("div", { className: "w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mb-4", children: /* @__PURE__ */ jsx6("svg", { className: "w-8 h-8 text-gray-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx6("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" }) }) }),
            /* @__PURE__ */ jsx6("h4", { className: "text-lg font-medium text-gray-900 mb-2", children: "No Element Selected" }),
            /* @__PURE__ */ jsx6("p", { className: "text-sm text-gray-500 mb-4 max-w-xs", children: "Click on any element in the canvas to view and edit its properties." }),
            /* @__PURE__ */ jsxs4("div", { className: "text-xs text-gray-400", children: [
              /* @__PURE__ */ jsx6("p", { children: "Available elements:" }),
              /* @__PURE__ */ jsx6("p", { children: "Text \u2022 Heading \u2022 Image \u2022 Video \u2022 Button \u2022 Divider" })
            ] })
          ] })
        ) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsx6("input", { ref: fileInputRef, type: "file", accept: "image/*,.png,.jpg,.jpeg,.gif,.webp", className: "hidden" }),
    contextMenu.open && /* @__PURE__ */ jsxs4(
      "div",
      {
        className: "fixed z-50 overflow-hidden rounded-xl border border-gray-200 bg-white/95 py-1.5 text-[13px] text-gray-800 shadow-2xl shadow-black/20 backdrop-blur-sm",
        id: "editor-context-menu",
        style: {
          // Flip above/left if too close to viewport edges
          top: (() => {
            const h = 315;
            const vpH = typeof window !== "undefined" ? window.innerHeight : 0;
            return vpH && contextMenu.y + h > vpH ? Math.max(0, contextMenu.y - h - 8) : contextMenu.y + 2;
          })(),
          left: (() => {
            const w = 230;
            const vpW = typeof window !== "undefined" ? window.innerWidth : 0;
            return vpW && contextMenu.x + w > vpW ? Math.max(0, contextMenu.x - w - 8) : contextMenu.x + 2;
          })(),
          minWidth: 230
        },
        children: [
          selectedIds.length > 1 && /* @__PURE__ */ jsxs4(Fragment2, { children: [
            /* @__PURE__ */ jsxs4(
              "button",
              {
                className: "flex w-full items-center gap-3 px-3.5 py-2 text-left hover:bg-gray-100",
                onClick: () => {
                  groupSelected();
                  closeContextMenu();
                },
                children: [
                  /* @__PURE__ */ jsx6(Group, { className: "h-4 w-4 text-gray-500", strokeWidth: 2 }),
                  /* @__PURE__ */ jsx6("span", { children: "Group" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs4(
              "button",
              {
                className: `flex w-full items-center gap-3 px-3.5 py-2 text-left ${selectedIds.some((id) => editorElements.some((el) => el.id === id && el.groupId)) ? "hover:bg-gray-100" : "cursor-not-allowed text-gray-400"}`,
                disabled: !selectedIds.some((id) => editorElements.some((el) => el.id === id && el.groupId)),
                onClick: () => {
                  ungroupSelected();
                  closeContextMenu();
                },
                children: [
                  /* @__PURE__ */ jsx6(Ungroup, { className: `h-4 w-4 ${selectedIds.some((id) => editorElements.some((el) => el.id === id && el.groupId)) ? "text-gray-500" : "text-gray-300"}`, strokeWidth: 2 }),
                  /* @__PURE__ */ jsx6("span", { children: "Ungroup" })
                ]
              }
            ),
            /* @__PURE__ */ jsx6("div", { className: "my-1 h-px bg-gray-100" })
          ] }),
          /* @__PURE__ */ jsxs4(
            "button",
            {
              className: "flex w-full items-center gap-3 px-3.5 py-2 text-left hover:bg-gray-100",
              onClick: async () => {
                await duplicateSelected();
                closeContextMenu();
              },
              children: [
                /* @__PURE__ */ jsx6(Copy, { className: "h-4 w-4 text-gray-500", strokeWidth: 2 }),
                /* @__PURE__ */ jsx6("span", { children: "Duplicate" })
              ]
            }
          ),
          /* @__PURE__ */ jsx6("div", { className: "my-1 h-px bg-gray-100" }),
          /* @__PURE__ */ jsxs4(
            "button",
            {
              className: "flex w-full items-center gap-3 px-3.5 py-2 text-left hover:bg-gray-100",
              onClick: () => {
                copySizeStyleFromSelected();
                closeContextMenu();
              },
              children: [
                /* @__PURE__ */ jsx6(Palette, { className: "h-4 w-4 text-gray-500", strokeWidth: 2 }),
                /* @__PURE__ */ jsx6("span", { children: "Copy size & style" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs4(
            "button",
            {
              className: `flex w-full items-center gap-3 px-3.5 py-2 text-left ${hasSizeStyleClipboard ? "hover:bg-gray-100" : "cursor-not-allowed text-gray-400"}`,
              disabled: !hasSizeStyleClipboard,
              onClick: () => {
                pasteSizeStyleToSelected();
                closeContextMenu();
              },
              children: [
                /* @__PURE__ */ jsx6(ClipboardPaste, { className: `h-4 w-4 ${hasSizeStyleClipboard ? "text-gray-500" : "text-gray-300"}`, strokeWidth: 2 }),
                /* @__PURE__ */ jsx6("span", { children: "Paste size & style" })
              ]
            }
          ),
          /* @__PURE__ */ jsx6("div", { className: "my-1 h-px bg-gray-100" }),
          /* @__PURE__ */ jsxs4(
            "button",
            {
              type: "button",
              className: `flex w-full items-center gap-3 px-3.5 py-2 text-left ${editorElements.some((item) => item.id === (selectedElement || selectedIds[0]) && getElementForView(item, activeEditorView).sectionBackground) ? "hover:bg-gray-100" : "cursor-not-allowed text-gray-400"}`,
              disabled: !editorElements.some((item) => item.id === (selectedElement || selectedIds[0]) && getElementForView(item, activeEditorView).sectionBackground),
              onClick: () => {
                copySectionBackgroundFromSelected();
                closeContextMenu();
              },
              children: [
                /* @__PURE__ */ jsx6(Copy, { className: "h-4 w-4 text-gray-500", strokeWidth: 2 }),
                /* @__PURE__ */ jsx6("span", { children: "Copy section background" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs4(
            "button",
            {
              type: "button",
              className: `flex w-full items-center gap-3 px-3.5 py-2 text-left ${hasSectionBackgroundClipboard ? "hover:bg-gray-100" : "cursor-not-allowed text-gray-400"}`,
              disabled: !hasSectionBackgroundClipboard,
              onClick: () => {
                pasteSectionBackgroundToSelected();
                closeContextMenu();
              },
              children: [
                /* @__PURE__ */ jsx6(ClipboardPaste, { className: "h-4 w-4 text-gray-500", strokeWidth: 2 }),
                /* @__PURE__ */ jsx6("span", { children: "Paste section background" })
              ]
            }
          ),
          /* @__PURE__ */ jsx6("div", { className: "my-1 h-px bg-gray-100" }),
          /* @__PURE__ */ jsxs4(
            "button",
            {
              className: "flex w-full items-center gap-3 px-3.5 py-2 text-left text-red-600 hover:bg-red-50",
              onClick: () => {
                deleteSelected();
                closeContextMenu();
              },
              children: [
                /* @__PURE__ */ jsx6(Trash2, { className: "h-4 w-4", strokeWidth: 2 }),
                /* @__PURE__ */ jsx6("span", { children: "Delete" })
              ]
            }
          )
        ]
      }
    ),
    textContextMenu.open && editingTextElement && /* @__PURE__ */ jsxs4(
      "div",
      {
        className: "fixed z-50 bg-white border border-gray-200 rounded-md shadow-lg text-sm",
        id: "editor-text-context-menu",
        onMouseDown: (e) => {
          e.preventDefault();
        },
        style: {
          top: (() => {
            const h = 100;
            const vpH = typeof window !== "undefined" ? window.innerHeight : 0;
            return vpH && textContextMenu.y + h > vpH ? Math.max(0, textContextMenu.y - h - 8) : textContextMenu.y + 2;
          })(),
          left: (() => {
            const w = 200;
            const vpW = typeof window !== "undefined" ? window.innerWidth : 0;
            return vpW && textContextMenu.x + w > vpW ? Math.max(0, textContextMenu.x - w - 8) : textContextMenu.x + 2;
          })(),
          minWidth: 180
        },
        children: [
          /* @__PURE__ */ jsx6(
            "button",
            {
              className: "w-full text-left px-3 py-2 hover:bg-gray-50",
              onClick: async () => {
                try {
                  if (!editingTextElement) {
                    closeTextContextMenu();
                    return;
                  }
                  const canApply = guardPromptedEdit();
                  const originalTarget = editingTextElementRef.current;
                  const isCurrent = () => canApply() && editingTextElementRef.current === originalTarget;
                  const isTextareaEditing = !!textEditRef.current && document.activeElement === textEditRef.current;
                  const richHtml = await readClipboardHtml();
                  if (!isCurrent()) return;
                  if (richHtml) {
                    const sanitized = sanitizeMinimalHtml(richHtml, getElementParagraphSpacing(editorElements.find((el) => el.id === editingTextElement)));
                    if (sanitized && sanitized.trim().length > 0) {
                      if (isTextareaEditing && textEditRef.current) {
                        const plainFromHtml2 = htmlToPlainWithParagraphBreaks(sanitized);
                        insertTextIntoTextarea(textEditRef.current, plainFromHtml2);
                      } else {
                        insertHtmlIntoContentEditable(editingTextElement, sanitized);
                      }
                      closeTextContextMenu();
                      return;
                    }
                  }
                  const text = await navigator.clipboard.readText();
                  if (!isCurrent()) return;
                  const normalized = (text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\u00a0/g, " ");
                  if (isTextareaEditing && textEditRef.current) {
                    insertTextIntoTextarea(textEditRef.current, normalized);
                  } else {
                    insertTextIntoContentEditable(editingTextElement, normalized);
                  }
                } catch (err) {
                  try {
                    const targetContainer = getTextContainer(editingTextElement || "");
                    if (targetContainer) targetContainer.focus();
                    const ta = textEditRef.current;
                    if (ta && document.activeElement === ta) ta.focus();
                    const pasted = document.execCommand("paste");
                    if (!pasted) {
                      showMessage("Unable to access clipboard by click. Please press Cmd+V (Mac) or Ctrl+V (Windows).");
                    }
                  } catch {
                    showMessage("Unable to access clipboard by click. Please press Cmd+V (Mac) or Ctrl+V (Windows).");
                  }
                }
                closeTextContextMenu();
              },
              children: "Paste matching style"
            }
          ),
          /* @__PURE__ */ jsx6("div", { className: "h-px bg-gray-200" }),
          /* @__PURE__ */ jsx6(
            "button",
            {
              className: "w-full text-left px-3 py-2 hover:bg-gray-50",
              onClick: () => {
                if (editingTextElement) {
                  const container = getTextContainer(editingTextElement);
                  if (container) {
                    const sel = window.getSelection();
                    if (sel && sel.rangeCount > 0) {
                      const range = sel.getRangeAt(0);
                      const text = range.toString();
                      if (text) {
                        navigator.clipboard.writeText(text).catch(() => {
                        });
                      }
                    }
                  }
                }
                closeTextContextMenu();
              },
              children: "Copy"
            }
          )
        ]
      }
    )
  ] });
}
export {
  EditorMessages,
  EditorProvider,
  EmailColorInput,
  EmailColorPicker,
  EmailColorPickerPanel,
  TemplateEditorPage as TemplateEditor
};
/*! Bundled license information:

lucide-react/dist/esm/shared/src/utils.js:
lucide-react/dist/esm/defaultAttributes.js:
lucide-react/dist/esm/Icon.js:
lucide-react/dist/esm/createLucideIcon.js:
lucide-react/dist/esm/icons/arrow-up-down.js:
lucide-react/dist/esm/icons/bold.js:
lucide-react/dist/esm/icons/chevron-down.js:
lucide-react/dist/esm/icons/chevron-up.js:
lucide-react/dist/esm/icons/clipboard-paste.js:
lucide-react/dist/esm/icons/copy.js:
lucide-react/dist/esm/icons/eye.js:
lucide-react/dist/esm/icons/group.js:
lucide-react/dist/esm/icons/heading.js:
lucide-react/dist/esm/icons/image.js:
lucide-react/dist/esm/icons/italic.js:
lucide-react/dist/esm/icons/link-2.js:
lucide-react/dist/esm/icons/maximize-2.js:
lucide-react/dist/esm/icons/minimize-2.js:
lucide-react/dist/esm/icons/minus.js:
lucide-react/dist/esm/icons/monitor.js:
lucide-react/dist/esm/icons/mouse-pointer-click.js:
lucide-react/dist/esm/icons/palette.js:
lucide-react/dist/esm/icons/redo-2.js:
lucide-react/dist/esm/icons/smartphone.js:
lucide-react/dist/esm/icons/trash-2.js:
lucide-react/dist/esm/icons/type.js:
lucide-react/dist/esm/icons/underline.js:
lucide-react/dist/esm/icons/undo-2.js:
lucide-react/dist/esm/icons/ungroup.js:
lucide-react/dist/esm/icons/video.js:
lucide-react/dist/esm/lucide-react.js:
  (**
   * @license lucide-react v0.468.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
