export function download(
  name: string,
  content: string,
  type = "text/plain;charset=utf-8",
) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
export const options = (names: string[]) => names.map((n) => [n, n]);
