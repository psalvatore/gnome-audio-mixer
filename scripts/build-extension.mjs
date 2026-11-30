import { build } from "esbuild";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";

const outputDirectory = "dist-extension";

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

await build({
  entryPoints: ["extension/extension.ts"],
  outfile: `${outputDirectory}/extension.js`,
  bundle: true,
  platform: "neutral",
  format: "esm",
  target: "es2022",
  external: ["gi://*", "resource://*"],
});

await cp("extension/metadata.json", `${outputDirectory}/metadata.json`);

await build({
  entryPoints: ["src/ipc-server.ts"],
  outfile: `${outputDirectory}/backend/ipc-server.js`,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
});

await writeFile(
  `${outputDirectory}/backend/package.json`,
  '{"type":"module"}\n',
);

await cp("icons/", `${outputDirectory}/icons/`, {
  recursive: true,
});

await cp("LICENSE", `${outputDirectory}/LICENSE`);

console.log("Extension built successfully");
