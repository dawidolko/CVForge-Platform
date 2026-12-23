/* Root layout of the pl pages. */
import { Document } from '../shell';

export { rootMetadata as metadata, rootViewport as viewport } from '../shell';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document lang="pl">{children}</Document>;
}
