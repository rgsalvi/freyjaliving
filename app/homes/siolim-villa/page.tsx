import { HomePage, homeMetadata } from "@/components/home-page";
import { villa } from "@/content/homes";

export const metadata = homeMetadata(villa);

export default function Page() {
  return <HomePage home={villa} />;
}
