import { portfolio } from "@/data/portfolio";
import { PixelPlanet } from "./PixelSprite";

type Step = {
  kind: string;
  place: string;
  role: string;
  year: string;
  note: string;
  placePh: string;
  rolePh: string;
};

/** Jalur orbit zigzag: pendidikan lalu pengalaman. */
export function OrbitSection() {
  const D = portfolio;

  const steps: Step[] = [
    ...(D.pendidikan || []).map((x) => ({
      kind: "PENDIDIKAN",
      place: x.tempat,
      role: x.jurusan,
      year: x.tahun,
      note: x.keterangan,
      placePh: "[Nama sekolah]",
      rolePh: "[Jurusan]",
    })),
    ...(D.pengalaman || []).map((x) => ({
      kind: "PENGALAMAN",
      place: x.tempat,
      role: x.posisi,
      year: x.tahun,
      note: x.keterangan,
      placePh: "[Organisasi atau perusahaan]",
      rolePh: "[Posisi]",
    })),
  ];

  return (
    <section className="sec" id="jalur">
      <div className="wrap">
        <h2 className="title">Jalur orbit</h2>
        <p className="sub">Pendidikan dan pengalaman</p>
        <div className="orbit" id="orbitbox">
          <div className="path">
            <i id="pathfill" />
          </div>
          <ol id="orbit">
            {steps.map((s, i) => (
              <li key={i}>
                <PixelPlanet n={i} />
                <div className="px">
                  <p className="kind">{s.kind}</p>
                  <h3 className={s.place ? undefined : "ph"}>
                    {s.place || s.placePh}
                  </h3>
                  <p className={s.role ? undefined : "ph"}>
                    {s.role || s.rolePh}
                  </p>
                  <p className={`year${s.year ? "" : " ph"}`}>
                    {s.year || "[tahun]"}
                  </p>
                  <p className={`note${s.note ? "" : " ph"}`}>
                    {s.note || "[Keterangan singkat]"}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
