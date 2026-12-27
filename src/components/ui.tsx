import { type CSSProperties, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { toPng } from "html-to-image";
import { QRCodeSVG } from "qrcode.react";
import { isValid, passLink, type PassEntry } from "./passes";
import { eventCover, retryCover } from "./catalogUtils";
import { usePosterHue } from "./posterHue";
import { useFest } from "../stores/festival";
export const person = "name,email,mobile,college,branch,year";
const optional = [
  "time",
  "venue",
  "deadline",
  "event",
  "image",
  "paymentQr",
  "coordinators",
  "mode",
  "prize",
];
const hints: Record<string, string> = {
  email: "Enter a valid email address",
  mobile: "Enter a 10-digit mobile number",
  confirm: "Passwords must match",
  logo: "Use an https:// link or a path starting with /",
  image: "Use an https:// link or a path starting with /",
};
const labels: Record<string, string> = {
  name: "Name",
  email: "Email",
  branch: "Branch",
  mobile: "Mobile number",
  college: "College / institution",
  year: "Academic year",
  password: "Password",
  confirm: "Confirm password",
  message: "Message",
  category: "Club / category",
  description: "Description",
  rules: "Rules",
  day: "Date (for example 07 Jan 2027)",
  time: "Start time",
  venue: "Venue",
  mode: "Mode (OFFLINE, ONLINE or HYBRID)",
  prize: "Prize",
  role: "Role",
  inactive: "Inactive",
  round: "Round",
  score: "Score",
  winner: "Result",
  terms:
    "I agree to share these details with the festival organizers for registration",
  min: "Minimum team size, counting the leader (1 if one person can enter alone)",
  size: "Maximum team size (1 for solo, 0 for flexible teams)",
  limit: "Participant capacity (0 if unspecified)",
  fee: "Fee in ₹",
  coordinators: "Public event contacts · one per line: Name · 10-digit mobile",
  paymentQr: "Payment QR · public PNG or JPEG, up to 150 KB",
  feeLabel: "Public fee description",
  alerts: "Show announcements",
  image: "Cover image URL",
  logo: "Festival logo URL",
  closed: "Close registration",
  hidden: "Hide from public",

  deadline: "Deadline (IST)",
  event: "Assigned event",
};
export type Fields = Record<string, string>;
export function Form({
  fields,
  defaults = {},
  options = {},
  submit,
  save,
}: {
  fields: string;
  defaults?: object;
  options?: Record<string, string[][]>;
  submit: string;
  save: (v: Fields) => void | Promise<void>;
}) {
  const {
    register,
    setValue,
    clearErrors,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Fields>({ defaultValues: defaults as Fields });
  const qr = useWatch({
    control,
    name: "paymentQr",
    disabled: !fields.includes("paymentQr"),
  });
  const password = useWatch({
    control,
    name: "password",
    disabled: !fields.includes("confirm"),
  });
  const [show, toggle] = useState(false);
  return (
    <form
      className="panel fields"
      onSubmit={handleSubmit(async (v) => {
        for (const k of fields.split(",")) {
          if (typeof v[k] !== "string") continue;
          if (!["password", "confirm", "current"].includes(k))
            v[k] = v[k].trim();
          if (
            (!v[k] && !optional.includes(k)) ||
            (k === "email" && !z.email().safeParse(v[k]).success) ||
            (k === "confirm" && v.confirm !== v.password) ||
            (k === "mobile" && !/^\d{10}$/.test(v.mobile)) ||
            (["logo", "image"].includes(k) &&
              v[k] &&
              !/^(https:\/\/|\/[^/]|data:image\/)/.test(v[k]))
          )
            return setError(
              k,
              {
                message:
                  v[k] || k === "confirm" ? hints[k] : "Fill in this field",
              },
              // The field may be far above the button on a phone.
              { shouldFocus: true },
            );
        }
        await save(v);
      })}
    >
      {fields.split(",").map((k) => {
        if (k === "paymentQr")
          return (
            <div key={k}>
              <label>
                {labels[k]}
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={async (ev) => {
                    const file = ev.target.files?.[0];
                    if (!file) return;
                    ev.target.value = "";
                    if (
                      file.size > 150000 ||
                      !["image/png", "image/jpeg"].includes(file.type)
                    )
                      return setError(k, {
                        message: "Choose a PNG or JPEG under 150 KB",
                      });
                    const reader = new FileReader();
                    reader.onload = () => {
                      setValue(k, String(reader.result));
                      clearErrors(k);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {qr && (
                <>
                  <img width="160" src={qr} alt="Current payment QR" />
                  <button type="button" onClick={() => setValue(k, "")}>
                    Remove QR
                  </button>
                </>
              )}
              {errors[k] && <small role="alert">{errors[k]?.message}</small>}
            </div>
          );
        const check = [
            "terms",
            "remember",
            "closed",
            "hidden",
            "inactive",
            "results",
            "alerts",
          ].includes(k),
          pass = ["password", "confirm", "current"].includes(k),
          num = ["min", "size", "fee", "limit"].includes(k);
        const props = {
          ...register(k),
          required:
            k === "terms" ||
            (!check &&
              (k === "event" || !optional.includes(k)) &&
              !(options?.[k]?.[0]?.[0] === "")),
          maxLength: pass ? 80 : fields === person ? 254 : 1500,
        };
        return (
          <div key={k}>
            <label>
              {check && <input {...props} type="checkbox" />} {labels[k] || k}
              {options?.[k] ? (
                <select {...props}>
                  {options[k].map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              ) : check ? null : [
                  "description",
                  "rules",
                  "message",
                  "coordinators",
                ].includes(k) ? (
                <textarea {...props} />
              ) : (
                <input
                  {...props}
                  autoComplete={
                    k === "email"
                      ? "email"
                      : k === "password"
                        ? fields.includes("confirm")
                          ? "new-password"
                          : "current-password"
                        : k === "mobile"
                          ? "tel"
                          : k === "name" && fields === person
                            ? "name"
                            : "off"
                  }
                  minLength={pass && fields.includes("confirm") ? 8 : 1}
                  min={0}
                  // Saved deadlines include seconds, which the default step rejects.
                  step={k === "deadline" ? 1 : undefined}
                  max={num ? 100000 : undefined}
                  type={
                    pass && !show
                      ? "password"
                      : num
                        ? "number"
                        : k === "deadline"
                          ? "datetime-local"
                          : ["time", "email"].includes(k)
                            ? k
                            : "text"
                  }
                  placeholder={
                    pass ? "Password" : k === "mobile" ? "10 digits" : ""
                  }
                />
              )}
            </label>
            {k === "password" && (
              <>
                <button type="button" onClick={() => toggle(!show)}>
                  {show ? "Hide" : "Show"} password
                </button>
                {fields.includes("confirm") && (
                  <meter
                    aria-label="Password strength"
                    max={14}
                    value={password?.length || 0}
                  />
                )}
              </>
            )}
            {errors[k] && <small role="alert">{errors[k]?.message}</small>}
          </div>
        );
      })}
      <button className="button" disabled={isSubmitting}>
        {isSubmitting ? "Working…" : submit}
      </button>
    </form>
  );
}

export function Pass({
  r,
  cert = false,
  link,
  onRemove,
}: {
  r: PassEntry;
  cert?: boolean;
  link?: string;
  onRemove?: () => void;
}) {
  const { m } = useFest(),
    e = m.events.find((x) => x.id === r.event),
    [note, N] = useState("");
  const cover = e && eventCover(e, 768),
    hue = usePosterHue(cover);
  const state =
    r.status === "Cancelled"
      ? "Cancelled"
      : isValid(r)
        ? r.attendance
          ? "Checked in"
          : "Confirmed"
        : r.amount
          ? "Payment check pending"
          : "Pending";
  return (
    <article className="pass-card">
      <div
        className="ticket"
        id={"pass" + r.id}
        style={{ "--hue": hue } as CSSProperties}
        data-state={state}
      >
        <div className="ticket-main">
          {e && (
            <img
              className="ticket-cover"
              src={cover}
              alt=""
              width="768"
              height="432"
              onError={(ev) => retryCover(ev.currentTarget, e, 768)}
            />
          )}
          <div className="ticket-details">
            <img
              className="ticket-logo"
              src={m.settings.logo}
              alt="IGNITION 2K27"
            />
            <h2>{e?.name || "Event"}</h2>
            <p className="pass-name">{r.name}</p>
            {(r.team || r.members.length > 0) && (
              <p>
                {[r.team && "Team " + r.team, ...(cert ? [] : r.members)]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            <dl>
              {[
                ["Date", e?.day],
                ["Time", e?.time],
                ["Venue", e?.venue],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v || "TBA"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="ticket-stub">
          <b>
            {cert ? r.certificate : "Digital"}{" "}
            <span>{cert ? "certificate" : "pass"}</span>
          </b>
          {!cert && r.status !== "Cancelled" && (
            <QRCodeSVG
              value={r.id}
              size={148}
              marginSize={1}
              bgColor="#fbf6ec"
            />
          )}
          <strong>{r.id}</strong>
          {!cert && (
            <span className="pass-state" data-state={state}>
              {state}
            </span>
          )}
        </div>
      </div>
      <div className="pass-actions">
        <button
          onClick={async () => {
            try {
              const a = document.createElement("a");
              a.download = r.id + ".png";
              const save = () =>
                toPng(document.getElementById("pass" + r.id)!, {
                  pixelRatio: 2,
                  style: { margin: "0" },
                });
              // Safari can leave the poster out of the first image it makes.
              if (navigator.vendor.startsWith("Apple")) await save();
              a.href = await save();
              a.click();
            } catch {
              window.print();
            }
          }}
        >
          Download {cert ? "certificate" : "pass"}
        </button>
        <button
          onClick={() => {
            document.getElementById("pass" + r.id)?.classList.add("printing");
            window.print();
            document.querySelector(".printing")?.classList.remove("printing");
          }}
        >
          Print
        </button>
        {link && (
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(passLink(link));
                N("Link copied. Anyone with it can open this pass.");
              } catch {
                N(passLink(link));
              }
            }}
          >
            Copy pass link
          </button>
        )}
        {onRemove && <button onClick={onRemove}>Remove from device</button>}
      </div>
      {note && <p role="status">{note}</p>}
    </article>
  );
}
export const A = ({
  to,
  children,
}: {
  to: string;
  children: React.ReactNode;
}) => (
  <Link className="button" href={"/" + to}>
    {children}
  </Link>
);
export const Empty = () => (
  <p className="empty" role="status">
    No matching records yet.
  </p>
);

export function Filter({
  values,
  set,
  value,
  label,
}: {
  values: string[][];
  set: (s: string) => void;
  value: string;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      <option value="">All {label}</option>
      {values.map(([id, name]) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
}
