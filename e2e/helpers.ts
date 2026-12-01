import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";

export const ADMIN = "admin@yuconfig.test";

/** Latest sign-in link sent to `email`, read from the test outbox. */
export async function latestLink(email: string): Promise<string> {
  let link: string | undefined;
  await expect
    .poll(() => {
      try {
        const lines = readFileSync(".data/e2e-outbox.jsonl", "utf8").trim().split("\n");
        link = lines
          .map((l) => JSON.parse(l))
          .filter((m) => m.to === email)
          .at(-1)?.link;
      } catch {
        link = undefined;
      }
      return link;
    })
    .toBeTruthy();
  return link!;
}

export async function signIn(page: Page, email: string) {
  await page.goto("/admin/login");
  await page.getByLabel("La tua email").fill(email);
  await page.getByRole("button", { name: "Mandami il link" }).click();
  await expect(page.getByText("Controlla la posta")).toBeVisible();
  await page.goto(await latestLink(email));
  await page.getByRole("button", { name: "Entra nel pannello" }).click();
  await page.waitForURL("**/admin");
}
