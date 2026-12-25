import { useState } from "react";
import { isAnits, validCollegeEmail } from "./college";

const anits = "Anil Neerukonda Institute of Technology and Sciences (ANITS)";
const branches = [
  "Chemical Engineering",
  "Civil Engineering",
  "Computer Science and Engineering (CSE)",
  "CSE – Artificial Intelligence and Machine Learning (CSM)",
  "CSE – Data Science (CSD)",
  "Electrical and Electronics Engineering (EEE)",
  "Electronics and Communication Engineering (ECE)",
  "Information Technology (IT)",
  "Mechanical Engineering (ME)",
  "M.Tech – Control Systems",
  "M.Tech – CSE (Data Science)",
  "M.Tech – VLSI and Embedded Systems",
  "M.Tech – Machine Design",
  "Artificial Intelligence and Data Science",
  "Cyber Security",
  "Electronics and Instrumentation Engineering",
  "Automobile Engineering",
  "Aerospace Engineering",
  "Biotechnology",
  "Robotics and Automation",
  "Mechatronics",
  "MBA",
  "MCA",
  "BBA",
  "BCA",
  "B.Sc",
  "B.Com",
];
const years = [
  "1st year",
  "2nd year",
  "3rd year",
  "4th year",
  "Postgraduate",
  "Other",
];
type Fields = Record<string, string>;
export function ParticipantForm({
  defaults: p,
  save,
}: {
  defaults: Fields;
  save: (v: Fields) => void;
}) {
  const [college, setCollege] = useState(
    !p.college ? "" : isAnits(p.college) ? anits : "other",
  );
  const [branch, setBranch] = useState(
    !p.branch ? "" : branches.includes(p.branch) ? p.branch : "other",
  );
  const [error, setError] = useState("");
  return (
    <form
      className="panel fields participant-form"
      onChange={() => setError("")}
      onSubmit={(ev) => {
        ev.preventDefault();
        const form = new FormData(ev.currentTarget);
        const field = (key: string) => String(form.get(key) ?? "").trim();
        const v = {
          name: field("name"),
          college: college === "other" ? field("otherCollege") : college,
          email: field("email").toLowerCase(),
          mobile: field("mobile"),
          branch: branch === "other" ? field("otherBranch") : branch,
          year: field("year"),
        };
        if (Object.values(v).some((x) => !x))
          return setError("Complete all participant details.");
        if (college === "other" && isAnits(v.college))
          return setError("Select ANITS from the College list.");
        if (!validCollegeEmail(v.college, v.email))
          return setError(
            college === anits
              ? "Use your college email ending in @anits.edu.in."
              : "Enter a valid college email address.",
          );
        if (!/^\d{10}$/.test(v.mobile))
          return setError("Enter a 10-digit mobile number.");
        save(v);
      }}
    >
      <div>
        <label>
          Full name
          <input
            name="name"
            required
            maxLength={254}
            autoComplete="name"
            defaultValue={p.name}
          />
        </label>
      </div>
      <div className="wide">
        <label>
          College
          <select
            name="college"
            required
            value={college}
            onChange={(ev) => setCollege(ev.target.value)}
          >
            <option value="">Select college</option>
            <option value={anits}>
              ANITS – Anil Neerukonda Institute of Technology and Sciences
            </option>
            <option value="other">Other College</option>
          </select>
        </label>
      </div>
      {college === "other" && (
        <div className="wide">
          <label>
            Enter college name
            <input
              name="otherCollege"
              required
              maxLength={254}
              defaultValue={isAnits(p.college) ? "" : p.college}
              placeholder="Full college name"
            />
          </label>
        </div>
      )}
      <div>
        <label>
          College email
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={254}
            defaultValue={p.email}
            placeholder={
              college === anits ? "student@anits.edu.in" : "Your college email"
            }
          />
        </label>
      </div>
      <div>
        <label>
          Mobile number
          <input
            type="tel"
            name="mobile"
            required
            maxLength={10}
            inputMode="numeric"
            autoComplete="tel"
            defaultValue={p.mobile}
            placeholder="10 digits"
          />
        </label>
      </div>
      <div>
        <label>
          Branch
          <select
            name="branch"
            required
            value={branch}
            onChange={(ev) => setBranch(ev.target.value)}
          >
            <option value="">Select branch</option>
            {branches.map((b) => (
              <option key={b}>{b}</option>
            ))}
            <option value="other">Other branch</option>
          </select>
        </label>
      </div>
      <div>
        <label>
          Academic year
          <select name="year" required defaultValue={p.year}>
            <option value="">Select year</option>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>
      {branch === "other" && (
        <div className="wide">
          <label>
            Enter branch name
            <input
              name="otherBranch"
              required
              maxLength={254}
              defaultValue={branches.includes(p.branch) ? "" : p.branch}
            />
          </label>
        </div>
      )}
      {error && (
        <p className="wide" role="alert">
          {error}
        </p>
      )}
      <button className="button" type="submit">
        Continue
      </button>
    </form>
  );
}
