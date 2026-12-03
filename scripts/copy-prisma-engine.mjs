
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

const source = path.join(
  process.cwd(),
  "src/generated/prisma/libquery_engine-rhel-openssl-3.0.x.so.node"
);

const destinationDir = path.join(
  process.cwd(),
  ".next/server/chunks"
);

await mkdir(destinationDir, { recursive: true });

await copyFile(
  source,
  path.join(destinationDir, "libquery_engine-rhel-openssl-3.0.x.so.node")
);

console.log("Prisma Linux Query Engine copied successfully.");
