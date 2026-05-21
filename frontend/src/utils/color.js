
const MODERN_COLOR_RE = /oklch\([^)]+\)|oklab\([^)]+\)/gi;
const MODERN_COLOR_KEYWORD_RE = /\b(?:oklab|oklch)\b/i;

const hasModernColor = (value) => {
  return MODERN_COLOR_KEYWORD_RE.test(value || "");
};

const parseLightness = (value) => {
  const parsed = parseFloat(value);
  return value.includes("%") ? parsed / 100 : parsed;
};

const parseOklabAxis = (value) => {
  const parsed = parseFloat(value);
  return value.includes("%") ? (parsed / 100) * 0.4 : parsed;
};

const oklabToHex = (L, a, b) => {
  let l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  let m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  let s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const cube = (v) => v * v * v;
  l_ = cube(l_);
  m_ = cube(m_);
  s_ = cube(s_);

  let r = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
  let g = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
  let b_ = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_;

  const srgb = (c) => {
    const abs = Math.abs(c);
    const sign = c < 0 ? -1 : 1;
    const v = abs <= 0.0031308 ? 12.92 * abs : 1.055 * Math.pow(abs, 1 / 2.4) - 0.055;
    return sign * v;
  };

  r = srgb(r);
  g = srgb(g);
  b_ = srgb(b_);

  const toHex = (c) => {
    const clamped = Math.max(0, Math.min(255, Math.round(c * 255)));
    return clamped.toString(16).padStart(2, "0");
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b_)}`;
};

export function oklchToHex(val) {
  const match = val.match(
    /oklch\(\s*([-\d.]+%?)\s+([-\d.]+%?)\s+([-\d.]+(?:deg)?)\s*(?:\/\s*[\d.]+%?)?\s*\)/i
  );
  if (!match) return null;

  const L = parseLightness(match[1]);
  const C = parseFloat(match[2]);
  const H = parseFloat(match[3]);
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);

  return oklabToHex(L, a, b);
}

export function modernColorToHex(val) {
  if (!val) return null;

  if (val.toLowerCase().startsWith("oklch(")) {
    return oklchToHex(val);
  }

  const match = val.match(
    /oklab\(\s*([-\d.]+%?)\s+([-\d.]+%?)\s+([-\d.]+%?)\s*(?:\/\s*[\d.]+%?)?\s*\)/i
  );
  if (!match) return null;

  return oklabToHex(
    parseLightness(match[1]),
    parseOklabAxis(match[2]),
    parseOklabAxis(match[3])
  );
}

export function replaceModernColorFunctions(value, fallback = "#000000") {
  if (!value || !hasModernColor(value)) return value;

  MODERN_COLOR_RE.lastIndex = 0;
  return value
    .replace(MODERN_COLOR_RE, (match) => modernColorToHex(match) || fallback)
    .replace(/\s+in\s+(?:oklab|oklch)\b/gi, "");
}

const sanitizeElementColors = (rootElement, { inlineComputedStyles = false } = {}) => {
  const allElements = [rootElement, ...rootElement.querySelectorAll("*")];
  allElements.forEach((el) => {
    const cs = window.getComputedStyle(el);

    if (inlineComputedStyles) {
      let cssText = "";

      for (let i = 0; i < cs.length; i += 1) {
        const prop = cs[i];
        const val = cs.getPropertyValue(prop);
        if (!val) continue;

        if (hasModernColor(val)) {
          if (
            prop.includes("shadow") ||
            prop === "background-image" ||
            prop === "background" ||
            prop.startsWith("--")
          ) {
            if (prop === "background" || prop === "background-color") {
              cssText += `${prop}:#ffffff;`;
            } else if (prop === "background-image") {
              cssText += `${prop}:none;`;
            }
            continue;
          }

          cssText += `${prop}:${replaceModernColorFunctions(val)};`;
          continue;
        }

        cssText += `${prop}:${val};`;
      }

      el.style.cssText = cssText;
    } else {
      const colorProps = [
        "color",
        "backgroundColor",
        "borderColor",
        "borderTopColor",
        "borderRightColor",
        "borderBottomColor",
        "borderLeftColor",
        "outlineColor",
        "textDecorationColor",
        "caretColor",
        "accentColor",
        "columnRuleColor",
      ];

      colorProps.forEach((prop) => {
        const val = cs[prop];
        if (val && hasModernColor(val)) {
          el.style[prop] = replaceModernColorFunctions(val);
        }
      });

      ["background", "backgroundImage", "boxShadow", "textShadow", "filter"].forEach((prop) => {
        const val = cs[prop];
        if (!val || val === "none") return;
        if (hasModernColor(val)) {
          el.style[prop] = prop.toLowerCase().includes("shadow") || prop === "filter"
            ? "none"
            : replaceModernColorFunctions(val, "transparent");
        }
      });
    }

    if (el instanceof SVGElement) {
      ["fill", "stroke"].forEach((attr) => {
        const a = el.getAttribute(attr);
        if (a && hasModernColor(a)) {
          el.setAttribute(attr, replaceModernColorFunctions(a));
        }
      });
    }
  });
};

export function fixTailwindColors(element) {
  const clone = element.cloneNode(true);
  clone.style.position = "absolute";
  clone.style.left = "-9999px";
  clone.style.width = `${element.offsetWidth}px`;
  document.body.appendChild(clone);

  sanitizeElementColors(clone);

  return clone;
}

export function inlineAndFixColors(rootElement) {
  sanitizeElementColors(rootElement, { inlineComputedStyles: true });

  // Final pass: forcibly replace any remaining oklab/oklch color functions in all style attributes
  const allElements = [rootElement, ...rootElement.querySelectorAll("*")];
  allElements.forEach((el) => {
    // Replace in style attribute string (if present)
    if (el.hasAttribute && el.hasAttribute("style")) {
      const styleAttr = el.getAttribute("style");
      if (styleAttr && hasModernColor(styleAttr)) {
        el.setAttribute("style", replaceModernColorFunctions(styleAttr));
      }
    }
    // Replace in each inline style property (for robustness)
    if (el.style) {
      for (let i = 0; i < el.style.length; i++) {
        const prop = el.style[i];
        const val = el.style.getPropertyValue(prop);
        if (val && hasModernColor(val)) {
          el.style.setProperty(prop, replaceModernColorFunctions(val));
        }
      }
    }
  });
}
