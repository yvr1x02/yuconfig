/** Server-side configuration, read lazily so builds work without secrets. */
export const env = {
  /** Public URL of the platform, used in emails and the "made with" credit. */
  appUrl: () => (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Root domain for client subdomains, e.g. "yuconfig.it" → mulino.yuconfig.it */
  rootDomain: () => process.env.ROOT_DOMAIN?.toLowerCase() ?? "localhost",
  platformAdmins: () =>
    new Set(
      (process.env.ADMIN_EMAILS ?? "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean),
    ),
  contactUrl: () => process.env.NEXT_PUBLIC_CONTACT_URL,
};

export const isPlatformAdmin = (email: string) => env.platformAdmins().has(email.trim().toLowerCase());

/** One-click demo access to the panel (demo sites can't be saved). Disable with DEMO_PANEL=off. */
export const demoPanelEnabled = () => process.env.DEMO_PANEL !== "off";
