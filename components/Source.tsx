import { ExternalIcon } from './icons'

/** A small icon after a fact that opens where it comes from. */
export function Source({ href }: { href: string }) {
  return (
    <a
      className="src"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title="Read the source"
      aria-label="Read the source (opens in a new tab)"
    >
      <ExternalIcon />
    </a>
  )
}
