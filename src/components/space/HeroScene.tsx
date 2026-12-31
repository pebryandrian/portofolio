import { BIG, FIRE, SUIT } from "./pixels";
import { PixelSprite } from "./PixelSprite";

const WELCOME = ["WELCOME TO", "MY PORTFOLIO"];

/** Adegan peluncuran roket di bagian paling atas halaman. */
export function HeroScene({ roleLine }: { roleLine: string }) {
  return (
    <section id="home" aria-label="Pembuka">
      <canvas className="layer" id="dusk" aria-hidden="true" />
      <div id="intro">
        <h1 id="hname">
          LET&apos;S <span>START</span>
        </h1>
        <p id="htag">Kenali pilotnya, jelajahi misinya</p>
        <p id="hrole">{roleLine}</p>
      </div>
      <div id="welcome" aria-label="Welcome to my portfolio">
        {WELCOME.map((line, li) => (
          <span className="line" key={li} aria-hidden="true">
            {line.split("").map((ch, ci) => (
              <span className="c" key={ci}>
                {ch === " " ? "\u00a0" : ch}
              </span>
            ))}
          </span>
        ))}
      </div>
      <canvas className="layer" id="ground" aria-hidden="true" />
      <div id="rocketbox" aria-hidden="true">
        <PixelSprite id="bigrocket" rows={BIG} />
        <PixelSprite id="flame" rows={FIRE[0]} />
      </div>
      <canvas className="cloud" id="cloudL" aria-hidden="true" />
      <canvas className="cloud" id="cloudR" aria-hidden="true" />
      <PixelSprite id="floater" rows={SUIT} />
      <p className="hint" id="hint">
        Scroll untuk meluncur ▲
      </p>
    </section>
  );
}
