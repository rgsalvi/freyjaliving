import { HomePage, homeMetadata } from "@/components/home-page";
import { ensoVilla } from "@/content/homes";

export const metadata = homeMetadata(ensoVilla);

export default function Page() {
  return <HomePage home={ensoVilla} />;
}
