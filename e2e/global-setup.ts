import { rmSync } from "node:fs";

/** Every run starts from an empty database and an empty outbox. */
export default function globalSetup() {
  rmSync(".data/e2e", { recursive: true, force: true });
  rmSync(".data/e2e-outbox.jsonl", { force: true });
}
