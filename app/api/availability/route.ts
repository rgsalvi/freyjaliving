import type { NextRequest } from "next/server";
import { spaces } from "@/content/booking";
import { holdCookie } from "@/lib/hold-cookie";
import { site } from "@/content/site";
import { availability } from "@/lib/bookings";
import { dateErrors, todayInIndia } from "@/lib/stays";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const arrival = searchParams.get("arrival") ?? "";
  const departure = searchParams.get("departure") ?? "";
  const errors = dateErrors(arrival, departure, todayInIndia());
  if (site.status !== "booking" || Object.keys(errors).length) {
    return Response.json({ error: "Choose other dates." }, { status: 400 });
  }
  const options = spaces.filter(
    ({ home }) => home.slug === searchParams.get("home"),
  );
  try {
    const found = await availability(
      options,
      arrival,
      departure,
      request.cookies.get(holdCookie)?.value,
    );
    return Response.json(found, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Availability could not be read:", error);
    return Response.json({ error: "Try again later." }, { status: 500 });
  }
}
