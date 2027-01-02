import { Expand, Mic } from "lucide-react";
import poster768 from "../../public/event-thumbnails/unscripted-panelists-768.webp";
import poster1490 from "../../public/event-thumbnails/unscripted-panelists-1490.webp";

const panelists = [
  {
    name: "Palivela Sai Vamsi",
    role: "Founder & Creative Director",
    about: "Out D Box Agency, DFilmer’s Studios Pvt. Ltd.",
  },
  {
    name: "Gandreddi Shiva Prasad",
    role: "Founder",
    about: "BeinCareer",
  },
  {
    name: "Choppa Varaha Venkatesh",
    role: "Co-Founder & CEO",
    about: "BeinCareer",
  },
  {
    name: "Potnuru Yajushanjali",
    role: "Startup Founder",
    about:
      "2026 Computer Science graduate, developing her venture at the Venture Development Centre (VDC)",
  },
];

/** The UNSCRIPTED ’27 panel: the poster and the same details as text. */
export function Panelists() {
  return (
    <div className="info-card panel-card">
      <h2>
        <Mic size={20} aria-hidden="true" />
        Meet our panelists
      </h2>
      <p>
        Four founders talk live about how they started, the problems they ran
        into and what they learned. Bring your questions for the open Q&amp;A.
      </p>
      <div className="panel-grid">
        <a
          className="panel-poster"
          href={poster1490.src}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="event-art">
            <img
              loading="lazy"
              decoding="async"
              width={poster1490.width}
              height={poster1490.height}
              src={poster1490.src}
              srcSet={poster768.src + " 768w, " + poster1490.src + " 1490w"}
              sizes="(max-width: 800px) 90vw, 50vw"
              alt="UNSCRIPTED ’27 poster with the four panelists"
            />
          </span>
          <span className="panel-open">
            <Expand size={16} aria-hidden="true" />
            View full poster
          </span>
        </a>
        <ul className="panel-list">
          {panelists.map((x) => (
            <li key={x.name}>
              <h3>{x.name}</h3>
              <strong>{x.role}</strong>
              <span>{x.about}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
