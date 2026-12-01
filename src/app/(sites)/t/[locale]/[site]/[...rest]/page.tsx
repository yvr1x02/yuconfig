import { notFound } from "next/navigation";

/** Any other path on a client's site is a 404 with the site's own layout. */
export default function MissingPage() {
  notFound();
}
