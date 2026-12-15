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
import mouthAndTeeth from "../../assets/images/mouth3d-removebg-preview.png";
import eyes from "../../assets/images/eye3d-removebg-preview.png";
import breasts from "../../assets/images/breast3d-removebg-preview.png";
import { content } from "../landing/content";
import { isPrivateOrgan, organKey } from "./organKeys";

export { isPrivateOrgan, organKey };

const IMAGES = {
  brain,
  heart,
  lungs,
  liver,
  kidney,
  stomach,
  intestine,
  pancreas,
  gallBladder,
  bladder,
  bloodVessels,
  muscles,
  bone,
  skin,
  mouthAndTeeth,
  eyes,
  breasts,
};
const ICONS = { prostate: Mars, uterus: Venus };

/** Picture (or icon), and the organ's name in the page language (en / mm). */
export function organVisual(name, lang) {
  const key = organKey(name);
  const localized = content[lang === "mm" ? "mm" : "en"].organs.names[key];
  return { image: IMAGES[key] ?? null, icon: ICONS[key] ?? null, label: localized ?? name };
}
