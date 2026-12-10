import { Mars, Venus } from "lucide-react";
import brain from "../../assets/landing/brain.webp";
import heart from "../../assets/landing/heart.webp";
import lungs from "../../assets/landing/lungs.webp";
import liver from "../../assets/landing/liver.webp";
import kidney from "../../assets/landing/kidney.webp";
import stomach from "../../assets/landing/stomach.webp";
import intestine from "../../assets/landing/intestine.webp";
import pancreas from "../../assets/landing/pancreas.webp";
import gallBladder from "../../assets/landing/gall-bladder.webp";
import bladder from "../../assets/landing/bladder.webp";
import bloodVessels from "../../assets/landing/blood-vessels.webp";
import muscles from "../../assets/landing/muscles.webp";
import bone from "../../assets/landing/bone.webp";
import skin from "../../assets/landing/skin.webp";
import { content } from "../landing/content";

const IMAGES = { brain, heart, lungs, liver, kidney, stomach, intestine, pancreas, gallBladder, bladder, bloodVessels, muscles, bone, skin };
const ICONS = { prostate: Mars, uterus: Venus };

/** "Gall Bladder" -> "gallBladder", the key used by the landing content and images. */
export function organKey(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .map((word, i) => (i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join("");
}

/** Picture (or icon), and the organ's name in the page language (en / mm). */
export function organVisual(name, lang) {
  const key = organKey(name);
  const localized = content[lang === "mm" ? "mm" : "en"].organs.names[key];
  return { image: IMAGES[key] ?? null, icon: ICONS[key] ?? null, label: localized ?? name };
}
