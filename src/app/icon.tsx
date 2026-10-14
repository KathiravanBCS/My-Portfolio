import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { person } from "@/config";

export const dynamic = "force-static";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
  const photo = await readFile(join(process.cwd(), "public", person.avatar));

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        borderRadius: 12,
      }}
    >
      <img
        src={`data:image/jpeg;base64,${photo.toString("base64")}`}
        alt={person.name}
        width={192}
        height={128}
        style={{ position: "absolute", left: -64, top: -6 }}
      />
    </div>,
    size,
  );
}
