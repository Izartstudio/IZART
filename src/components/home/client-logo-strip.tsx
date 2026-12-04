import Image from "next/image";

// Optical sizes use the visible artwork, with extra height for compact marks.
const logos = [
  { src: "/assets/home/clients/haywards.svg", alt: "Haywards 5000", width: 64, height: 22 },
  { src: "/assets/home/clients/coindcx.svg", alt: "CoinDCX", width: 80, height: 15 },
  { src: "/assets/home/clients/obellet.svg", alt: "Obeetee Carpets", width: 80, height: 15 },
  { src: "/assets/home/clients/router.svg", alt: "Router", width: 72, height: 25 },
  { src: "/assets/home/clients/hims.svg", alt: "Hims", width: 60, height: 21 },
  { src: "/assets/home/clients/budweiser.svg", alt: "Budweiser", width: 78, height: 26 },
  { src: "/assets/home/clients/simba.svg", alt: "Simba", width: 74, height: 21 },
  { src: "/assets/home/clients/phantom.svg", alt: "Phantom Neuro", width: 80, height: 18 },
  { src: "/assets/home/clients/10x10.svg", alt: "10x10 Booths", width: 70, height: 24 },
  { src: "/assets/home/clients/benicio.svg", alt: "Benicio", width: 80, height: 11 },
  { src: "/assets/home/clients/cellino.svg", alt: "Cellino", width: 68, height: 30 },
  { src: "/assets/home/clients/exfinity.svg", alt: "Exfinity", width: 80, height: 18 },
  { src: "/assets/home/clients/gsf.svg", alt: "GSF", width: 66, height: 22 },
  { src: "/assets/home/clients/hul.svg", alt: "Hindustan Unilever", width: 82, height: 28 },
  { src: "/assets/home/clients/ibm.svg", alt: "IBM", width: 60, height: 23 },
  { src: "/assets/home/clients/jsw.svg", alt: "JSW", width: 66, height: 30 },
  { src: "/assets/home/clients/knorr.svg", alt: "Knorr", width: 70, height: 19 },
  { src: "/assets/home/clients/lilbud.svg", alt: "Lilbud", width: 74, height: 26 },
  { src: "/assets/home/clients/lumikai.svg", alt: "Lumikai", width: 74, height: 22 },
  { src: "/assets/home/clients/plum.svg", alt: "Plum", width: 62, height: 19 },
  { src: "/assets/home/clients/rrxco.svg", alt: "RRxCo.", width: 80, height: 15 },
  { src: "/assets/home/clients/sixdegrees.svg", alt: "Six Degrees", width: 52, height: 31 },
  { src: "/assets/home/clients/taj.svg", alt: "Taj", width: 34, height: 30 },
  { src: "/assets/home/clients/tarc.svg", alt: "TARC", width: 78, height: 28 },
  { src: "/assets/home/clients/wildstone.svg", alt: "Wild Stone", width: 66, height: 24 },
] as const;

export function ClientLogoStrip() {
  return <div className="about-stats__logo-frame">
    <div className="about-stats__logos" role="region" aria-label="Selected clients" tabIndex={0}>
      <div className="about-stats__logo-track">
        <LogoGroup />
        <LogoGroup duplicate />
      </div>
    </div>
  </div>;
}

function LogoGroup({ duplicate = false }: { duplicate?: boolean }) {
  return <div className="about-stats__logo-group" aria-hidden={duplicate || undefined}>
    {logos.map(logo => <span className="about-stats__logo" key={logo.src}>
      <Image loading="eager" src={logo.src} alt={duplicate ? "" : logo.alt} width={logo.width} height={logo.height} style={{ width: `${logo.width / 16}rem`, height: "auto", maxWidth: "100%", maxHeight: "none" }} />
    </span>)}
  </div>;
}
