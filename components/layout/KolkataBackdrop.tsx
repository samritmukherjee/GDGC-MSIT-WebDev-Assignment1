interface BackdropVignette {
  src: string;
  top: string;
  left?: string;
  right?: string;
  width: string;
  rotate: string;
  opacity: number;
}

const BG_VIGNETTES: readonly BackdropVignette[] = [
  { src: "/images/stickers/krishnachura.png", top: "3%", left: "2%", width: "clamp(120px, 14vw, 210px)", rotate: "-8deg", opacity: 0.16 },
  { src: "/images/stickers/taxi.png", top: "10%", right: "2%", width: "clamp(140px, 15vw, 230px)", rotate: "6deg", opacity: 0.14 },
  { src: "/images/stickers/bridge.png", top: "21%", left: "3%", width: "clamp(160px, 18vw, 270px)", rotate: "-3deg", opacity: 0.11 },
  { src: "/images/stickers/cathedral.png", top: "31%", right: "3%", width: "clamp(130px, 13vw, 200px)", rotate: "5deg", opacity: 0.12 },
  { src: "/images/stickers/rickshaw.png", top: "43%", left: "2%", width: "clamp(125px, 13vw, 195px)", rotate: "-6deg", opacity: 0.13 },
  { src: "/images/stickers/victoria.png", top: "53%", right: "2%", width: "clamp(155px, 17vw, 250px)", rotate: "4deg", opacity: 0.12 },
  { src: "/images/stickers/dakshineswar.png", top: "64%", left: "3%", width: "clamp(145px, 16vw, 235px)", rotate: "-4deg", opacity: 0.12 },
  { src: "/images/stickers/tram.png", top: "75%", right: "3%", width: "clamp(155px, 17vw, 255px)", rotate: "3deg", opacity: 0.12 },
  { src: "/images/stickers/krishnachura.png", top: "85%", left: "2%", width: "clamp(120px, 13vw, 195px)", rotate: "10deg", opacity: 0.13 },
  { src: "/images/stickers/taxi.png", top: "93%", right: "4%", width: "clamp(135px, 14vw, 215px)", rotate: "-5deg", opacity: 0.12 },
];

export default function KolkataBackdrop()
 {
    return (
        <div className="kolkata-bg-vignettes" aria-hidden="true">
            {BG_VIGNETTES.map((vignette, index) => (
                <img
                    key={`${vignette.src}-${index}`}
                    src={vignette.src}
                    alt=""
                    loading="lazy"
                    className="kolkata-bg-sticker"
                    style={{
                        top: vignette.top,
                        left: vignette.left,
                        right: vignette.right,
                        width: vignette.width,
                        transform: `rotate(${vignette.rotate})`,
                        opacity: vignette.opacity,
                    }}
                />
            ))}
        </div>
    );
 }
