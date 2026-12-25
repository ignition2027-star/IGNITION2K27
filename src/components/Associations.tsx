import Link from "next/link";
import type { Category, Contest } from "../data/demo";
import { useFest, useLive } from "../stores/festival";
import { available } from "./availability";
import { clubName } from "./catalogUtils";

// Source coordinates in the supplied 963 × 540 office bearers artwork.
const clubs = [
  ["IIT Bombay e-Yantra", 123, 168, 100],
  ["U Too Can", 247, 140, 100],
  ["ANITS Mechanical Robotics Club", 372, 168, 100],
  ["ISHRAE", 105, 291, 100],
  ["ANITS Mechanical Engineers Association", 255, 293, 158],
  ["SAE ANITS", 404, 291, 100],
  ["Entrepreneurship Development Club", 123, 414, 100],
  ["Institute Innovation Council", 248, 445, 100],
  ["Institution of Engineers (India)", 372, 414, 100],
] as const;

const labels = [
  "e-Yantra",
  "U Too Can",
  "Robotics Club",
  "ISHRAE",
  "AMEA",
  "SAE",
  "EDC",
  "IIC",
  "IE",
];

const chapters: Record<string, { marks: number[] }> = {
  "club-u-too-can": { marks: [1] },
  "club-society-of-automotive-engineering": { marks: [5] },
  "club-instution-of-engineers": { marks: [8] },
  "club-enterpreneurship-development-club": { marks: [6] },
  "club-institute-innovation-council": { marks: [7] },
  "club-cyborg-eyantra": { marks: [2, 0] },
  "club-indian-society-of-heating-refrigerating-and-airconditioning-engineers":
    { marks: [3] },
};

export function ClubMark({ category }: { category: Category }) {
  const chapter = chapters[category.id];
  return (
    <div className="chapter-art">
      {chapter ? (
        chapter.marks.map((index) => {
          const [label, x, y, size] = clubs[index];
          return (
            <Emblem
              key={label}
              label={label}
              box={`${x - size / 2} ${y - size / 2} ${size} ${size}`}
              className="chapter-mark"
            />
          );
        })
      ) : (
        <img className="chapter-mark" src={category.image} alt="" />
      )}
    </div>
  );
}

export function ClubCards({
  categories,
  events,
}: {
  categories: Category[];
  events: Contest[];
}) {
  const { m } = useFest(),
    live = useLive();
  return (
    <div className="club-grid">
      {categories.map((category) => {
        const list = events.filter((event) => event.category === category.id);
        const titles = list.map((event) => event.name);
        const open = live && list.filter((event) => available(event, m)).length;
        return (
          <Link
            key={category.id}
            href={"/events/" + category.id}
            className="club-card"
          >
            <ClubMark category={category} />
            {!!open && <span className="club-open">{open} open</span>}
            <h3>{clubName(category)}</h3>
            {titles.length ? (
              <ul>
                {titles.map((title, i) => (
                  <li key={i}>
                    {title === title.toUpperCase()
                      ? title
                          .toLowerCase()
                          .replace(/\b(cad|fifa)\b/g, (word) =>
                            word.toUpperCase(),
                          )
                      : title}
                  </li>
                ))}
              </ul>
            ) : (
              <p>{category.description}</p>
            )}
            <span>
              Explore {titles.length || ""}{" "}
              {titles.length === 1 ? "event" : "events"}{" "}
              <span aria-hidden="true">→</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

function Emblem({
  label,
  box,
  className,
}: {
  label: string;
  box: string;
  className: string;
}) {
  return (
    <svg
      className={className}
      viewBox={box}
      role="img"
      aria-label={label}
      overflow="hidden"
    >
      <image href="/branding/anits-associations.jpg" width="963" height="540" />
    </svg>
  );
}

export function AnitsLogo() {
  return (
    <Emblem
      label="ANITS Silver Jubilee"
      box="609 107 250 274"
      className="anits-seal"
    />
  );
}

export function Associations({ labeled = false } = {}) {
  return (
    <section className="associations" aria-labelledby="association-title">
      <h2 id="association-title">
        Mechanical Engineering Association, Chapters &amp; Clubs
      </h2>
      <ul>
        {clubs.map(([label, x, y, size], i) => (
          <li key={label} title={label}>
            <Emblem
              label={label}
              box={`${x - size / 2} ${y - size / 2} ${size} ${size}`}
              className="club-seal"
            />
            {labeled && <span>{labels[i]}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
