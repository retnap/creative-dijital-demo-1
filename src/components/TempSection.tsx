import { services, tempSection } from "@/content/site";
import s from "./TempSection.module.css";

/** GEÇİCİ: kamera sahnesinden çıkışı görmek için. Gerçek bölüm gelince sil (site.ts → tempSection). */
export default function TempSection() {
  return (
    <section className={s.section} aria-labelledby="temp-title">
      <h2 id="temp-title" className={s.title}>{tempSection.title}</h2>
      <ul className={s.list}>
        {services.items.map((item) => (
          <li key={item.title}>{item.title}</li>
        ))}
      </ul>
    </section>
  );
}
