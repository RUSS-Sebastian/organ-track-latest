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
import { container } from "./styles";
import { SectionHeading } from "./ui";

// The 16 organs every user tracks. Prostate, uterus and breasts are shown as icons below.
const CORE_ORGANS = [
  ["brain", brain],
  ["heart", heart],
  ["lungs", lungs],
  ["liver", liver],
  ["kidney", kidney],
  ["stomach", stomach],
  ["intestine", intestine],
  ["pancreas", pancreas],
  ["gallBladder", gallBladder],
  ["bladder", bladder],
  ["bloodVessels", bloodVessels],
  ["muscles", muscles],
  ["bone", bone],
  ["skin", skin],
  ["mouthAndTeeth", mouthAndTeeth],
  ["eyes", eyes],
];

export default function Organs({ t, lang }) {
  const isMm = lang === "mm";
  const genderOrgans = [
    { key: "prostate", names: [t.organs.names.prostate], label: t.organs.men, Icon: Mars, tint: "bg-[#e8f1fa] text-sky-brand" },
    {
      key: "uterusBreasts",
      names: [t.organs.names.uterus, t.organs.names.breasts],
      label: t.organs.women,
      Icon: Venus,
      tint: "bg-[#fcebf1] text-[#b4235a]",
    },
  ];

  return (
    <section id="organs" aria-labelledby="organs-title" className="scroll-mt-20 bg-brand-50 py-20 sm:py-24">
      <div className={container}>
        <SectionHeading
          id="organs-title"
          eyebrow={t.organs.eyebrow}
          title={t.organs.title}
          subtitle={t.organs.subtitle}
          isMm={isMm}
        />

        {/* Flex-wrap so an unfinished last row stays centred at every width */}
        <ul data-reveal-group data-stagger="0.04" className="mt-14 flex flex-wrap justify-center gap-3 sm:gap-4">
          {CORE_ORGANS.map(([key, img]) => (
            <li
              key={key}
              data-reveal-child
              className="min-w-0 shrink-0 grow-0 basis-[calc((100%-1.5rem)/3)] sm:basis-[calc((100%-3rem)/4)] md:basis-[calc((100%-4rem)/5)] lg:basis-[calc((100%-6rem)/7)]"
            >
              <div className="group flex h-full flex-col items-center rounded-2xl border border-line bg-white px-2 py-4 text-center transition-[border-color,box-shadow] duration-300 hover:border-brand-200 hover:shadow-[0_18px_36px_-28px_rgba(15,45,34,0.5)] sm:py-5">
                <img
                  src={img}
                  alt=""
                  width="96"
                  height="96"
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-16 object-contain transition-transform duration-300 group-hover:scale-105 sm:h-20 sm:w-20"
                />
                {/* Long Burmese names have no spaces; let them wrap inside the tile */}
                <span
                  className={`mt-2.5 max-w-full font-semibold leading-tight text-ink [overflow-wrap:anywhere] ${
                    isMm ? "text-[0.85rem]" : "text-[0.95rem]"
                  }`}
                >
                  {t.organs.names[key]}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <ul data-reveal-group className="mx-auto mt-4 grid max-w-2xl gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4">
          {genderOrgans.map((organ) => {
            const Icon = organ.Icon;
            return (
              <li key={organ.key} data-reveal-child className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 sm:p-5">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${organ.tint}`}>
                  <Icon size={24} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-muted">{organ.label}</span>
                  <span className="block text-lg font-bold text-ink">{organ.names.join(isMm ? "၊ " : " · ")}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
