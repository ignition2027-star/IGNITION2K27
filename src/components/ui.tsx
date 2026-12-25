import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import Link from "next/link";
import { toPng } from "html-to-image";
import { QRCodeSVG } from "qrcode.react";
import type { Entry } from "../data/demo";
import { useFest } from "../stores/festival";
export const person = "name,email,mobile,college,branch,year";
const labels: Record<string, string> = {
  name: "Name",
  mobile: "Mobile number",
  college: "College / institution",
  year: "Academic year",
  confirm: "Confirm password",
  terms:
    "I agree to share these details with the festival organizers for registration",
  size: "Maximum team size (1 for solo, 0 for flexible teams)",
  limit: "Participant capacity (0 if unspecified)",
  fee: "Fee in ₹",
  paymentQr: "Payment QR · public PNG or JPEG, up to 150 KB",
  feeLabel: "Public fee description",
  alerts: "Show announcements",
  image: "Cover image URL",
  logo: "Festival logo URL",
  closed: "Close registration",
  hidden: "Hide from public",

  deadline: "Deadline (local time)",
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
            (!v[k] &&
              ![
                "time",
                "venue",
                "deadline",
                "event",
                "image",
                "paymentQr",
              ].includes(k)) ||
            (k === "email" && !z.email().safeParse(v[k]).success) ||
            (k === "confirm" && v.confirm !== v.password) ||
            (k === "mobile" && !/^\d{10}$/.test(v.mobile)) ||
            (["logo", "image"].includes(k) &&
              v[k] &&
              !/^(https:\/\/|\/[^/]|data:image\/)/.test(v[k]))
          )
            return setError(k, {
              message:
                k === "confirm" ? "Passwords must match" : "Check this field",
            });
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
          num = ["size", "fee", "limit"].includes(k);
        const props = {
          ...register(k),
          required:
            k === "terms" ||
            (!check &&
              !["time", "venue", "deadline", "image"].includes(k) &&
              !(options?.[k]?.[0]?.[0] === "")),
          maxLength: pass ? 80 : 1500,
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
              ) : check ? null : ["description", "rules", "message"].includes(
                  k,
                ) ? (
                <textarea {...props} />
              ) : (
                <input
                  {...props}
                  autoComplete="off"
                  minLength={pass && fields.includes("confirm") ? 8 : 1}
                  min={0}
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

export function Pass({ r, cert = false }: { r: Entry; cert?: boolean }) {
  const { m } = useFest(),
    e = m.events.find((x) => x.id === r.event);
  return (
    <article>
      <div className="ticket" id={"pass" + r.id}>
        <img width="180" src={m.settings.logo} alt="IGNITION 2K27" />
        <b>{cert ? r.certificate + " certificate" : "Digital pass"}</b>
        <h2>{r.name}</h2>
        <p>
          {e?.name} · {r.team || "Solo"} · {e?.day}
        </p>
        <strong>{r.id}</strong>
        {!cert && <QRCodeSVG value={r.id} size={104} marginSize={3} />}
      </div>
      <button
        onClick={async () => {
          try {
            const a = document.createElement("a");
            a.download = r.id + ".png";
            a.href = await toPng(document.getElementById("pass" + r.id)!);
            a.click();
          } catch {
            window.print();
          }
        }}
      >
        Download {cert ? "certificate" : "pass"}
      </button>{" "}
      <button
        onClick={() => {
          document.getElementById("pass" + r.id)?.classList.add("printing");
          window.print();
          document.querySelector(".printing")?.classList.remove("printing");
        }}
      >
        Print
      </button>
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
export const Empty = () => <p role="status">No matching records yet.</p>;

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
