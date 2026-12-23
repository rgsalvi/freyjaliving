import { HomePage, homeMetadata } from "@/components/home-page";
import { apartment } from "@/content/homes";

export const metadata = homeMetadata(apartment);

export default function Page() {
  return <HomePage home={apartment} />;
}
