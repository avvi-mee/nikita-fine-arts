// Fixed wording that has no field in site.json. Names, prices and timings are filled in from settings.
import { formatPrice } from "./format";
import type { Settings } from "./types";

export const firstName = (s: Settings) => s.artist_name.trim().split(/\s+/)[0] || s.site_name;

export const PROCESS_STEPS = [
  { title: "Sketch", body: "Ideas are explored in quick sketches until the composition feels right." },
  { title: "Detail", body: "Form, colour and texture are built up slowly, layer by layer." },
  { title: "Finish", body: "Final touches go in, and the work is signed and ready for its new home." },
];

export const COMMISSION_STEPS = [
  { title: "Share your idea", body: "Tell what you would like made, the size, and send any reference photos." },
  { title: "Approve the sketch", body: "You see a sketch first, so the composition is agreed before the final work begins." },
  { title: "Receive your original", body: "The finished artwork is made by hand and delivered to you." },
];

export const startingPrice = (s: Settings) =>
  s.commission_starting_price ? formatPrice(s.commission_starting_price) : "On request";

export const deliveryTime = (s: Settings) => s.commission_delivery_time || "Agreed with you";

export const commissionFaq = (s: Settings) => [
  {
    q: "How much does a commission cost?",
    a: s.commission_starting_price
      ? `Commissions start at ${formatPrice(s.commission_starting_price)}. The final price depends on size and detail, and is agreed before any work starts.`
      : `It depends on the size, medium and detail. ${firstName(s)} will give you a clear price on WhatsApp before any work starts.`,
  },
  {
    q: "How long does it take?",
    a: s.commission_delivery_time
      ? `Usually ${s.commission_delivery_time} from the approved sketch. Ask if you have a date in mind.`
      : `It depends on the piece. You agree a date with ${firstName(s)} before work begins.`,
  },
  {
    q: "What kind of reference photo works best?",
    a: "A sharp, well-lit photo. Several photos from different angles help for portraits and objects.",
  },
  {
    q: "How do I book?",
    a: `Tap "Book a commission", add your name, city and idea, and continue on WhatsApp. ${firstName(s)} replies personally to confirm the details.`,
  },
  {
    q: "Do I pay on this website?",
    a: `No. There is no payment on this website. Price, payment and delivery are agreed with ${firstName(s)} directly on WhatsApp.`,
  },
];

export const trustPoints = (s: Settings) => [
  {
    title: "A trained artist",
    body: `${s.artist_name} holds a Bachelor of Visual Arts (BVA) and works across painting, still life, design and printmaking.`,
  },
  {
    title: "Made by hand",
    body: `Every piece in the gallery is made by hand by ${firstName(s)}, one at a time.`,
  },
  {
    title: "Talk to the artist",
    body: `Bookings go straight to ${firstName(s)} on WhatsApp. No middlemen, and no payment on this website.`,
  },
];
