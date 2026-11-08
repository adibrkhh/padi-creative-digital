import { notFound } from 'next/navigation'

// F01 does not expose Payload's initial-account bootstrap. Wire RootPage only
// after F02 persistence and F04 authentication/authorization are approved.
export default function AdminPage() {
  notFound()
}
