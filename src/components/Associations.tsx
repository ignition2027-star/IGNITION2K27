import Link from "next/link";
import type { Category, Contest } from "../data/demo";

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

const chapters: Record<string, { marks: number[]; title?: string }> = {
  "club-u-too-can": { marks: [1] },
  "club-society-of-automotive-engineering": { marks: [5] },
  "club-instution-of-engineers": {
    marks: [8],
    title: "Institution of Engineers",
  },
  "club-enterpreneurship-development-club": {
    marks: [6],
    title: "Entrepreneurship Development Club",
  },
  "club-institute-innovation-council": { marks: [7] },
  "club-cyborg-eyantra": { marks: [2, 0], title: "Cyborg & e-Yantra" },
  "club-indian-society-of-heating-refrigerating-and-airconditioning-engineers":
    { marks: [3], title: "ISHRAE" },
};

export function ClubCards({
  categories,
  events,
}: {
  categories: Category[];
  events: Contest[];
}) {
  return (
    <div className="club-grid">
      {categories.map((category) => {
        const chapter = chapters[category.id];
        const titles = events
          .filter((event) => event.category === category.id)
          .map((event) => event.name);
        return (
          <Link
            key={category.id}
            href={"/events/" + category.id}
            className="club-card"
          >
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
            <h3>{chapter?.title || category.name}</h3>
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
