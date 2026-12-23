import { HomePage, homeMetadata } from "@/components/home-page";
import { marigold } from "@/content/homes";

export const metadata = homeMetadata(marigold);

export default function Page() {
  return <HomePage home={marigold} />;
}
