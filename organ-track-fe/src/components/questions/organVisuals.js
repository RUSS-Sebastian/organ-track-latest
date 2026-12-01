import { Mars, Venus } from "lucide-react";
import brain from "../../assets/landing/brain.png";
import heart from "../../assets/landing/heart.png";
import lungs from "../../assets/landing/lungs.png";
import liver from "../../assets/landing/liver.png";
import kidney from "../../assets/landing/kidney.png";
import stomach from "../../assets/landing/stomach.png";
import intestine from "../../assets/landing/intestine.png";
import pancreas from "../../assets/landing/pancreas.png";
import gallBladder from "../../assets/landing/gall-bladder.png";
import bladder from "../../assets/landing/bladder.png";
import bloodVessels from "../../assets/landing/blood-vessels.png";
import muscles from "../../assets/landing/muscles.png";
import bone from "../../assets/landing/bone.png";
import skin from "../../assets/landing/skin.png";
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
