/** Normalize an organ name into the key used by landing content and visual maps. */
export function organKey(name = "") {
  return String(name)
    .trim()
    .replace(/&/g, " and ")
    .split(/\s+/)
    .filter(Boolean)
    .map((word, i) => (i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join("");
}

/** Organs whose name and thumbnail stay masked on shared screens while Privacy Shield is on. */
export function isPrivateOrgan(name = "") {
  return organKey(name) === "breasts";
}
