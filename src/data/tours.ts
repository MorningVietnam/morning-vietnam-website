/**
 * tours.ts — Morning Vietnam tour data
 *
 * Core fields: slug, name, region, duration, price, tagline, description,
 *   highlights, included, hub, languages, comingSoon, image, itinerary
 *
 * Extended fields (tour-details redesign):
 *   gallery[]          — 4–6 photos { src, alt }
 *   priceUSD           — number, lowest option per person
 *   pitch              — PitchBlock | Record<string, PitchBlock> — S3 hook
 *   valueAnchor        — ValueAnchorBlock | Record<string, ValueAnchorBlock> | null — S4
 *   storytelling       — { headline, paragraphs[], pullImage } — S5 narrative
 *   elevationProfile[] — timeline points { time, label, elevation, icon, highlight }
 *   welcomePack        — { headline, subheading, intro, items[] } — S7
 *   seasonality        — { intro, months[], notes[] } — S9
 *   faqs[]             — { q, a }
 *
 * ── Mountain difficulty reference (Morning Vietnam's own chart, shared 2026-09-16) ──
 *   Source: Thế Anh's "Mountain Difficulty Rating Chart" infographic — the
 *   operator's own 5-tier classification of Vietnam's top-15 peaks by height.
 *   Use this to set `tripGrading.level` (1–5) / `tripGrading.label` on any
 *   trekking tour, rather than guessing from height or trail description —
 *   difficulty here does NOT track height 1:1 (Fansipan is the tallest peak
 *   on the list but only tier 2, thanks to its maintained trail/cable-car
 *   infrastructure; Putaleng, lower than Fansipan, is tier 4).
 *
 *   1. Basic (Easy)              — Lảo Thẩn 2,860m · Tà Xùa/Phu Sa Phìn 2,865m
 *   2. Advanced (Moderate)       — Fansipan 3,143m · Lùng Cúng ~2,813–2,913m
 *                                   (source graphic disagrees with itself) ·
 *                                   Tà Chì Nhù 2,979m · Tả Liên Sơn 2,996m
 *   3. Challenging (Hard)        — Ngũ Chỉ Sơn ~2,858–2,958m (source graphic
 *                                   disagrees with itself) · Nhìu Cồ San 2,955m
 *   4. Hard (Hard)                — Ky Quan San 3,046m · Khang Su Văn 3,012m ·
 *                                   Putaleng 3,049m
 *   5. Extremely Hard (Very Hard) — Pusilung 3,083m · Nam Kang Ho Tao 2,881m ·
 *                                   Pờ Ma Lung – Chung Nhía Vũ (combo route)
 *
 *   Status on this site: fansipan-3d2n / fansipan-trekking → tier 2 "Advanced".
 *   putaleng-3d2n → tier 4 "Hard" (relabeled 2026-09-16 from "Challenging",
 *   which was tier 3's name — level: 4 itself was already correct).
 *   putaleng-trekking (2D1N) → tier 4 "Hard" too (it gained its own
 *   tripGrading + gpxFile later; label was "Challenging", fixed 2026-10-12).
 *   It still has no safetyInfo / packingList block.
 *   hoang-lien-old-growth-forest-trek → day trek, not a ranked peak, so the
 *   chart doesn't apply directly; graded level 2 (see its tripGrading).
 */

// ── Types ──────────────────────────────────────────────────────────────────

export interface CompareRow      { metric: string; typical: string; us: string }
export interface FAQ             { q: string; a: string }
export interface GalleryItem     { src: string; alt: string }
export interface WelcomePackItem { icon: string; name: string; why: string }
export interface WelcomePack     { headline: string; subheading: string; intro: string; items: WelcomePackItem[] }
export interface SeasonMonth     { name: string; level: 'best' | 'good' | 'wet' }
export interface SeasonNote      { title: string; desc: string }
export interface Seasonality     { intro: string; months: SeasonMonth[]; notes: SeasonNote[] }
export interface UnlockStep      { num: number; title: string; desc: string }
export interface UnlockChallenge { sectionLabel: string; headline: string; intro: string; steps: UnlockStep[]; note: string; teaser: string }
export interface PaxTier         { min: number; max: number; price: number; priceVND: number; note?: string }
export interface DurationOption  { id: string; label: string; price: number | null; priceVND?: number | null; tagline: string; ctaLabel: string; ctaNote: string; waText: string; paxTiers?: PaxTier[] }
export interface ElevationPoint  { time: string; label: string; elevation: number; icon?: string; highlight?: boolean; durationOnly?: string; day?: number }
export interface TripInfoItem    { icon: string; label: string; value: string }
export interface ActivityCard    { day?: number; badges?: string[]; badge?: string; badgeLabel?: string; time: string; title: string; desc: string; highlight: boolean; durationOnly?: string }
export interface PitchBlock      { headline: string; paragraphs?: string[]; bullets?: string[]; closingLine?: string }
export interface ValueAnchorBlock { headline: string; paragraphs: string[]; compareTable: CompareRow[] }
export interface Storytelling    { headline: string; paragraphs: string[]; pullImage?: string }
export interface DayStats        { hours: string; distanceKm: number; up?: number; down?: number }
export interface DayMode         { type: 'bike' | 'trek' | 'walk' | 'drive' | 'fly' | 'boat'; label: string }
export interface ItineraryDay    { day: number; title: string; slots: string[]; stats?: DayStats; accommodation?: string; meals?: string; narrative?: string; route?: string; modes?: DayMode[]; images?: GalleryItem[] }
export interface JourneyPart     { label: string; from: number; to: number }

// ── Trekking-specific (optional — only rendered when present, e.g. tags includes "hiking") ──
export interface GradingCriterion { id: string; label: string; score: number; summary: string }
export interface TripGrading      { level: number; label: string; summary: string; criteria: GradingCriterion[] }
export interface RescueStep       { title: string; detail: string }
export interface SafetyInfo       { medicalAccessTime: string; phoneSignal?: string; guideRatio: string; commsNote?: string; insuranceNote: string; rescueSteps: RescueStep[] }
export interface PackingCategory  { icon: string; label: string; items: string[] }
export interface RouteMarker      { lat: number; lon: number; ele: number; label: string; desc: string }
export interface RouteMarkers     { start: RouteMarker; summit: RouteMarker; shelter: RouteMarker; end: RouteMarker }

export interface Tour {
  slug:              string;
  name:              string;
  region:            string;
  tags?:             string[];   // additional discovery tags for cross-listing, e.g. ["hiking"] —
                                  // does NOT replace `region` (which still drives the region badge on
                                  // tour cards/detail pages); purely additive filter reachability.
  duration:          string[];
  price:             string;
  tagline:           string;
  description:       string;
  highlights?:       string[];
  included?:         string[];
  hub:               string;
  languages:         string[];
  comingSoon:        boolean;
  image:             string;
  imagePosition?:    string;  // optional CSS object-position for the card thumbnail crop, e.g. "50% 90%"
  priceUSD?:         number | null;
  priceVND?:         number | null;   // lowest option, VNĐ (no formatting — display layer adds separator)
  hubUrl?:           string;
  cabinUpgrade?:     { labelOn: string; labelOff: string; surchargeVND: number; surchargeUSD: number; surchargeNote: string };
  discountPolicy?:   { rules: { label: string; value: string }[] };
  gallery?:          GalleryItem[];
  durationOptions?:  DurationOption[];
  selectorMode?:     'pickup-vehicle' | 'vehicle-only' | 'duration-tabs'; // default: pickup-vehicle when durationOptions present
  itinerary?:        ItineraryDay[];
  pitch?:            PitchBlock | Record<string, PitchBlock>;
  valueAnchor?:      ValueAnchorBlock | Record<string, ValueAnchorBlock> | null;
  storytelling?:     Storytelling;
  elevationProfile?: ElevationPoint[];
  elevationMax?:     number;
  panoramicImage?:   string;  // 3:1 ratio, 2400×800px min, placed after elevation chart
  activityCards?:    ActivityCard[];
  tripInfo?:         Record<string, TripInfoItem[]>;
  welcomePack?:      WelcomePack;
  seasonality?:      Seasonality;
  faqs?:             FAQ[];
  unlockChallenge?:  UnlockChallenge | null;
  upcomingDates?:    string[];   // ISO dates "YYYY-MM-DD" — past dates auto-hidden client-side
  upcomingDateNotes?: Record<string, string>;  // optional short note per ISO date, e.g. {"2026-12-30": "Celebrating the New Year in the mountain"}
  subtitle?:         string;     // Secondary line shown under h1 on hero, smaller font
  priceNote?:        string;     // Small note shown below price block on hero

  // SEO / GEO (optional — nếu bỏ trống, trang dùng name + tagline như cũ)
  seoTitle?:         string;     // <title> riêng cho Google, ≤60 ký tự, KHÔNG kèm "| Morning Vietnam"
  seoDescription?:   string;     // meta description riêng, 140–160 ký tự
  relatedGuides?:    { href: string; title: string; desc?: string }[];  // link sang bài Journal liên quan, hiện cạnh FAQ

  // Trekking-specific modules (optional — page renders these only when present)
  tripGrading?:      TripGrading;
  safetyInfo?:       SafetyInfo;
  packingList?:      PackingCategory[];
  gpxFile?:          string;   // path to .gpx track file, e.g. "/tours/putaleng/putaleng-3d2n.gpx" — renders an interactive route map when present
  routeMarkers?:     RouteMarkers;  // the 4 map markers (start/summit/shelter/end) for the gpxFile route map above — required if gpxFile is set, otherwise the map renders with no markers
  routeDays?:        { label: string; color: string }[];  // optional per-day line colours for the route map — one entry per <trk> in gpxFile, in order. Also drives the legend under the map.
  journeyParts?:     JourneyPart[];  // multi-activity tours: when set, the elevation chart is replaced by a day-by-day journey overview (uses each itinerary day's `route` + `modes` + `accommodation`), grouped into these parts
  variants?:         { slug: string; label: string }[];  // sibling tour pages shown as a "choose your version" switcher on the hero (each pill links to that tour's own page; the current page is highlighted)
  hideSeasonality?:  boolean;  // true = hide the "By season" (When to go) section on the tour page
  hidePrice?:        boolean;  // true = hide all price displays (hero, sticky bar, CTA bottom, tour card)
  privateRoute?:     boolean;  // true = deliberately don't publish the exact route: hides the "Route map" section AND the elevation chart, and suppresses their "pending" placeholders. Use together with tripGrading (which would otherwise show a "Route map pending" box when gpxFile is missing).
}

// ── Shared defaults ────────────────────────────────────────────────────────

const DEFAULT_FAQS: FAQ[] = [
  { q: "What's the maximum group size?",  a: "Max 12 people. We never combine groups. Sometimes we run with 4–5 if that's the booking." },
  { q: "What happens if it rains?",        a: "Our routes have rain-friendly alternatives built in. We adjust on the fly — no day is cancelled." },
  { q: "Do I need to be fit?",             a: "Moderate fitness recommended. Most activities are walking/cycling at a relaxed pace, but some sections may include 30–60 min of uphill." },
  { q: "What's included in the price?",   a: "All transport, all meals, accommodation (if multi-day), all activity fees, dedicated host. You only need spending money." },
  { q: "When do I pay?",                  a: "Booking online does not take payment. A Morning Vietnam consultant contacts you to confirm your booking, and a 30% deposit secures it. The balance is paid on arrival in Vietnam, or at least 15 days before departure. Full terms are in our Terms & Conditions." },
];

const DEFAULT_COMPARE_TABLE: CompareRow[] = [
  { metric: "Real experience time",  typical: "~4 hrs",        us: "~8 hrs" },
  { metric: "Cultural workshop",     typical: "Performance",   us: "You do it" },
  { metric: "Welcome gift pack",     typical: "None",          us: "Curated" },
  { metric: "Game / challenge",      typical: "None",          us: "Unlock Challenge" },
  { metric: "Route design",          typical: "Standard",      us: "Optimized for depth" },
];

const DEFAULT_WELCOME_PACK = {
  headline: "Your welcome pack.",
  subheading: "Everything in your bag has a reason.",
  intro: "On the road, your guide hands you a Morning Vietnam pack. Not merch. Each item was chosen for what the day asks of you.",
  items: [
    { icon: "🥖", name: "Pork Floss Bread · Bánh ruốc",    why: "A light breakfast that's very much a Vietnamese thing — soft bread, fluffy pork floss, zero pretension. The kind of snack that makes locals nostalgic and visitors confused in the best way." },
    { icon: "🍘", name: "Rice Cracker · Bánh gạo",         why: "Road snack. Crunchy, light, oddly addictive. Perfect for the stretch of highway where the scenery gets good and you need something to do with your hands." },
    { icon: "🍬", name: "Ginger Candy · Kẹo gừng",        why: "Vietnamese mountain roads don't do straight lines. This little candy does more for motion sickness than any pill — and it actually tastes good. Don't skip it." },
    { icon: "💧", name: "Water · Nước suối",               why: "To get you started. The day earns you a refill." },
    { icon: "🪭", name: "Paper Hand Fan · Quạt giấy",     why: "For the valley heat. Hand-painted. Yours to keep." },
    { icon: "🧵", name: "Brocade Bracelet · Vòng tay thổ cẩm", why: "Everyone on the trip wears one. It's how you find your people at the Unlock Challenge — and a pretty decent souvenir that you didn't have to buy in a gift shop." },
    { icon: "♻️", name: "Recycled MVN Bag · Túi tái chế MVN", why: "Everything we just gave you came in this. Because if we're going to hand you a welcome pack, we're going to do it without adding to the pile. Small choice. Matters anyway." },
  ],
};

const DEFAULT_SEASONALITY_NORTH: Seasonality = {
  intro: "There's no wrong time. But here's what each season gives you.",
  months: [
    { name: "Jan", level: "best" },
    { name: "Feb", level: "best" },
    { name: "Mar", level: "good" },
    { name: "Apr", level: "good" },
    { name: "May", level: "wet"  },
    { name: "Jun", level: "wet"  },
    { name: "Jul", level: "wet"  },
    { name: "Aug", level: "wet"  },
    { name: "Sep", level: "wet"  },
    { name: "Oct", level: "best" },
    { name: "Nov", level: "best" },
    { name: "Dec", level: "best" },
  ],
  notes: [
    { title: "Best conditions (Oct–Feb)", desc: "Cool, dry, clear skies. Best for trekking and photography. Crowds may be higher around Tết (Jan–Feb)." },
    { title: "Wet season (May–Sep)",      desc: "Greenest landscapes, fullest waterfalls. Occasional afternoon rain — rain-friendly alternatives always built in. No day is cancelled." },
  ],
};

const DEFAULT_UNLOCK_CHALLENGE = {
  sectionLabel: "Signature format",
  headline: "The Unlock Challenge.",
  intro: "Every Morning Vietnam tour has one. A moment that turns your group from strangers into a team. You won't be told the rules — that's the whole point.",
  steps: [
    { num: 1, title: "Wear the wristband",          desc: "On the morning of the tour, your guide hands every traveler a Morning Vietnam wristband. It's how the game knows you're playing." },
    { num: 2, title: "A clue enters the day",        desc: "Somewhere during the trip — your guide won't say when — a card, a signal, or an object enters the picture. From that moment, the game has started." },
    { num: 3, title: "Read it. Move on it. Together.", desc: "Your group has to figure out what to do next. No GPS. No guidance from the guide. Just eyes, instinct, and each other. Win or not, you'll remember this part." },
  ],
  note: "Travelling solo or in pairs? The challenge adapts. The valley doesn't care how many of you there are — only that you're paying attention.",
  teaser: "We won't tell you more. That's the whole point.",
};

// ── Ky Quan San (Bạch Mộc Lương Tử) — content shared by both Ky Quan San tours ──
// Both tours walk the identical mountain route, so the route map, grading, story
// and safety blocks live here once and are spread into each tour below.
// Real GPS: two recordings merged into ONE continuous file with two <trk>s
// (Day 1 trailhead → hut, Day 2 hut → summit). The recordings are ascent-only;
// the descent follows the same trail back down, so `end` = `start`.
// GPS spot-checks: trailhead 1,136m · hut 2,192m (stated ~2,100m — text uses Thế Anh's
// figure) · summit 3,040m (official 3,046m — text/marker use the official figure).
const KQS_COMMON: Partial<Tour> = {
  subtitle: "Bạch Mộc Lương Tử · 3,046m · Vietnam's fourth-highest peak",
  relatedGuides: [
    { href: "/blog/ky-quan-san-trek-guide", title: "Ky Quan San (Bach Moc Luong Tu) Trek: The Complete Guide", desc: "Day-by-day distances, GPS points, estimated summit temperatures by month, and what foreign trekkers need." },
    { href: "/blog/trekking-northwest-vietnam-highest-peaks", title: "Trekking Vietnam's Highest Peaks: a First-Timer's Guide", desc: "How Ky Quan San compares with Fansipan, Putaleng and the other 3,000m peaks." },
    { href: "/blog/best-time-to-trek-northern-vietnam-rainy-season", title: "Best Time to Trek Northern Vietnam", desc: "The best months, and the rainfall thresholds we use to call a trek off." },
  ],
  gpxFile: "/tours/ky-quan-san/ky-quan-san-route.gpx",
  routeDays: [
    { label: "Day 1 — trailhead to Núi Muối hut", color: "#ea6739" },
    { label: "Day 2 — hut to summit (same trail back down)", color: "#ffd23f" },
  ],
  routeMarkers: {
    start:   { lat: 22.530074, lon: 103.650309, ele: 1136, label: "Trailhead — Ky Quan San village", desc: "Where the trek begins, ~1,136m." },
    summit:  { lat: 22.507360, lon: 103.587937, ele: 3046, label: "Ky Quan San Summit", desc: "3,046m — Vietnam's fourth-highest peak." },
    shelter: { lat: 22.505937, lon: 103.618872, ele: 2100, label: "Núi Muối hut", desc: "Mountain hut at ~2,100m — sunset, sunrise and two nights on the mountain." },
    end:     { lat: 22.530074, lon: 103.650309, ele: 1136, label: "Finish — trailhead", desc: "Same trail down — the route is an out-and-back." },
  },

  pitch: {
    headline: "3,046m, and the night at Núi Muối is half the story.",
    bullets: [
      "Ky Quan San — known to trekkers as Bạch Mộc Lương Tử — is Vietnam's fourth-highest peak, and the route gives you two nights high on the mountain at the Núi Muối hut (~2,100m), with sunset and sunrise from the ridge outside",
      "The trail changes character almost every hour: terraced fields, bamboo and cardamom forest, dwarf bamboo, streams, moss-draped ancient forest, then the exposed \"dinosaur-spine\" ridges to the summit",
      "Hot meals on the mountain — hotpot and Western-style dishes at the hut — with a guide and porter beside you throughout",
    ],
    closingLine: "The summit is the goal. The night at Núi Muối is the memory.",
  },

  storytelling: {
    headline: "Two names, one mountain.",
    paragraphs: [
      "Locals call it Ky Quan San — the name French mapmakers wrote down as Ky Kouân Chan. \"Bạch Mộc Lương Tử\" arrived later, coined by the trekking community that began climbing the peak around 2013. Either way, the summit is the same 3,046m ridge on the border of Lào Cai and Lai Châu, fourth-highest in the country.",
      "The route is a long, steady education in Vietnamese mountain forest. It starts among terraced fields, then climbs through bamboo and cardamom forest, past streams and small waterfalls, into old forest where every trunk is wrapped in moss. Higher up the trees shrink to dwarf bamboo and the path narrows onto ridgelines that trekkers nicknamed the dinosaur's backbone.",
      "Núi Muối is where the mountain slows you down. The hut sits high enough to look down on the cloud layer, and the porters who built the first huts here, around 2015, turned a hard climb into something a group of travellers can do together — with hot food, shelter and a place to watch the light change.",
      "Above 3,000m, cloud and mist cover the peak for much of the year. Some mornings the whole valley fills with cloud below you; some mornings you stand in it. We can't promise the view — only that the walk is worth it either way.",
    ],
    pullImage: "/tours/ky-quan-san/storytelling.webp",
  },

  seasonality: {
    intro: "Ky Quan San is best from September to April, when the rains ease and the trail is firmer. Early spring adds rhododendron, and winter brings cold mornings and the chance of frost on the summit.",
    months: [
      { name: "Jan", level: "good" }, { name: "Feb", level: "best" }, { name: "Mar", level: "best" },
      { name: "Apr", level: "good" }, { name: "May", level: "wet"  }, { name: "Jun", level: "wet"  },
      { name: "Jul", level: "wet"  }, { name: "Aug", level: "wet"  }, { name: "Sep", level: "good" },
      { name: "Oct", level: "best" }, { name: "Nov", level: "best" }, { name: "Dec", level: "good" },
    ],
    notes: [
      { title: "Autumn (Sep – Nov)", desc: "The dry season starts around September: firmer trail, clearer air, and the best odds for cloud-sea mornings at Núi Muối. October and November are the sweet spot." },
      { title: "Early spring (Feb – Mar)", desc: "Rhododendron blooms in the forest — early spring is widely described as the most beautiful time on this route. Mornings are cold." },
      { title: "Winter (Dec – Jan)", desc: "Cold and often misty. Trekkers have reported frost and ice on the summit in the coldest weeks — pack real warm layers." },
      { title: "Wet season (May – Aug)", desc: "Rain and storms make the steep sections muddy and slippery, and cloud-sea views are less reliable. Not our recommended window." },
    ],
  },

  tripGrading: {
    level: 4,
    label: "Hard",
    summary: "Three real trekking days from 1,136m to 3,046m: a long climb to the hut, a summit day on steep, exposed ridgelines, and the same trail back down. Right for fit, experienced walkers — not a first mountain.",
    criteria: [
      { id: "physical",   label: "Physical demand", score: 4, summary: "About 9km and 1,100m of climbing to the hut, a ~10km summit day with around 1,250m of ascent, then ~9km down. Roughly 28km in total, over steep, rocky and sometimes slippery trail." },
      { id: "altitude",   label: "Altitude & terrain", score: 3, summary: "Summit at 3,046m, nights at ~2,100m — cold and high, but below the range where altitude sickness is a major risk. The ridgelines are exposed and need steady footing; no technical climbing." },
      { id: "remoteness", label: "Remoteness", score: 3, summary: "No road beyond the trailhead village and hours from hospital-level care. The Núi Muối hut gives you a base, and your guide and porter stay with you the whole way." },
    ],
  },

  // DRAFT — modelled on the Putaleng/Fansipan wording; the medical-access time is an
  // estimate (not operator-confirmed for this route) — flagged for Thế Anh to confirm.
  safetyInfo: {
    medicalAccessTime: "~6 hours from the furthest point on the route to hospital-level care.",
    guideRatio: "A lead guide travels with every group, and porter support scales up with group size — roughly one extra porter for every 2–4 additional guests.",
    commsNote: "Phone signal on the mountain can be limited. Your guide carries the group's primary means of communication — let family know contact may be patchy for most of the trek.",
    insuranceNote: "Travel insurance is included for every guest, with coverage up to 100,000,000₫ per person per incident — including emergency evacuation costs.",
    rescueSteps: [
      { title: "On-site response", detail: "Your guide carries a first-aid kit and is trained in wilderness first response. Minor injuries, blisters and early altitude symptoms are treated on the trail and the group's pace is adjusted immediately." },
      { title: "Assisted evacuation", detail: "If a guest can't continue but isn't in danger, the guide and porters organise a supported descent to the Núi Muối hut or down to the closest point a vehicle can reach." },
      { title: "Medical evacuation", detail: "For serious cases, the guide contacts local emergency support and coordinates transport to the nearest hospital-level facility. Travel insurance covering emergency evacuation is included for every booking." },
    ],
  },

  packingList: [
    { icon: "shirt",         label: "Clothing",         items: ["Quick-dry hiking clothes (avoid cotton)", "Warm mid-layer and a windproof jacket for the ridge and the hut", "Waterproof rain jacket (a rain poncho is provided)", "Warm hat and gloves"] },
    { icon: "shoe",          label: "Footwear",         items: ["Broken-in waterproof hiking boots with ankle support", "Spare socks", "Trekking poles — strongly recommended for the descent"] },
    { icon: "first-aid-kit", label: "Health & comfort", items: ["Personal medication", "Blister plasters", "Sunscreen and a hat", "Insect repellent"] },
    { icon: "moon-stars",    label: "Hut nights",       items: ["Headlamp with spare batteries — needed for the 05:30 sunrise start", "Power bank", "Cash for hot water at the hut and for tips (not included)"] },
    { icon: "id",            label: "Documents & extras", items: ["Original passport or national ID"] },
  ],

  welcomePack: {
    ...DEFAULT_WELCOME_PACK,
    intro: "Your host meets you with a Morning Vietnam pack before the drive to the mountain. One item was chosen for cold nights at altitude.",
  },

  unlockChallenge: null,
};

const KQS_FAQS: FAQ[] = [
  { q: "Is Ky Quan San the same as Bạch Mộc Lương Tử?", a: "Yes. Ky Quan San is the local name of the mountain (French maps wrote it Ky Kouân Chan). Bạch Mộc Lương Tử is the name the trekking community gave it from around 2013, and it stuck. Same 3,046m peak, fourth-highest in Vietnam." },
  { q: "Can foreigners climb Ky Quan San?", a: "Yes. Ky Quan San is in a border area, so every foreign trekker must carry their original passport on the trek. Morning Vietnam registers the group with the local authorities before you set off — you don't need to arrange any paperwork yourself." },
  { q: "How long is the Ky Quan San trek?", a: "About 28km over three trekking days, out and back on the same trail, with around 2,400m of total climbing. Day one is ~9km and 1,100m up to the Núi Muối hut, the summit day is ~10km with about 1,250m of ascent, and the last day is ~9km down." },
  { q: "How fit do I need to be?", a: "High fitness required. The trek is about 28km over three days, climbing from 1,136m to 3,046m, with a 6–7 hour walking day to the hut and a long summit day on steep, rocky and exposed ridgelines. No technical climbing, but this is serious mountain trekking. Gym-only fitness is not enough — regular hikers and runners will manage." },
  { q: "When do you run Ky Quan San treks?", a: "Our Ky Quan San departures run from October to April, the drier half of the year. October and November give the best odds of clear cloud-sea mornings, December and January are the coldest, and early spring brings rhododendron to the forest." },
  { q: "How cold is it at the top?", a: "Cold. Using long-term data from the Sa Pa weather station and a standard lapse rate, we estimate average night-time lows of about −3°C on the summit and 3–4°C at the Núi Muối hut in December and January. Frost and ice are possible in the coldest weeks, and wind on the exposed ridges makes it feel colder." },
  { q: "What is the hut at Núi Muối like?", a: "A basic mountain hut at around 2,100m, where you sleep two nights. The hut stay is included in the price. Hot water is available to buy for yourself. It is cold at night, so bring warm layers." },
  { q: "What do we eat on the mountain?", a: "All meals in the itinerary are included. Lunch is served in the forest by a stream on the way up. Dinner at the hut is hotpot and Western-style dishes, and breakfast on summit day is instant noodles and bread. Hot water for tea or coffee you buy yourself." },
  { q: "Will I see the sea of clouds?", a: "Not guaranteed — cloud and mist cover the peak for much of the year, and some mornings you stand inside the cloud rather than above it. Autumn (Oct–Nov) and early spring give the best chances. The walk, forest and hut are worth it either way." },
  { q: "Is it harder than Fansipan or Putaleng?", a: "On our difficulty scale, Fansipan is 'Advanced' (tier 2) while Ky Quan San is 'Hard' (tier 4) — the same tier as Putaleng. The route is longer and more rugged than Fansipan, with steep, exposed ridgelines near the top." },
  { q: "Do I carry my own bag?", a: "You carry a light daypack with water, a rain jacket and your personal items. A porter carries the group's food and heavier gear." },
];

// ── Tours ──────────────────────────────────────────────────────────────────

export const tours: Tour[] = [

  // ── Ho Chi Minh: A Life ──────────────────────────────────────────────────
  {
    slug:        "ho-chi-minh-a-life",
    name:        "Ho Chi Minh: A Life",
    region:      "north",
    duration:    ["1 Day", "2D1N"],
    price:       "From $72/person",
    tagline:     "One man changed a nation. One day to understand why.",
    description: "Follow the physical places that shaped Hồ Chí Minh — from Ba Đình Square to the secret wartime base deep in Ba Vì forest. End at a mountain temple built by the people, not the state. Includes Unlock challenge at K9 Đá Chông.",
    highlights:  [
      "Hồ Chí Minh Mausoleum + Stilt House + Museum — the full Ba Đình complex",
      "K9 Đá Chông — the wartime secret base history forgot to mention (Unlock Challenge here)",
      "Sunset at Đền Thờ Bác Hồ, Ba Vì National Park — the temple the people built",
      "Lunch at Bình Hoa Quán — Northwestern Vietnamese food, no English menu, no tourist pricing",
      "2D1N option: Amour Resort Ba Vì + tropical forest hike at dawn",
    ],
    included:    [
      "Transport Hanoi ↔ Ba Vì round trip",
      "All entry fees",
      "Lunch at Bình Hoa Quán",
      "Dedicated host",
      "Unlock Challenge",
      "Welcome pack",
      "Accommodation at Amour Resort (2D1N only)",
      "Breakfast + dinner (2D1N only)",
      "Tropical forest hiking — Ba Vì National Park (2D1N only)",
    ],
    hub:         "Hanoi",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    image:       "/tours/hcm-a-life/2.webp",

    selectorMode: 'duration-tabs',

    // Duration-based pricing — used by duration switcher in [slug].astro
    durationOptions: [
      {
        id:       "1day",
        label:    "1 Day",
        price:    72,
        priceVND: 1900000,
        tagline:  "Hanoi → Ba Vì → back by 20:00",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Ho Chi Minh: A Life (1 Day, $72)",
      },
      {
        id:       "2d1n",
        label:    "2 Days 1 Night",
        price:    175,
        priceVND: 4580000,
        tagline:  "Add a night in Ba Vì forest + hiking morning",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Ho Chi Minh: A Life (2 Days 1 Night, $175)",
      },
    ],

    itinerary: [
      {
        day: 1,
        title: "The Life",
        slots: [
          "07:30 Meet at Old Quarter, Hanoi",
          "07:30 – 10:50 Hồ Chí Minh Mausoleum · Stilt House · HCM Museum",
          "10:50 – 12:10 Drive to Ba Vì",
          "12:10 – 13:10 Lunch at Bình Hoa Quán",
          "13:10 – 13:50 Drive to K9 Đá Chông",
          "13:50 – 15:20 K9 Đá Chông site + Unlock Challenge",
          "15:20 – 16:05 Drive into Ba Vì National Park",
          "16:05 – 18:05 Đền Thờ Bác Hồ temple · catch the sunset",
          "18:05 – 20:05 Drive back to Hanoi (1-day ends here)",
        ],
      },
      {
        day: 2,
        title: "Into the Forest (2D1N only)",
        slots: [
          "18:05 – 18:30 Drive to Amour Resort Ba Vì",
          "18:30 – 20:00 Dinner in the pine forest · Amour Resort",
          "20:00 – 22:00 Free time — the forest is yours",
          "07:30 – 08:30 Breakfast · pack up",
          "08:30 – 11:30 Tropical forest hike · waterfall · Ba Vì National Park",
          "11:30 – 13:30 Drive back to Hanoi · end of trip",
        ],
      },
    ],

    // ── Extended ──
    priceUSD: 72,
    priceVND: 1900000,
    gallery: [
      { src: "/tours/hcm-a-life/2.webp",  alt: "Ho Chi Minh Mausoleum at Ba Đình Square — honor guard marching in formation" },
      { src: "/tours/hcm-a-life/4.webp",  alt: "Ho Chi Minh Stilt House (Nhà sàn) — traditional red wooden architecture with guards" },
      { src: "/tours/hcm-a-life/9.webp",  alt: "Presidential Palace seen through the tropical garden of the Ba Đình complex" },
      { src: "/tours/hcm-a-life/6.webp",  alt: "Moss-covered tree-lined stone pathway through the Presidential Palace gardens" },
      { src: "/tours/hcm-a-life/5.webp",  alt: "Stone steps through dense forest at the Ho Chi Minh complex grounds" },
      { src: "/tours/hcm-a-life/7.webp",  alt: "Ancient standing stones in the forested grounds of the Ba Đình complex" },
      { src: "/tours/hcm-a-life/8.webp",  alt: "Guard at the underground bomb shelter entrance (Hầm trú ẩn) in the complex" },
      { src: "/tours/hcm-a-life/10.webp", alt: "Tour guide at the Presidential Palace compound with military personnel" },
      { src: "/tours/hcm-a-life/1.webp",  alt: "Iconic portrait of Hồ Chí Minh — the man behind the tour" },
    ],
    pitch: {
      headline: "Most visitors photograph the Mausoleum from behind a rope. Walk away knowing they \"saw\" it.",
      bullets: [
        "Ba Đình Square at 07:30 — before the tour buses arrive",
        "The stilt house he chose over the Presidential Palace next door",
        "K9 Đá Chông — where his body was preserved in secret during the war. Not on most itineraries.",
      ],
      closingLine: "",
    },
    valueAnchor: {
      "1day": {
        headline: "$72. Twelve hours in the places that shaped a nation.",
        paragraphs: [
          "Transport Hanoi return, all entry fees (Mausoleum complex, K9 Đá Chông, Ba Vì National Park), lunch at Bình Hoa Quán, dedicated host for the day, Unlock Challenge, Welcome pack. Nothing to pay on arrival.",
          "The standard Ba Đình city tour charges $20–35 for a guide who walks you past the rope barriers. This goes further — out of Hanoi, into Ba Vì, to places most tours don't cover. The day ends at a mountain temple built by the people, not the state.",
        ],
        compareTable: [
          { metric: "Real experience time", typical: "~3 hrs",      us: "~10 hrs" },
          { metric: "Cultural workshop",    typical: "Performance", us: "You do it" },
          { metric: "Welcome gift pack",    typical: "None",        us: "Curated" },
          { metric: "Game / challenge",     typical: "None",        us: "Unlock Challenge" },
          { metric: "Route design",         typical: "Standard",    us: "Optimized for depth" },
        ],
      },
      "2d1n": {
        headline: "$175. Two days — the mausoleum, the secret forest base, a night in Ba Vì.",
        paragraphs: [
          "Everything in the 1-day, plus: overnight at Amour Resort Ba Vì, breakfast + dinner Day 2, and a morning hike through tropical forest inside Ba Vì National Park. Different quality of day when you're not racing back to Hanoi.",
          "Ba Vì at dawn — before the resort guests are up and the trails are still empty — is a completely different place from the afternoon visit. The 2D1N is built around that.",
        ],
        compareTable: [
          { metric: "Real experience time", typical: "~3 hrs",      us: "~14 hrs across 2 days" },
          { metric: "Cultural workshop",    typical: "Performance", us: "You do it" },
          { metric: "Welcome gift pack",    typical: "None",        us: "Curated" },
          { metric: "Game / challenge",     typical: "None",        us: "Unlock Challenge" },
          { metric: "Route design",         typical: "Standard",    us: "Optimized for depth" },
        ],
      },
    },
    storytelling: {
      headline: "One man's footsteps — a nation's entire story.",
      paragraphs: [
        "Hồ Chí Minh didn't just lead a revolution — he lived one, across continents and decades, before returning to a country he'd given his life to. This day follows the physical places that shaped him: the mausoleum he never wanted, the stilt house he chose over the Presidential Palace, the base where the nation preserved him in secret.",
        "Our Unlock challenge at K9 Đá Chông isn't a treasure hunt — it's a way of seeing. By the time you're piecing together clues in the forest, you're also piecing together why a man who could have had everything chose to live so simply.",
        "Lunch is at Bình Hoa Quán — local Northwestern Vietnamese dishes in Hanoi, no English menu, no tourist pricing. No monuments. Just food, conversation, and the kind of hour that makes a day unforgettable.",
      ],
      pullImage: "/tours/hcm-a-life/4.webp",
    },
    elevationProfile: [
      { time: "07:30", label: "Mausoleum · Stilt House",  elevation: 14,  icon: "landmark", highlight: true  },
      { time: "12:10", label: "Bình Hoa Quán",             elevation: 20,  icon: "food",     highlight: false },
      { time: "13:50", label: "K9 · Unlock Challenge",     elevation: 80,  icon: "unlock",   highlight: true  },
      { time: "16:05", label: "Ho Chi Minh's Temple - Sunset from the peak of Ba Vi Mountain", elevation: 1296, icon: "temple",   highlight: true  },
      { time: "20:05", label: "Back to Hanoi",             elevation: 14,  icon: "return",   highlight: false, durationOnly: "1day" },
      { time: "18:30", label: "Amour Resort",              elevation: 300, icon: "resort",   highlight: false, durationOnly: "2d1n" },
      { time: "08:30", label: "Forest Hike · Ba Vì NP",   elevation: 900, icon: "hike",     highlight: false, durationOnly: "2d1n" },
    ],
    activityCards: [
      {
        badges: ["History"],
        time: "07:30 – 10:50",
        title: "The Mausoleum. The Stilt House. The Life.",
        desc: "Three hours inside the Ba Đình complex — unhurried. The mausoleum he never wanted built. The stilt house he chose over the Presidential Palace next door. The museum that maps 40 years of exile across four continents. By the time you leave, he stops being a monument.",
        highlight: true,
      },
      {
        badges: ["Meal"],
        time: "12:10 – 13:10",
        title: "Bình Hoa Quán — No English Menu",
        desc: "A family restaurant with no English menu and no tour-group tables. You point, they cook. Northwestern Vietnamese dishes made the way they've always been made — the kind of lunch you'll still be talking about at dinner.",
        highlight: false,
      },
      {
        badges: ["History", "Challenge"],
        time: "13:50 – 15:20",
        title: "K9 Đá Chông + Unlock Challenge",
        desc: "During the American War, Hồ Chí Minh worked here in secret — and this is where his body was preserved in the forest before being brought back to the Mausoleum. Not on most itineraries. The Unlock Challenge begins here: no phones, no directions. Your group has to read the place the way he did — by paying attention.",
        highlight: true,
      },
      {
        badges: ["History", "Hiking"],
        time: "16:05 – 18:05",
        title: "Đền Thờ Bác Hồ · 1,296m · Sunset",
        desc: "Over 1,320 stone steps up the mountain face, through primary forest — ancient trees, hanging vines, cloud and silence. The temple sits at 1,296m, the highest peak of Ba Vì. Forest rangers guard it day and night. Arrive at golden hour. Stay until the light is gone.",
        highlight: true,
      },
      {
        badges: ["Accommodation", "Meal"],
        time: "18:30 – 08:00",
        title: "Amour Resort Ba Vì — A Night in the Pines",
        desc: "Pine forest, no city noise, dinner on a balcony that smells like the mountain. The 2-day version of this tour exists because one evening here earns its place in the itinerary.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        badges: ["Hiking"],
        time: "08:30 – 11:30",
        title: "Tropical Forest Hike · Ba Vì National Park",
        desc: "Primary rainforest, real waterfalls, biodiversity that doesn't care about your schedule. No trail map — that's what the guide is for. Back in Hanoi by early afternoon.",
        highlight: false,
        durationOnly: "2d1n",
      },
    ],

    tripInfo: {
      "1day": [
        { icon: "map-pin",         label: "Meeting point",     value: "Ho Chi Minh Mausoleum, 07:30" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Included" },
        { icon: "bus",             label: "Transportation",    value: "Private van, round trip" },
        { icon: "user-check",      label: "Guide",             value: "Dedicated host, full day" },
        { icon: "sun",             label: "Best season",       value: "Oct – Apr" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
        { icon: "credit-card",     label: "Payment method",    value: "Cash" },
        { icon: "tag",             label: "Admission fee",     value: "Included" },
        { icon: "mountain",        label: "Maximum altitude",  value: "1,296m · Đền Thờ Bác Hồ" },
      ],
      "2d1n": [
        { icon: "map-pin",         label: "Meeting point",     value: "Ho Chi Minh Mausoleum, 07:30" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Included" },
        { icon: "bus",             label: "Transportation",    value: "Private van, round trip" },
        { icon: "home",            label: "Accommodation",     value: "Amour Resort Ba Vì" },
        { icon: "user-check",      label: "Guide",             value: "Dedicated host, full trip" },
        { icon: "sun",             label: "Best season",       value: "Oct – Apr" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
        { icon: "credit-card",     label: "Payment method",    value: "Cash" },
        { icon: "tag",             label: "Admission fee",     value: "Included" },
        { icon: "mountain",        label: "Maximum altitude",  value: "1,296m · Đền Thờ Bác Hồ" },
      ],
    },

    welcomePack: DEFAULT_WELCOME_PACK,
    seasonality: DEFAULT_SEASONALITY_NORTH,
    faqs: [
      { q: "Where does the tour depart from?",   a: "We meet at the Ho Chi Minh Mausoleum, Hanoi at 07:30. Exact address comes through after booking — it's a spot you'll recognise." },
      { q: "How much climbing is involved?",      a: "The Đền Thờ Bác Hồ section has over 1,320 steps up the mountain. Not a fitness test — but wear actual shoes, not sandals." },
      { q: "What makes K9 Đá Chông worth a stop?", a: "This was a classified wartime base where Hồ Chí Minh worked in secret during the American War. His body was preserved here in the forest before being brought back to the Mausoleum in Hanoi. Most tours have never heard of it. We go there." },
      { q: "What does the 2D1N version add?",     a: "One night at Amour Resort Ba Vì — pine forest, dinner included, breakfast in the morning. Then a proper tropical forest hike inside Ba Vì National Park before the drive back. It's a different day when you're not watching the clock." },
      ...DEFAULT_FAQS.slice(0, 2),
    ],
    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
    upcomingDates: ["2026-07-21", "2026-07-28"],
  },

  // ── Sa Pa · Lai Châu ──────────────────────────────────────────────────────
  {
    slug:        "sa-pa-lai-chau",
    name:        "Sa Pa · Lai Châu",
    region:      "north",
    duration:    ["1D", "2D1N", "3D2N"],
    price:       "from $141",
    priceUSD:    141,
    priceVND:    3710000,
    tagline:     "Overnight sleeper bus, motorbike or car, ethnic minority villages, a tropical forest trek, and a glass bridge at sunset.",
    description: "Leave Hanoi at night. Wake up in the mist of Sa Pa. Spend two days riding through Vietnam's highest mountain pass into Lai Châu — a valley most travelers never find — then back through jungle trails and a glass bridge at 900m. Home by sunrise.",
    highlights: [
      "O Quy Hồ Pass — Vietnam's highest at 2,050m",
      "Tiên Sơn Cave",
      "Lao Chải 1 Hmong village + traditional blacksmith forge",
      "Waterfall swim at Thác Tác Tình",
      "Overnight homestay at Sì Thâu Chải Village — Dao village",
      "Tropical forest trek + lunch in the jungle",
      "Cầu Kính Rồng Mây — Dragon Cloud Glass Bridge at sunset",
    ],
    included: [
      "Overnight sleeper bus Hanoi ↔ Sa Pa (both ways)",
      "Motorbike or private car with driver (by option chosen)",
      "All meals from Day 1 breakfast to Day 2 dinner",
      "Homestay at Homestay A Pao · Sì Thâu Chải Village",
      "All activity & entrance fees",
      "Dedicated Morning Vietnam host",
      "Unlock Challenge",
      "Welcome pack",
    ],
    hub:         "Hanoi",
    hubUrl:      "/tours/sapa-lai-chau",
    cabinUpgrade: {
      labelOn:       "Private cabin (upgraded)",
      labelOff:      "Standard sleeper bus",
      surchargeVND:  200000,
      surchargeUSD:  8,        // $4/person/way × 2 ways = $8 total
      surchargeNote: "+$4/person/way · Your own private sleeping cabin",
    },
    discountPolicy: {
      rules: [
        { label: "Group 10+",          value: "10% off per person" },
        { label: "Children under 1m",  value: "30% off" },
      ],
    },
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    image:       "/tours/lai-chau-motortour/4.webp",
    panoramicImage: "/tours/sapa-trekking-classic/panoramic.jpg",

    elevationMax: 2000,

    durationOptions: [
      // ── Departs Hanoi ──────────────────────────────────────────
      {
        id:       "hanoi-car",
        label:    "Hanoi · Car",
        price:    217,
        priceVND: 5730000,
        tagline:  "Night bus Hanoi → Sa Pa, then private car all day. Departs Sun & Thu nights.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Sa Pa · Lai Châu (From Hanoi, Car Tour, $217/person)",
      },
      {
        id:       "hanoi-motor",
        label:    "Hanoi · Motorbike",
        price:    187,
        priceVND: 4900000,
        tagline:  "Night bus Hanoi → Sa Pa, then self-ride or backseat on a 125cc. Departs Sun & Thu nights.",
        ctaLabel: "I'm in →",
        ctaNote:  "Valid motorbike licence required for self-ride",
        waText:   "Hi Morning Vietnam — I'd like to book Sa Pa · Lai Châu (From Hanoi, Motor Tour, $187/person)",
      },
      // ── Departs Hanoi · Single cabin sleeper bus ───────────────
      {
        id:       "hanoi-cabin-car",
        label:    "Hanoi · Cabin · Car",
        price:    227,
        priceVND: 5930000,
        tagline:  "Private single cabin on the sleeper bus Hanoi → Sa Pa, then private car all day. Departs Sun & Thu nights.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Sa Pa · Lai Châu (From Hanoi, Single Cabin + Car, $227/person)",
      },
      {
        id:       "hanoi-cabin-motor",
        label:    "Hanoi · Cabin · Motorbike",
        price:    197,
        priceVND: 5150000,
        tagline:  "Private single cabin on the sleeper bus Hanoi → Sa Pa, then self-ride or backseat on a 125cc. Departs Sun & Thu nights.",
        ctaLabel: "I'm in →",
        ctaNote:  "Valid motorbike licence required for self-ride",
        waText:   "Hi Morning Vietnam — I'd like to book Sa Pa · Lai Châu (From Hanoi, Single Cabin + Motorbike, $197/person)",
      },
      // ── Departs Sa Pa ──────────────────────────────────────────
      {
        id:       "sapa-car",
        label:    "Sa Pa · Car",
        price:    169,
        priceVND: 4430000,
        tagline:  "Start from Sa Pa — private car all day. Mon & Fri departures, or any day for groups of 3+.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Sa Pa · Lai Châu (From Sa Pa, Car Tour, $169/person)",
      },
      {
        id:       "sapa-motor",
        label:    "Sa Pa · Motorbike",
        price:    141,
        priceVND: 3710000,
        tagline:  "Start from Sa Pa — self-ride or backseat. Mon & Fri departures, or any day for groups of 3+.",
        ctaLabel: "I'm in →",
        ctaNote:  "Valid motorbike licence required for self-ride",
        waText:   "Hi Morning Vietnam — I'd like to book Sa Pa · Lai Châu (From Sa Pa, Motor Tour, $141/person)",
      },
    ],

    itinerary: [
      {
        day: 0,
        title: "Night — Hanoi → Sa Pa",
        slots: [
          "22:00 Board sleeper bus at Old Quarter, Hanoi — sleep your way north",
          "05:30 Arrive Sa Pa",
        ],
      },
      {
        day: 1,
        title: "Into the Northwest",
        slots: [
          "05:30 Freshen up · change & stow your bag (motorbike guests: drop luggage here — your car won't be following)",
          "05:45 Breakfast — chicken phở at Sơn Râu",
          "06:15 Pick up vehicles · motorbike guests: inspect, sign waiver (Mr Cò) · car guests: meet your driver",
          "06:30 Coffee overlooking Mường Hoa Valley",
          "07:30 Depart — cross O Quy Hồ Pass at 2,050m",
          "09:15 Tiên Sơn Cave",
          "10:15 Lao Chải 1 Village — Homestay Cứ A Lồng",
          "11:00 Explore the village with a local guide",
          "12:00 Lunch & afternoon rest",
          "13:30 Hmong blacksmith forge — watch it, then try it",
          "14:45 Ride to Thác Tác Tình waterfall",
          "16:15 Swim. It's cold. Worth it.",
          "17:45 Sunset at Sì Thâu Chải Village",
          "19:00 Dinner · Homestay A Pao",
        ],
      },
      {
        day: 2,
        title: "Jungle, Glass & Home",
        slots: [
          "07:00 Morning in Sì Thâu Chải Village — a Dao village above the clouds",
          "08:00 Jungle trek begins + lunch in the forest",
          "14:15 Ride to Rồng Mây Glass Bridge",
          "15:30 Rồng Mây Glass Bridge · sunset from 900m",
          "18:30 Head back to Sa Pa",
          "19:15 Dinner in Sa Pa",
          "20:30 Sa Pa is yours — explore or rest",
          "23:00 Sleeper bus back to Hanoi",
        ],
      },
    ],

    // ── Extended ──
    tripInfo: {
      "hanoi-car": [
        { icon: "map-pin",         label: "Pickup",            value: "Old Quarter, Hanoi · Sun & Thu · 22:00" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "car",             label: "Vehicle",           value: "Sleeper bus (HN↔SaPa) + private car" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast, lunch, dinner × 2 days" },
        { icon: "home",            label: "Accommodation",     value: "Homestay A Pao · Sì Thâu Chải Village" },
        { icon: "mountain",        label: "Max altitude",      value: "2,050m · O Quy Hồ Pass" },
        { icon: "calendar-check",  label: "Departure days",    value: "Sun & Thu nights · Flexible for groups of 3+" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
      "hanoi-motor": [
        { icon: "map-pin",         label: "Pickup",            value: "Old Quarter, Hanoi · Sun & Thu · 22:00" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "motorbike",       label: "Vehicle",           value: "Sleeper bus (HN↔SaPa) + semi-auto 125cc" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast, lunch, dinner × 2 days" },
        { icon: "home",            label: "Accommodation",     value: "Homestay A Pao · Sì Thâu Chải Village" },
        { icon: "mountain",        label: "Max altitude",      value: "2,050m · O Quy Hồ Pass" },
        { icon: "calendar-check",  label: "Departure days",    value: "Tue & Wed nights · Flexible for groups of 3+" },
        { icon: "license",         label: "Licence",           value: "Required for self-ride · backseat available" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
      "hanoi-cabin-car": [
        { icon: "map-pin",         label: "Pickup",            value: "Old Quarter, Hanoi · Sun & Thu · 22:00" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "car",             label: "Vehicle",           value: "Private single cabin (HN↔SaPa) + private car" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast, lunch, dinner × 2 days" },
        { icon: "home",            label: "Accommodation",     value: "Homestay A Pao · Sì Thâu Chải Village" },
        { icon: "mountain",        label: "Max altitude",      value: "2,050m · O Quy Hồ Pass" },
        { icon: "calendar-check",  label: "Departure days",    value: "Sun & Thu nights · Flexible for groups of 3+" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
      "hanoi-cabin-motor": [
        { icon: "map-pin",         label: "Pickup",            value: "Old Quarter, Hanoi · Sun & Thu · 22:00" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "motorbike",       label: "Vehicle",           value: "Private single cabin (HN↔SaPa) + semi-auto 125cc" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast, lunch, dinner × 2 days" },
        { icon: "home",            label: "Accommodation",     value: "Homestay A Pao · Sì Thâu Chải Village" },
        { icon: "mountain",        label: "Max altitude",      value: "2,050m · O Quy Hồ Pass" },
        { icon: "calendar-check",  label: "Departure days",    value: "Tue & Wed nights · Flexible for groups of 3+" },
        { icon: "license",         label: "Licence",           value: "Required for self-ride · backseat available" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
      "sapa-car": [
        { icon: "map-pin",         label: "Pickup",            value: "Sa Pa town · Mon & Fri mornings" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "car",             label: "Vehicle",           value: "Private car, full day" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast, lunch, dinner" },
        { icon: "home",            label: "Accommodation",     value: "Homestay A Pao · Sì Thâu Chải Village" },
        { icon: "mountain",        label: "Max altitude",      value: "2,050m · O Quy Hồ Pass" },
        { icon: "calendar-check",  label: "Departure days",    value: "Mon & Fri · Flexible for groups of 3+" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
      "sapa-motor": [
        { icon: "map-pin",         label: "Pickup",            value: "Sa Pa town · Mon & Fri mornings" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "motorbike",       label: "Vehicle",           value: "Semi-auto 125cc Honda, full day" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast, lunch, dinner" },
        { icon: "home",            label: "Accommodation",     value: "Homestay A Pao · Sì Thâu Chải Village" },
        { icon: "mountain",        label: "Max altitude",      value: "2,050m · O Quy Hồ Pass" },
        { icon: "calendar-check",  label: "Departure days",    value: "Mon & Fri · Flexible for groups of 3+" },
        { icon: "license",         label: "Licence",           value: "Required for self-ride · backseat available" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
    },
    gallery: [
      { src: "/tours/lai-chau-motortour/1.webp",  alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/2.webp",  alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/3.webp",  alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/4.webp",  alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/5.webp",  alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/6.webp",  alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/7.webp",  alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/8.webp",  alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/9.webp",  alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/10.webp", alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/11.webp", alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/12.webp", alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/13.webp", alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/14.webp", alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/15.webp", alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/16.webp", alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/17.webp", alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/18.webp", alt: "Sa Pa · Lai Châu tour" },
      { src: "/tours/lai-chau-motortour/19.webp", alt: "Sa Pa · Lai Châu tour" },
    ],
    pitch: {
      headline: "The road over Vietnam's highest mountain pass — into a valley most travellers have never heard of.",
      bullets: [
        "O Quy Hồ at 2,050m — Vietnam's highest pass. Coaches can't make this run. We can.",
        "Limestone cave, Hmong blacksmith village, waterfall, Dao homestay — none of it on Klook or GetYourGuide",
        "Day 2: 6-hour jungle trek, lunch on the trail, glass bridge at 900m as the light turns gold",
      ],
      closingLine: "Two days. One mountain pass. A valley most tourists will never find.",
    },
    valueAnchor: {
      headline: "From $141. For a route that exists outside the tourist circuit entirely.",
      paragraphs: [
        "There is no Klook listing for O Quy Hồ. No GetYourGuide page for Sì Thâu Chải Village. The glass bridge at Rồng Mây only opened in 2023 and still has no English-language operator running it properly. We built this route because the northwest deserves better than what the standard Sapa circuit offers.",
        "The price covers sleeper bus both ways, transport all day, all meals, a fully-hosted village homestay, jungle trek with trail lunch, glass bridge entry, Unlock Challenge, and a dedicated host for 48 hours. The only thing not included is whatever you buy at the Sa Pa night market on Day 2.",
      ],
      compareTable: [
        { metric: "Real experience time",  typical: "~4 hrs",          us: "~20 hrs across 2 days" },
        { metric: "Route",                 typical: "Sapa loop",        us: "Sapa → Lai Châu exclusive" },
        { metric: "Max altitude",          typical: "~1,600m (Sapa)",   us: "2,050m · O Quy Hồ Pass" },
        { metric: "Village access",        typical: "Tourist village",  us: "Working Hmong + Dao communities" },
        { metric: "Accommodation",         typical: "Hotel",            us: "Family homestay · no booking platform" },
        { metric: "Unlock Challenge",      typical: "None",             us: "Included" },
      ],
    },
    storytelling: {
      headline: "Lai Châu doesn't have a tourist circuit. That's the point.",
      paragraphs: [
        "Every tour to the northwest runs the same loop: Sa Pa town, Cat Cat village, Fansipan cable car, back to Hanoi. The Hmong villages on that loop know tour groups well. Too well.",
        "O Quy Hồ is only 45 kilometres from Sa Pa. But it might as well be a different country. The pass closes to coaches in bad weather. The villages on the Lai Châu side don't have gift shops — because gift shops require foot traffic, and foot traffic requires a road that buses can use. The homestay at Sì Thâu Chải Village doesn't have a check-in desk. The family just sets the table.",
        "The jungle trek on Day 2 runs through primary forest above the valley. Six hours, one trail, lunch eaten sitting on tree roots in the middle of it. The glass bridge in the afternoon is the only infrastructure on the whole trip that feels like tourism. Everything else is just — the northwest, working the way it always has.",
      ],
      pullImage: "/tours/lai-chau-motortour/5.webp",
    },
    elevationProfile: [
      { time: "22:00", label: "Depart Hanoi",            elevation: 20,   icon: "van",      highlight: false, day: 0 },
      { time: "05:30", label: "Arrive Sa Pa",             elevation: 1500, icon: "resort",   highlight: false, day: 1 },
      { time: "06:30", label: "Mường Hoa Valley Café",   elevation: 1050, icon: "food",     highlight: false, day: 1 },
      { time: "07:30", label: "O Quy Hồ Pass · 2,050m",  elevation: 2000, icon: "peak",     highlight: true,  day: 1 },
      { time: "09:15", label: "Tiên Sơn Cave", elevation: 700,  icon: "cave",     highlight: true,  day: 1 },
      { time: "10:15", label: "Lao Chải 1 Village",         elevation: 1160, icon: "village",  highlight: false, day: 1 },
      { time: "13:30", label: "Hmong Blacksmith Forge",   elevation: 1160, icon: "culture",  highlight: false, day: 1 },
      { time: "16:15", label: "Thác Tác Tình",            elevation: 1000, icon: "water",    highlight: true,  day: 1 },
      { time: "17:45", label: "Sì Thâu Chải Village · Sunset",   elevation: 1450, icon: "hike",     highlight: true,  day: 1 },
      { time: "07:00", label: "Dao Village · explore",    elevation: 1450, icon: "landmark", highlight: false, day: 2 },
      { time: "08:00", label: "Jungle Trek begins",       elevation: 1450, icon: "hike",     highlight: true,  day: 2 },
      { time: "14:15", label: "Trail ends · valley",      elevation: 1200, icon: "hike",     highlight: false, day: 2 },
      { time: "15:30", label: "Rồng Mây Glass Bridge",    elevation: 1770, icon: "landmark", highlight: true,  day: 2 },
      { time: "23:00", label: "Sleeper bus to Hanoi",     elevation: 1500, icon: "return",   highlight: false, day: 2 },
    ],
    activityCards: [
      {
        badge: "trek", badgeLabel: "Pass",
        time: "07:30 – 09:15",
        title: "O Quy Hồ — Vietnam's Highest Mountain Pass",
        desc: "2,050 metres. Cloud forest on both sides. The final approach disappears into fog before the summit opens. Car: watch it through the window. Motorbike: feel every metre of altitude gain. Stop at the top as long as you want.",
        highlight: true,
      },
      {
        badge: "culture", badgeLabel: "Cave",
        time: "09:15 – 10:15",
        title: "Tiên Sơn Cave",
        desc: "A limestone cave system in Tam Đường district, Lai Châu — stalactites, stalagmites, and an underground stream. On the Lai Châu side of the pass, off every standard Sapa tour.",
        highlight: false,
      },
      {
        badge: "culture", badgeLabel: "Village",
        time: "10:15 – 14:45",
        title: "Lao Chải 1 Hmong Village + Blacksmith Forge",
        desc: "A working H'Mông community, not a demonstration village. Explore with a local guide, then watch (and try) the traditional blacksmith forge — tools still made the same way they've been made for generations. The forge runs whether we visit or not.",
        highlight: false,
      },
      {
        badge: "free", badgeLabel: "Waterfall",
        time: "16:15 – 17:45",
        title: "Thác Tác Tình — Waterfall Swim",
        desc: "A two-tiered waterfall fed by highland streams in Lai Châu. The pool at the base is clean, cold, and chest-deep at the centre. 90 minutes of actual downtime — bring a swimsuit and use it.",
        highlight: true,
      },
      {
        badge: "culture", badgeLabel: "Homestay",
        time: "17:45 – 07:00",
        title: "Sì Thâu Chải Village — Dao Village Overnight",
        desc: "A Dao (Yao) minority village never packaged as a tourist attraction. Homestay A Pao is a family home, not a guesthouse. Dinner is cooked in the kitchen next to where you sleep. In the morning the village is yours before anyone else wakes.",
        highlight: true,
      },
      {
        badge: "trek", badgeLabel: "Trek",
        time: "08:00 – 14:15",
        title: "Tropical Forest Trek + Jungle Lunch",
        desc: "6h15 through primary tropical forest above the Lai Châu valley. ~450m elevation gain. Lunch cooked on the trail and eaten in the forest — no tables, no menus. The route connects two valley points unreachable any other way.",
        highlight: true,
      },
      {
        badge: "free", badgeLabel: "Bridge",
        time: "15:30 – 18:30",
        title: "Cầu Kính Rồng Mây — Dragon Cloud Glass Bridge",
        desc: "Opened 2023. 650m long, suspended at 900m above the Lai Châu valley. Glass floor over a 200m drop. Visit late afternoon and the mountains turn deep orange as the sun drops behind the ridge. One of the better sunsets in the northwest.",
        highlight: true,
      },
    ],
    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "On the night bus, your host hands you a Morning Vietnam pack. Each item was chosen for what two days at altitude and one night in a Dao village asks of you.",
    },
    seasonality: {
      intro: "Mountain passes have seasons. Pick yours.",
      months: [
        { name: "Jan", level: "best" },
        { name: "Feb", level: "best" },
        { name: "Mar", level: "best" },
        { name: "Apr", level: "good" },
        { name: "May", level: "wet"  },
        { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  },
        { name: "Aug", level: "wet"  },
        { name: "Sep", level: "good" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "best" },
        { name: "Dec", level: "best" },
      ],
      notes: [
        { title: "Best conditions (Oct – Apr)", desc: "Dry roads, maximum visibility on the pass, rice terraces gold in Oct–Nov. Cloud inversion in the Mường Hoa valley most mornings Jan–Feb — coffee above the clouds is as good as it sounds." },
        { title: "Wet season (May – Sep)",      desc: "The pass can get slippery after heavy rain. We check road conditions every morning of departure. The jungle trek on Day 2 is actually better in light rain — the forest comes alive." },
      ],
    },
    faqs: [
      { q: "Car or motorbike — which should I choose?", a: "Car if you want to focus on scenery, villages, and people without managing a vehicle. Motorbike if you want to feel the altitude physically — the pass at 2,000m on two wheels is a different experience entirely. Same itinerary either way." },
      { q: "Do I need a motorbike licence?", a: "Yes for self-ride — a valid licence with motorcycle endorsement is required. If you want to ride pillion (backseat with our guide), no licence needed. Let us know when booking." },
      { q: "What type of bikes do you use?",  a: "Semi-automatic 125–150cc Hondas, well-maintained and suitable for mountain roads. The same bikes locals use on these roads every day." },
      { q: "How hard is the jungle trek on Day 2?", a: "Moderate. 6 hours on uneven forest trail with ~450m elevation gain. No technical sections — just long. Good footwear matters. If you can walk 3 hours comfortably, you can do this." },
      ...DEFAULT_FAQS.slice(2),
    ],
    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
    upcomingDates: ["2026-07-24"],
  },

  // ── Unlock Mai Châu ──────────────────────────────────────────────────────
  {
    slug:        "unlock-mai-chau",
    name:        "Unlock Mai Châu",
    region:      "north",
    tagline:     "The valley that rewards those who stay.",
    description: "Rice terraces, White Thai families, and challenges you won't find in any guidebook. One day minimum. Three days maximum. The valley decides.",
    duration:    ["1 Day", "2D1N", "3D2N"],
    price:       "From $93/person",
    priceUSD:    93,
    priceVND:    2440000,

    durationOptions: [
      {
        id:       "1day",
        label:    "1 Day",
        price:    93,
        priceVND: 2440000,
        tagline:  "Hanoi → Thung Khe → Mai Châu → back by 10:30 PM",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Unlock Mai Châu (1 Day, $93)",
      },
      {
        id:       "2d1n",
        label:    "2 Days 1 Night",
        price:    154,
        priceVND: 4040000,
        tagline:  "Hanoi → Thung Khe → Mai Châu → overnight → back Day 2",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Unlock Mai Châu (2 Days 1 Night, $154)",
      },
      {
        id:       "3d2n",
        label:    "3 Days 2 Nights",
        price:    243,
        priceVND: 6350000,
        tagline:  "Hanoi → Mai Châu → Pà Cò → Cao Phong → back Day 3",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Unlock Mai Châu (3 Days 2 Nights, $243)",
      },
    ],

    tripInfo: {
      "1day": [
        { icon: "map-pin",         label: "Meeting point",     value: "Old Quarter, 06:00" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Included" },
        { icon: "bus",             label: "Transportation",    value: "Private van, round trip" },
        { icon: "user-check",      label: "Guide",             value: "Dedicated host, full day" },
        { icon: "calendar-check",  label: "Departure days",    value: "Mon & Fri · Flexible for groups of 3+" },
        { icon: "sun",             label: "Best season",       value: "Oct – Apr" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
        { icon: "tag",             label: "Admission fee",     value: "Included" },
        { icon: "mountain",        label: "Maximum altitude",  value: "1,000m · Thung Khe Pass" },
      ],
      "2d1n": [
        { icon: "map-pin",         label: "Meeting point",     value: "Old Quarter, 06:00" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Included" },
        { icon: "bus",             label: "Transportation",    value: "Private van, round trip" },
        { icon: "home",            label: "Accommodation",     value: "Homestay Trường Huy" },
        { icon: "user-check",      label: "Guide",             value: "Dedicated host, full trip" },
        { icon: "calendar-check",  label: "Departure days",    value: "Tue · Flexible for groups of 3+" },
        { icon: "sun",             label: "Best season",       value: "Oct – Apr" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
        { icon: "tag",             label: "Admission fee",     value: "Included" },
        { icon: "mountain",        label: "Maximum altitude",  value: "1,000m · Thung Khe Pass" },
      ],
      "3d2n": [
        { icon: "map-pin",         label: "Meeting point",     value: "Old Quarter, 06:00" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Included" },
        { icon: "bus",             label: "Transportation",    value: "Private van, round trip" },
        { icon: "home",            label: "Accommodation",     value: "Night 1: Homestay Trường Huy · Night 2: A La Homestay" },
        { icon: "user-check",      label: "Guide",             value: "Dedicated host, full trip" },
        { icon: "calendar-check",  label: "Departure days",    value: "Tue · Flexible for groups of 3+" },
        { icon: "sun",             label: "Best season",       value: "Oct – Apr" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
        { icon: "tag",             label: "Admission fee",     value: "Included" },
        { icon: "mountain",        label: "Maximum altitude",  value: "1,200m · Pà Cò" },
      ],
    },

    hub:         "Hanoi",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    selectorMode: 'duration-tabs',
    image:       "/tours/unlock-mai-chau/6.webp",
    gallery: [
      { src: "/tours/unlock-mai-chau/1.webp",  alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/2.webp",  alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/3.webp",  alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/4.webp",  alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/5.webp",  alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/6.webp",  alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/7.webp",  alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/8.webp",  alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/9.webp",  alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/10.webp", alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/11.webp", alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/12.webp", alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/13.webp", alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/14.webp", alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/15.webp", alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/16.webp", alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/17.webp", alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/18.webp", alt: "Unlock Mai Châu tour" },
      { src: "/tours/unlock-mai-chau/19.webp", alt: "Unlock Mai Châu tour" },
    ],
    pitch: {
      "1day": {
        headline: "Twelve hours. The valley most people only photograph from a bus window.",
        bullets: [
          "Thung Khe Pass at 1,000m — before the tour buses arrive",
          "Chiều Cave: 230m up the cliff face. Silent inside. Worth every step.",
          "Gò Lào Waterfall — off every standard itinerary. Bring a change of clothes.",
          "Village cycling at golden hour while the Unlock Challenge runs",
          "Batik wax dyeing + bamboo rice with Thai families who've done this their whole lives",
          "Back in Hanoi by 10:30 PM. Tomorrow you'll still be thinking about it.",
        ],
        closingLine: "One day. Real access. No tour group of forty.",
      },
      "2d1n": {
        headline: "Two days. The version where you actually get to stop and stay.",
        bullets: [
          "Day 1: Thung Khe Pass, then Mai Châu by bike — Bản Văn, a local culture workshop and village lanes while the Unlock Challenge runs",
          "Night at Homestay Trường Huy: open stilt house, rice field views, hoa ban trees lining the road outside",
          "Trường Huy cooks the best meal in the valley. Dinner + breakfast included. Then folk songs and rice wine with the host family.",
          "Day 2: Hang Chiều cave by bicycle, lunch and a swim at Gò Lào Waterfall, then a sunset viewpoint",
          "Cao Phong orange farm on the way home — pick your own. Back in Hanoi around 19:45. You'll wish you'd booked the 3-day.",
        ],
        closingLine: "Overnight in a place most visitors only drive through.",
      },
      "3d2n": {
        headline: "Three days. Two ethnic groups. One trip that covers more ground than most people's two-week itinerary.",
        bullets: [
          "Day 1–2: Mai Châu — village cycling, Hang Chiều cave trek, Gò Lào waterfall, Bò Ấm hot spring, and a White Thai homestay with the best cook in the valley",
          "Day 2 late afternoon: the road climbs to Pà Cò at 1,200m — different valley, different people, different world",
          "Night 2 at A La Homestay: Hmong food, group activities and an evening of cultural exchange with the family",
          "Day 3 dawn: cloud hunting above Hang Kia. On clear mornings the valley disappears below you.",
          "Day 3: Hmong handmade paper workshop in Pà Cò, pounding bánh giầy and a Hmong lunch. Cao Phong orange farm on the drive home.",
          "Back in Hanoi around 18:40 on Day 3. Two cultures, three days, zero filler.",
        ],
        closingLine: "This is the version people come back to tell us about.",
      },
    },
    storytelling: {
      headline: "The valley that doesn't let you stay a stranger.",
      paragraphs: [
        "Mai Châu sits 135km from Hanoi but feels like a different century. The valley floor is a patchwork of rice paddies tended by White Thai families who have lived here for generations — and who open their stilt houses to a small group of travellers exactly like you.",
        "We don't do the tourist homestay circuit. Our hosts are families we know personally. You'll eat with the household, and spend the evening on a bamboo platform with folk songs and rice wine. The Unlock challenge runs through the villages on your afternoon ride — a set of riddles and tasks that forces your group out of passive observer mode and into something much more interesting.",
        "Day two is slower and better for it. A bike ride out to Hang Chiều cave before the valley is fully awake. A waterfall nobody visits because it's not on any list, with lunch beside the water. Then, depending on your option, a sunset viewpoint and a stop in the orange orchards of Cao Phong — or a hot spring and the road up to the Hmong village of Pà Cò, where day three starts above the clouds.",
      ],
      pullImage: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1200&q=85",
    },
    valueAnchor: {
      "1day": {
        headline: "$93. Work out what that covers.",
        paragraphs: [
          "Transport from Hanoi (return), lunch, dinner, all activity fees, cave entrance, dedicated host for 12 hours. The Unlock Challenge included.",
          "Most day tours to Mai Châu charge $40–50 for a bus seat, a buffet, and a photo stop. This is what the other $35–45 buys: actual access, small group, and a guide who knows the valley personally.",
          "10% group discount for 4+ people booking direct.",
        ],
        compareTable: [
          { metric: "Real experience time", typical: "~4 hrs",      us: "~8 hrs" },
          { metric: "Cultural workshop",    typical: "Performance", us: "You do it" },
          { metric: "Welcome gift pack",    typical: "None",        us: "Curated" },
          { metric: "Game / challenge",     typical: "None",        us: "Unlock Challenge" },
          { metric: "Route design",         typical: "Standard",    us: "Optimized for depth" },
        ],
      },
      "2d1n": {
        headline: "$154. Two days, everything included — do the math.",
        paragraphs: [
          "Transport (return), all meals Day 1 lunch through Day 2 lunch, homestay accommodation, all activities across both days, dedicated host. Nothing to pay on arrival.",
          "A comparable overnight tour elsewhere charges $80–100 for transport + room alone. Content — the cave, the waterfall, the challenge, the workshop — is extra, or absent.",
          "7% group discount for 4+ people booking direct.",
        ],
        compareTable: [
          { metric: "Real experience time", typical: "~4 hrs",      us: "~14 hrs across 2 days" },
          { metric: "Cultural workshop",    typical: "Performance", us: "You do it" },
          { metric: "Welcome gift pack",    typical: "None",        us: "Curated" },
          { metric: "Game / challenge",     typical: "None",        us: "Unlock Challenge" },
          { metric: "Route design",         typical: "Standard",    us: "Optimized for depth" },
        ],
      },
      "3d2n": {
        headline: "$243. Three days, two valleys, two cultures. The math is embarrassing.",
        paragraphs: [
          "Both Mai Châu days, plus: Bò Ấm hot spring, a second night at A La Homestay in Pà Cò, all Day 3 meals, Hmong paper workshop, bánh giầy pounding, cloud hunt at Hang Kia and the Cao Phong orange farm stop. Both homestays included.",
          "You'd spend more than this booking accommodation alone across three nights in the north — without the transport, the host, or any of the access.",
          "5% group discount for 4+ people booking direct.",
        ],
        compareTable: [
          { metric: "Real experience time", typical: "~4 hrs",      us: "~20 hrs across 3 days" },
          { metric: "Cultural workshop",    typical: "Performance", us: "You do it" },
          { metric: "Welcome gift pack",    typical: "None",        us: "Curated" },
          { metric: "Game / challenge",     typical: "None",        us: "Unlock Challenge" },
          { metric: "Route design",         typical: "Standard",    us: "Optimized for depth" },
        ],
      },
    },
    // Elevations are approximate (existing values reused; Bò Ấm and Bản Văn are rough estimates).
    // 2D1N / 3D2N Day 1 and Days 2–3 rebuilt from Thế Anh's schedule sheets (Oct 2026).
    elevationProfile: [
      { time: "06:00", label: "Depart Hanoi", elevation: 20, icon: "van", highlight: false, day: 1 },
      { time: "09:00", label: "Thung Khe Pass", elevation: 1000, icon: "mountain", highlight: true, day: 1 },
      { time: "10:00", label: "Chiều Cave", elevation: 470, icon: "cave", highlight: true, day: 1, durationOnly: "1day" },
      { time: "12:00", label: "Lunch · Homestay", elevation: 220, icon: "food", highlight: false, day: 1, durationOnly: "1day" },
      { time: "14:15", label: "Gò Lào Waterfall", elevation: 180, icon: "water", highlight: true, day: 1, durationOnly: "1day" },
      { time: "15:45", label: "Village Cycling", elevation: 240, icon: "bike", highlight: false, day: 1, durationOnly: "1day" },
      { time: "20:45", label: "Dinner · Hoà Bình", elevation: 20, icon: "food", highlight: false, day: 1, durationOnly: "1day" },
      { time: "22:45", label: "Back to Hanoi", elevation: 20, icon: "return", highlight: false, day: 1, durationOnly: "1day" },
      { time: "10:10", label: "Homestay Trường Huy", elevation: 220, icon: "resort", highlight: false, day: 1, durationOnly: "2d1n" },
      { time: "10:25", label: "Bản Văn · by bike", elevation: 230, icon: "bike", highlight: false, day: 1, durationOnly: "2d1n" },
      { time: "11:25", label: "Lunch · Local Food", elevation: 220, icon: "food", highlight: false, day: 1, durationOnly: "2d1n" },
      { time: "13:00", label: "Culture Workshop", elevation: 240, icon: "landmark", highlight: false, day: 1, durationOnly: "2d1n" },
      { time: "14:30", label: "Village Cycling", elevation: 240, icon: "bike", highlight: true, day: 1, durationOnly: "2d1n" },
      { time: "18:30", label: "Dinner · Homestay", elevation: 220, icon: "food", highlight: false, day: 1, durationOnly: "2d1n" },
      { time: "20:00", label: "Folk Night · Rice Wine", elevation: 220, icon: "temple", highlight: true, day: 1, durationOnly: "2d1n" },
      { time: "08:30", label: "Hang Chiều · by bike", elevation: 470, icon: "cave", highlight: true, day: 2, durationOnly: "2d1n" },
      { time: "12:15", label: "Gò Lào · Lunch & Swim", elevation: 180, icon: "water", highlight: true, day: 2, durationOnly: "2d1n" },
      { time: "15:30", label: "Sunset Viewpoint", elevation: 400, icon: "temple", highlight: false, day: 2, durationOnly: "2d1n" },
      { time: "17:15", label: "Cao Phong Orange Farm", elevation: 200, icon: "landmark", highlight: false, day: 2, durationOnly: "2d1n" },
      { time: "19:45", label: "Back to Hanoi", elevation: 20, icon: "return", highlight: false, day: 2, durationOnly: "2d1n" },
      { time: "10:10", label: "Homestay Trường Huy", elevation: 220, icon: "resort", highlight: false, day: 1, durationOnly: "3d2n" },
      { time: "10:25", label: "Bản Văn · by bike", elevation: 230, icon: "bike", highlight: false, day: 1, durationOnly: "3d2n" },
      { time: "11:25", label: "Lunch · Local Food", elevation: 220, icon: "food", highlight: false, day: 1, durationOnly: "3d2n" },
      { time: "13:00", label: "Culture Workshop", elevation: 240, icon: "landmark", highlight: false, day: 1, durationOnly: "3d2n" },
      { time: "14:30", label: "Village Cycling", elevation: 240, icon: "bike", highlight: true, day: 1, durationOnly: "3d2n" },
      { time: "18:30", label: "Dinner · Homestay", elevation: 220, icon: "food", highlight: false, day: 1, durationOnly: "3d2n" },
      { time: "20:00", label: "Thai Culture · Rice Wine", elevation: 220, icon: "temple", highlight: true, day: 1, durationOnly: "3d2n" },
      { time: "09:00", label: "Hang Chiều · Trek", elevation: 470, icon: "cave", highlight: true, day: 2, durationOnly: "3d2n" },
      { time: "12:15", label: "Gò Lào · Lunch & Swim", elevation: 180, icon: "water", highlight: false, day: 2, durationOnly: "3d2n" },
      { time: "15:30", label: "Bò Ấm Hot Spring", elevation: 250, icon: "water", highlight: true, day: 2, durationOnly: "3d2n" },
      { time: "17:30", label: "Pà Cò · A La Homestay", elevation: 1200, icon: "resort", highlight: true, day: 2, durationOnly: "3d2n" },
      { time: "19:30", label: "Hmong Night · Culture", elevation: 1200, icon: "temple", highlight: true, day: 2, durationOnly: "3d2n" },
      { time: "07:30", label: "Cloud Hunt · Hang Kia", elevation: 1200, icon: "hike", highlight: true, day: 3, durationOnly: "3d2n" },
      { time: "09:00", label: "Paper Workshop · Pà Cò", elevation: 1200, icon: "landmark", highlight: false, day: 3, durationOnly: "3d2n" },
      { time: "11:45", label: "Bánh Giầy · Hmong Lunch", elevation: 1200, icon: "food", highlight: false, day: 3, durationOnly: "3d2n" },
      { time: "15:45", label: "Cao Phong Orange Farm", elevation: 200, icon: "landmark", highlight: false, day: 3, durationOnly: "3d2n" },
      { time: "18:40", label: "Back to Hanoi", elevation: 20, icon: "return", highlight: false, day: 3, durationOnly: "3d2n" },
    ],
    activityCards: [
      {
        badges: ["Hiking"],
        time: "09:00 – 09:25",
        title: "Thung Khe Pass — First Stop, First View",
        desc: "The road to Mai Châu crests at 1,000m. You stop here before the day officially starts — mist in the valley below, limestone peaks above, almost no one else around at this hour. It's a 25-minute stop that resets whatever mood you arrived with.",
        highlight: false,
        durationOnly: "1day",
      },
      {
        badges: ["Hiking", "Nature"],
        time: "09:25 – 11:45",
        title: "Chiều Cave — 230m Up Into the Mountain",
        desc: "A stone staircase cut into the cliff face leads up 230m to a cave the tour buses don't reach. Inside: stalactites, silence, and a view back over the valley through the mouth of the rock. The climb takes about 30 minutes. The descent is easier. Both are worth it.",
        highlight: true,
        durationOnly: "1day",
      },
      {
        badges: ["Meal"],
        time: "12:00 – 13:30",
        title: "Thai Ethnic Lunch — Homestay Trường Huy",
        desc: "Cooked by the family, not catered. Sticky rice, grilled river fish, wild vegetables, fermented pork in bamboo. Eat on the open deck with the rice fields in front of you. This is not a restaurant — it's lunch the way the valley eats it.",
        highlight: true,
        durationOnly: "1day",
      },
      {
        badges: ["Nature"],
        time: "14:15 – 15:00",
        title: "Gò Lào Waterfall — Off Every Standard Route",
        desc: "Seven minutes off the main road, down a path that most day tours don't bother with. The waterfall drops into a pool wide enough to swim in. Bring a change of clothes. The water is cold in the best way.",
        highlight: false,
        durationOnly: "1day",
      },
      {
        badges: ["Challenge", "Culture"],
        time: "15:45 – 18:00",
        title: "Village Cycling + Unlock Challenge",
        desc: "Borrow a bike. Ride through White Thai villages at golden hour — paddy fields on both sides, water buffalo in the distance. While you cycle, the Unlock Challenge runs: your group is navigating a set of clues hidden somewhere in the valley. First to complete all tasks wins.",
        highlight: true,
        durationOnly: "1day",
      },
      {
        badges: ["Culture"],
        time: "~18:00",
        title: "Workshop: Batik Wax Dyeing + Bamboo Rice",
        desc: "Two crafts in one session. First: wax-resist fabric dyeing with Thai women — a technique passed down through generations, done with tools that haven't changed. Second: sticky rice cooked inside bamboo over an open fire. You make both. You keep the fabric.",
        highlight: false,
        durationOnly: "1day",
      },
      {
        badges: ["Meal"],
        time: "20:00 – 20:45",
        title: "Dinner on the Road — Hoà Bình",
        desc: "On the way back to Hanoi. A local restaurant stop included in your price — not a tourist trap, not a highway rest stop. Last meal before the city.",
        highlight: false,
        durationOnly: "1day",
      },
      {
        day: 1,
        badges: ["Hiking"],
        time: "09:00 – 09:25",
        title: "Thung Khe Pass — First Stop, First View",
        desc: "The road to Mai Châu crests at 1,000m. You stop here before the day officially starts — mist in the valley below, limestone peaks above, almost no one else around at this hour. It's a 25-minute stop that resets whatever mood you arrived with.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        day: 1,
        badges: ["Accommodation"],
        time: "09:25 – 10:25",
        title: "Arrive at Homestay Trường Huy",
        desc: "A 45-minute drive from the pass brings you into the valley and to the homestay: an open-plan stilt house with a wide deck and rice field views. You drop your bags, rest for 15 minutes, and get on a bike.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        day: 1,
        badges: ["Culture", "Nature"],
        time: "10:25 – 11:25",
        title: "Bản Văn by Bicycle",
        desc: "Your first ride, and an easy one: an hour on village lanes through Bản Văn and back, through paddy fields and past stilt houses. A chance to find your legs before the longer afternoon ride.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        day: 1,
        badges: ["Meal"],
        time: "11:25 – 13:00",
        title: "Local Lunch and a Rest",
        desc: "Local dishes served family-style, then time to rest after the morning's ride and the early start from Hanoi.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        day: 1,
        badges: ["Culture"],
        time: "13:00 – 14:30",
        title: "Cycle to a Local Culture Workshop",
        desc: "You ride to a hands-on workshop run by local families — a craft you do with your own hands, not a performance you watch. About an hour and a half including the ride.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        day: 1,
        badges: ["Challenge", "Culture"],
        time: "14:30 – 17:00",
        title: "Village Cycling + Unlock Challenge",
        desc: "Two and a half hours on bikes through the villages of the valley — paddy fields on both sides, water buffalo in the distance. While you cycle, the Unlock Challenge runs: your group is navigating a set of clues hidden somewhere in the valley. First to complete all tasks wins. Afterwards you have free time before dinner.",
        highlight: true,
        durationOnly: "2d1n",
      },
      {
        day: 1,
        badges: ["Accommodation", "Meal"],
        time: "18:30 – 08:30",
        title: "Homestay Trường Huy — The Guy Who Cooks Best in the Valley",
        desc: "Dinner at 18:30 on the open deck. Trường Huy runs this place himself — and the food he puts out will change your opinion of what homestay cooking can be. Views over a road lined with hoa ban trees and rice fields that go quiet after dark. Breakfast is included. Sleep well.",
        highlight: true,
        durationOnly: "2d1n",
      },
      {
        day: 1,
        badges: ["Culture"],
        time: "20:00 – 21:00",
        title: "Music, Dance and Rice Wine",
        desc: "Folk songs, dance and rice wine with the host family — the evening the whole group remembers. Nothing staged for a screen: it's the family's own music, and you're invited to join in.",
        highlight: true,
        durationOnly: "2d1n",
      },
      {
        day: 1,
        badges: ["Hiking"],
        time: "09:00 – 09:25",
        title: "Thung Khe Pass — First Stop, First View",
        desc: "The road to Mai Châu crests at 1,000m. You stop here before the day officially starts — mist in the valley below, limestone peaks above, almost no one else around at this hour. It's a 25-minute stop that resets whatever mood you arrived with.",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 1,
        badges: ["Accommodation"],
        time: "09:25 – 10:25",
        title: "Arrive at Homestay Trường Huy",
        desc: "A 45-minute drive from the pass brings you into the valley and to the homestay: an open-plan stilt house with a wide deck and rice field views. You drop your bags, rest for 15 minutes, and get on a bike.",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 1,
        badges: ["Culture", "Nature"],
        time: "10:25 – 11:25",
        title: "Bản Văn by Bicycle",
        desc: "Your first ride, and an easy one: an hour on village lanes through Bản Văn and back, through paddy fields and past stilt houses. A chance to find your legs before the longer afternoon ride.",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 1,
        badges: ["Meal"],
        time: "11:25 – 13:00",
        title: "Local Lunch and a Rest",
        desc: "Local dishes served family-style, then time to rest after the morning's ride and the early start from Hanoi.",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 1,
        badges: ["Culture"],
        time: "13:00 – 14:30",
        title: "Cycle to a Local Culture Workshop",
        desc: "You ride to a hands-on workshop run by local families — a craft you do with your own hands, not a performance you watch. About an hour and a half including the ride.",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 1,
        badges: ["Challenge", "Culture"],
        time: "14:30 – 17:00",
        title: "Village Cycling + Unlock Challenge",
        desc: "Two and a half hours on bikes through the villages of the valley — paddy fields on both sides, water buffalo in the distance. While you cycle, the Unlock Challenge runs: your group is navigating a set of clues hidden somewhere in the valley. First to complete all tasks wins. Afterwards you have free time before dinner.",
        highlight: true,
        durationOnly: "3d2n",
      },
      {
        day: 1,
        badges: ["Accommodation", "Meal"],
        time: "18:30 – 08:30",
        title: "Homestay Trường Huy — The Guy Who Cooks Best in the Valley",
        desc: "Dinner at 18:30 on the open deck. Trường Huy runs this place himself — and the food he puts out will change your opinion of what homestay cooking can be. Views over a road lined with hoa ban trees and rice fields that go quiet after dark. Breakfast is included. Sleep well.",
        highlight: true,
        durationOnly: "3d2n",
      },
      {
        day: 1,
        badges: ["Culture"],
        time: "20:00 – 21:00",
        title: "Music, Dance and Rice Wine",
        desc: "Thai folk songs and dance with the host family, and rice wine passed around the table. The family's own music — you're invited to join in, not to watch from a seat.",
        highlight: true,
        durationOnly: "3d2n",
      },
      {
        day: 2,
        badges: ["Hiking", "Nature"],
        time: "08:30 – 11:30",
        title: "Day 2 — Hang Chiều by Bicycle, Quieter Now",
        desc: "You ride to Hang Chiều (Chiều Cave) from the homestay — half an hour out, two hours to explore it. A stone staircase, a cave, silence, and a view back over the valley. Afterwards you ride back to the homestay and return the bikes.",
        highlight: true,
        durationOnly: "2d1n",
      },
      {
        day: 2,
        badges: ["Nature", "Meal"],
        time: "11:30 – 15:00",
        title: "Lunch and a Swim at Gò Lào Waterfall",
        desc: "A 45-minute drive to Gò Lào, then lunch laid out beside the water (12:15–13:45) and more than an hour to swim and sit in the nature around the falls. The pool is wide enough to swim in. Bring a change of clothes.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        day: 2,
        badges: ["Nature"],
        time: "15:00 – 15:45",
        title: "Sunset Viewpoint",
        desc: "A half-hour drive to the viewpoint, then a short stop to take the valley in from above, at the hour when the light is best.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        day: 2,
        badges: ["Nature", "Meal"],
        time: "15:45 – 17:45",
        title: "Cao Phong Orange Farm — Pick Your Own",
        desc: "The road passes through Cao Phong — Vietnam's most famous orange-growing district. After about an hour and a half of driving, you walk the orchard for half an hour, pick directly from the tree, and eat them on the spot. It costs nothing extra.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        day: 2,
        badges: ["Transfer"],
        time: "17:45 – 19:45",
        title: "Back to Hanoi",
        desc: "A two-hour drive back, arriving in Hanoi around 19:45. End of trip.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        day: 2,
        badges: ["Meal", "Nature"],
        time: "08:00 – 08:30",
        title: "Breakfast with the Best View in Mai Châu",
        desc: "Breakfast on the deck, looking over the valley from the homestay — the best view in Mai Châu, in the quiet before the group sets off.",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 2,
        badges: ["Hiking", "Nature"],
        time: "08:30 – 11:30",
        title: "Hang Chiều — Bike and Trek",
        desc: "A half-hour ride to Hang Chiều (Chiều Cave), then two hours trekking and exploring it: a stone staircase, a cave, silence, and a view back over the valley. Afterwards you ride back to the homestay and return the bikes.",
        highlight: true,
        durationOnly: "3d2n",
      },
      {
        day: 2,
        badges: ["Nature", "Meal"],
        time: "11:30 – 15:00",
        title: "Lunch and a Swim at Gò Lào Waterfall",
        desc: "A 45-minute drive to Gò Lào, then lunch laid out beside the water (12:15–13:45) and more than an hour to swim and sit in the nature around the falls. Bring a change of clothes.",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 2,
        badges: ["Nature"],
        time: "15:00 – 16:30",
        title: "Bò Ấm Hot Spring",
        desc: "A half-hour drive, then an hour soaking in the Bò Ấm hot spring — the right way to finish a day of cycling and trekking before the road climbs.",
        highlight: true,
        durationOnly: "3d2n",
      },
      {
        day: 2,
        badges: ["Accommodation", "Culture"],
        time: "16:30 – 07:00",
        title: "Night 2 — A La Homestay · Pà Cò with the Hmong",
        desc: "An hour's drive climbs from Mai Châu to Pà Cò at 1,200m — a different valley, a different ethnic group, a completely different atmosphere. You check in at 17:30 and have time to settle in. Dinner is local Hmong food (19:00), followed by group activities and a cultural exchange with the family until around 22:00. Sleep under more stars than you've seen in a while.",
        highlight: true,
        durationOnly: "3d2n",
      },
      {
        day: 3,
        badges: ["Nature"],
        time: "07:00 – 09:00",
        title: "Cloud Hunting — Pà Cò and Hang Kia at Dawn",
        desc: "A half-hour drive to the cloud viewpoint above Pà Cò and Hang Kia, where you have breakfast while watching the clouds (07:30–08:30). On clear mornings, the valley below disappears entirely — you're standing above the clouds while the sun comes up through them. On foggy mornings, you're inside the cloud. Either way, it's the kind of thing you come back for. Then a short drive to the centre of Pà Cò.",
        highlight: true,
        durationOnly: "3d2n",
      },
      {
        day: 3,
        badges: ["Culture"],
        time: "09:00 – 11:30",
        title: "Hmong Paper Making Workshop — Pà Cò",
        desc: "Giấy giang — handmade paper from the rattan plant, a craft that belongs specifically to the Hmong people of this area. You pulp the fiber, press it into sheets, dry it in the mountain air. A two-and-a-half-hour session that produces something you'll actually bring home.",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 3,
        badges: ["Culture", "Meal"],
        time: "11:30 – 13:30",
        title: "Pounding Bánh Giầy + Hmong Lunch",
        desc: "Back at the homestay, you pound sticky rice into bánh giầy the Hmong way (11:45–12:15), then sit down to a Hmong lunch (12:15–13:30).",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 3,
        badges: ["Nature", "Meal"],
        time: "13:30 – 16:15",
        title: "Cao Phong Orange Farm — Pick Your Own",
        desc: "On the drive back to Hanoi, the road passes through Cao Phong — Vietnam's most famous orange-growing district. After a two-hour-plus drive you walk the orchard, pick directly from the tree, and eat them on the spot. It costs nothing extra. It tastes better than any orange you've bought in a shop.",
        highlight: false,
        durationOnly: "3d2n",
      },
      {
        day: 3,
        badges: ["Transfer"],
        time: "16:10 – 18:40",
        title: "Back to Hanoi",
        desc: "About two and a half hours back to Hanoi, arriving around 18:40. End of trip.",
        highlight: false,
        durationOnly: "3d2n",
      },
    ],
    welcomePack: DEFAULT_WELCOME_PACK,
    seasonality: DEFAULT_SEASONALITY_NORTH,
    faqs: DEFAULT_FAQS,
    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
    upcomingDates: ["2026-07-25", "2026-07-30", "2026-08-02"],
  },

  // ── Mai – Mộc in 1 Trip ──────────────────────────────────────────────────
  {
    slug:        "mai-moc-in-1-trip",
    name:        "Mai – Mộc in 1 Trip",
    region:      "north",
    duration:    ["3D2N"],
    price:       "from $248",
    tagline:     "Two valleys, two ethnic groups, one trek most people never find.",
    description: "Mai Châu to Mộc Châu in three days. White Thai villages, a cave most tours don't climb to, natural hot springs, a night with a Hmong family at 1,200m, cloud hunting at dawn, and a forest trek connecting two villages that doesn't appear on any standard itinerary.",
    highlights: [
      "Trek: Phiêng Cành → Hang Táu — primary forest, guide-only, not on any operator's list",
      "Bò Ấm natural hot springs",
      "Cloud hunting above Hang Kia at dawn",
      "Two homestays: White Thai + Hmong",
      "Unlock Challenge · Village edition",
    ],
    included: [
      "Transport from Hanoi (return)",
      "All meals Day 1 lunch → Day 3 dinner",
      "2 nights accommodation",
      "All activity & entrance fees",
      "Dedicated host, 3 days",
      "Unlock Challenge",
    ],
    hub:        "Hanoi",
    languages:  ["EN", "FR", "DE"],
    comingSoon: false,
    selectorMode: 'vehicle-only',
    image:      "/tours/mai-moc-in-1-trip/6.webp",

    durationOptions: [
      {
        id:       "3d2n",
        label:    "3 Days 2 Nights",
        price:    248,
        priceVND: 6510000,
        tagline:  "Hanoi → Mai Châu → Pà Cò → Hang Táu → back Day 3",
        ctaLabel: "I'm in →",
        ctaNote:  "Tell us your travel dates and group size — we'll get back to you within 24 hours.",
        waText:   "Hi Morning Vietnam — I'd like to inquire about Mai – Mộc in 1 Trip (3 Days 2 Nights)",
      },
    ],

    priceUSD: 248,
    priceVND: 6510000,

    gallery: [
      { src: "/tours/mai-moc-in-1-trip/1.webp",  alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/2.webp",  alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/3.webp",  alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/4.webp",  alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/5.webp",  alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/6.webp",  alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/7.webp",  alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/8.webp",  alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/9.webp",  alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/10.webp", alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/11.webp", alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/12.webp", alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/13.webp", alt: "Mai – Mộc in 1 Trip" },
      { src: "/tours/mai-moc-in-1-trip/14.webp", alt: "Mai – Mộc in 1 Trip" },
    ],

    pitch: {
      "3d2n": {
        headline: "The standard Mai Châu day tour shows you the valley from a distance. This one puts you in it for three days.",
        bullets: [
          "Two valleys, two ethnic groups: White Thai in Mai Châu, H'Mông in Pà Cò at 1,200m",
          "The Phiêng Cành → Hang Táu trek: 5 hours through primary forest, no trail markers, not on any operator's menu",
          "Day 3 dawn: Hang Kia valley disappears into the clouds. You're standing above it.",
        ],
        closingLine: "Two valleys. One trip. Nothing like it on the market.",
      },
    },

    valueAnchor: {
      "3d2n": {
        headline: "Three days. Two homestays. A jungle trek no operator has built before.",
        paragraphs: [
          "Transport Hanoi return, all meals Day 1 lunch through Day 3 dinner, two nights accommodation (Homestay Trường Huy + A La Pà Cò), all activity and entrance fees, Unlock Challenge, dedicated host for 3 days. Nothing to decide or pay on arrival.",
          "The Phiêng Cành → Hang Táu trek alone isn't something you can book independently — it needs a local guide who knows the route, motorbike taxi coordination at Hang Táu, and timing built around the rest of the itinerary. That's what the host handles.",
          "Small groups. We never combine groups.",
        ],
        compareTable: [
          { metric: "Real experience time", typical: "~4 hrs",      us: "~22 hrs across 3 days" },
          { metric: "Cultural workshop",    typical: "Performance", us: "You do it" },
          { metric: "Welcome gift pack",    typical: "None",        us: "Curated" },
          { metric: "Game / challenge",     typical: "None",        us: "Unlock Challenge" },
          { metric: "Route design",         typical: "Standard",    us: "Optimized for depth" },
        ],
      },
    },

    storytelling: {
      headline: "One road connects two completely different worlds.",
      paragraphs: [
        "Mai Châu sits in a wide flat valley — rice paddies, White Thai stilt houses, roads lined with hoa ban blossom. It's easy, warm, and built for cycling. You arrive on Day 1 and wonder why you ever thought a day trip would be enough.",
        "Then the road climbs. Pà Cò is 1,200m up and feels nothing like the valley below — narrower, cooler, mist-covered in the morning, home to Hmong families whose language, food, and crafts have almost nothing in common with the Thai people 40km behind you. Two ethnic groups, one trip.",
        "Day 3 is the trek. Phiêng Cành to Hang Táu is not on any standard itinerary — a 2-hour route through primary forest connecting two Hmong villages, done on foot with a guide who knows every turn. You come out the other side at Hang Táu knowing you covered ground most visitors never reach.",
      ],
      pullImage: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1200&q=85",
    },

    elevationProfile: [
      { time: "06:00", label: "Depart Hanoi",          elevation: 20,   day: 1 },
      { time: "09:00", label: "Thung Khe Pass",         elevation: 1000, day: 1, highlight: true  },
      { time: "10:10", label: "Homestay Trường Huy",    elevation: 220,  day: 1 },
      { time: "14:30", label: "Village Cycling",        elevation: 240,  day: 1 },
      { time: "20:00", label: "Cultural Exchange",      elevation: 220,  day: 1 },
      { time: "08:30", label: "Chiều Cave",             elevation: 470,  day: 2, highlight: true  },
      { time: "13:45", label: "Gò Lào Waterfall",       elevation: 180,  day: 2, highlight: true  },
      { time: "15:30", label: "Bò Ấm Hot Springs",      elevation: 200,  day: 2 },
      { time: "17:30", label: "A La Homestay · Pà Cò",  elevation: 1200, day: 2, highlight: true  },
      { time: "06:30", label: "Cloud Hunt · Hang Kia",  elevation: 1200, day: 3, highlight: true  },
      { time: "09:30", label: "Trek: Phiêng Cành",      elevation: 900,  day: 3, highlight: true  },
      { time: "11:30", label: "Hang Táu",               elevation: 700,  day: 3 },
      { time: "19:45", label: "Dinner · Hoà Bình",      elevation: 20,   day: 3 },
      { time: "21:45", label: "Back to Hanoi",          elevation: 20,   day: 3 },
    ],

    activityCards: [
      {
        badges: ["Hiking"],
        time: "09:00 – 09:25",
        title: "Thung Khe Pass — The Gateway View",
        desc: "The road crests at 1,000m before dropping into the valley. First stop. Mist below, limestone peaks above. The kind of view that makes the 3-hour drive feel worth it before the day even starts.",
        highlight: false,
      },
      {
        badges: ["Culture", "Meal"],
        time: "11:25 – 14:30",
        title: "Lunch + Bản Văn Cycling · Day 1",
        desc: "Lunch at Homestay Trường Huy — cooked by the family, not catered. Then out on bicycles through Bản Văn: flat paddy roads, water buffalo, almost no other tourists in the late morning.",
        highlight: false,
      },
      {
        badges: ["Challenge", "Culture"],
        time: "14:30 – 17:00",
        title: "Village Cycling + Unlock Challenge",
        desc: "Golden hour on two wheels through White Thai villages. The Unlock Challenge runs while you cycle — your group navigates clues hidden somewhere in the valley. First to complete all tasks wins.",
        highlight: true,
      },
      {
        badges: ["Accommodation", "Meal"],
        time: "18:30 – 08:00",
        title: "Homestay Trường Huy — Night 1",
        desc: "Open-plan stilt house, wide deck, rice field views. Trường Huy runs this place himself — dinner and breakfast included, and the food will recalibrate your expectations of what homestay cooking can be.",
        highlight: true,
      },
      {
        badges: ["Hiking", "Nature"],
        time: "08:30 – 11:00",
        title: "Chiều Cave — 230m Up Into the Mountain",
        desc: "Stone staircase cut into the cliff face, 230m up to a cave carved into the mountainside. Stalactites, silence, and a view back over the valley through the mouth of the rock. Takes about 30 minutes each way.",
        highlight: true,
      },
      {
        badges: ["Nature"],
        time: "12:15 – 15:00",
        title: "Gò Lào Waterfall + Bò Ấm Hot Springs",
        desc: "Lunch beside the waterfall, then 7 minutes to a pool wide enough to swim in — off the standard route, almost always empty. Followed by Bò Ấm: a managed natural hot spring tucked into the valley. Cold swim, hot soak.",
        highlight: false,
      },
      {
        badges: ["Accommodation", "Culture"],
        time: "17:30 – 06:30",
        title: "Night 2 — A La Homestay · Pà Cò with the Hmong",
        desc: "The road climbs 40km from Mai Châu to Pà Cò at 1,200m. Different valley, different people, different atmosphere entirely. Dinner is Hmong food. The evening is a cultural exchange — music, rice wine, conversation with a family living above the clouds.",
        highlight: true,
      },
      {
        badges: ["Nature"],
        time: "06:30 – 08:00",
        title: "Cloud Hunting — Hang Kia at Dawn",
        desc: "Drive 10 minutes to the viewpoint above Hang Kia before breakfast. On clear mornings the valley disappears — you're above the cloud layer as the sun rises through it. On misty mornings, you're inside the cloud.",
        highlight: true,
      },
      {
        badges: ["Hiking", "Nature"],
        time: "09:30 – 14:30",
        title: "Trek: Phiêng Cành → Hang Táu",
        desc: "A 2-hour route through primary forest connecting two Hmong villages — no trail markers, no tourist infrastructure, guide-only. Start at Phiêng Cành at ~900m, come out at Hang Táu at ~700m. Lunch on the trail. Xe ôm down to the pickup point.",
        highlight: true,
      },
      {
        badges: ["Meal"],
        time: "19:45 – 20:30",
        title: "Dinner on the Road — Hoà Bình",
        desc: "Last stop before Hanoi. Local restaurant, included in your price. A proper meal before the final stretch.",
        highlight: false,
      },
    ],

    tripInfo: {
      "3d2n": [
        { icon: "map-pin",         label: "Meeting point",     value: "Old Quarter, 06:00" },
        { icon: "calendar",        label: "Departure",         value: "Mon · Groups of 3+ can choose any day" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Included" },
        { icon: "bus",             label: "Transportation",    value: "Private van, round trip" },
        { icon: "home",            label: "Accommodation",     value: "Trường Huy + A La, Pà Cò" },
        { icon: "user-check",      label: "Guide",             value: "Dedicated host, 3 days" },
        { icon: "sun",             label: "Best season",       value: "Oct – Apr" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
        { icon: "credit-card",     label: "Payment method",    value: "Cash" },
        { icon: "tag",             label: "Admission fee",     value: "Included" },
        { icon: "mountain",        label: "Maximum altitude",  value: "Thung Khe 1,000m · Pà Cò 1,200m" },
      ],
    },

    welcomePack:     DEFAULT_WELCOME_PACK,
    seasonality:     DEFAULT_SEASONALITY_NORTH,
    faqs:            DEFAULT_FAQS,
    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
  },

  // ── Mũi Đôi — First Sunrise ─────────────────────────────────────────────
  {
    slug:        "mui-doi-first-sunrise",
    name:        "Vietnam's Easternmost Point",
    subtitle:    "Trek & Camp to Vietnam's Easternmost Point — First Sunrise at Mũi Đôi",
    region:      "central",
    tags:        ["hiking"],
    duration:    ["2D1N"],
    price:       "From $134/person",
    priceUSD:    134,
    priceVND:    3500000,
    hidePrice:   true,
    tagline:     "Trek wild coastline, camp on a deserted beach, and watch the first sunrise to touch Vietnamese territory.",
    description: "Two days on Vietnam's most remote coastal trail, ending at Mũi Đôi — the easternmost point of the Vietnamese mainland. No road reaches here. Trek from Đầm Môn fishing village through scrub forest and wild coast to Bãi Rạng beach camp on Day 1. Pre-dawn on Day 2, follow the cliff path 500m to the headland. Mũi Đôi is the first land in Vietnam to see the sun each morning. BBQ beach dinner, boat transfer to Bãi Thắm, and back to Nha Trang by afternoon.",
    highlights: [
      "Mũi Đôi — Vietnam's easternmost mainland point: the first sunrise in the country lands here",
      "Pre-dawn cliff trek at 04:30 — 500m coastal trail in darkness to the headland",
      "Wild beach camp at Bãi Rạng — BBQ seafood dinner by the South China Sea",
      "Vân Phong Bay — one of Vietnam's 21 National Tourist Areas, pristine and without mass tourism",
      "Bãi Thắm — one of Vietnam's most beautiful beaches, accessible only by boat or sand dune crossing",
    ],
    included: [
      "Transport Nha Trang ↔ Đầm Môn (van both ways)",
      "All meals: 2 breakfasts, 2 lunches, 1 BBQ beach dinner",
      "Camping equipment: tents + sleeping mats (bring own sleeping bag or liner)",
      "Boat transfer Bãi Rạng → Bãi Thắm",
      "Local guide (Đầm Môn-based)",
      "Dedicated Morning Vietnam host",
      "Welcome pack",
    ],
    hub:        "Nha Trang",
    languages:  ["EN", "FR", "DE"],
    comingSoon: false,
    tripGrading: { level: 1, label: "Basic" },
    image:      "/tours/mui-doi/1.webp",

    selectorMode: 'vehicle-only',

    panoramicImage: "/tours/mui-doi/panoramic.webp",

    gallery: [
      { src: "/tours/mui-doi/1.webp",  alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/2.webp",  alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/3.webp",  alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/4.webp",  alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/5.webp",  alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/6.webp",  alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/7.webp",  alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/8.webp",  alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/9.webp",  alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/10.webp", alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/11.webp", alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/12.webp", alt: "Vietnam's Easternmost Point — Mũi Đôi" },
      { src: "/tours/mui-doi/13.webp", alt: "Vietnam's Easternmost Point — Mũi Đôi" },
    ],

    durationOptions: [
      {
        id:       "2d1n",
        label:    "2D1N",
        price:    134,
        priceVND: 3500000,
        tagline:  "Nha Trang → Đầm Môn · coastal trek · wild beach camp · Mũi Đôi sunrise · Bãi Thắm → Nha Trang",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Vietnam's Easternmost Point — Mũi Đôi (2D1N, $134/person)",
      },
    ],

    tripInfo: {
      "2d1n": [
        { icon: "map-pin",         label: "Pickup",       value: "Nha Trang hotel · Saturdays · 05:30" },
        { icon: "users",           label: "Group size",   value: "3 – 12 people joined · 6+ for private departure" },
        { icon: "car",             label: "Transport",    value: "Van Nha Trang ↔ Đầm Môn + boat transfer Day 2" },
        { icon: "tools-kitchen-2", label: "Meals",        value: "2 breakfasts · 2 lunches · 1 BBQ beach dinner" },
        { icon: "home",            label: "Camping",      value: "Wild beach camp · Bãi Rạng · tents + mats provided" },
        { icon: "mountain",        label: "Trekking",     value: "~12km over 2 days · coastal + cliff section · moderate" },
        { icon: "calendar-check",  label: "Departures",   value: "Every Saturday · private groups of 6+ flexible" },
        { icon: "user-check",      label: "Min. age",     value: "Children 5+ welcome · must be with parent / guardian" },
        { icon: "plane",           label: "Add-on",       value: "Nha Trang flight package available on request" },
      ],
    },

    pitch: {
      headline: "Vietnam's first sunrise lands here, on this headland, at the eastern edge of everything.",
      bullets: [
        "Mũi Đôi: Vietnam's easternmost mainland point — the first land in the country to see each day's light",
        "4:30am departure in darkness — 500m cliff trail, the South China Sea dropping away on both sides",
        "No road gets here. Two days of coastal trekking and one wild beach night to earn it.",
      ],
      closingLine: "Two days. One cliff. The first light in Vietnam.",
    },

    valueAnchor: {
      "2d1n": {
        headline: "Two days, a wild beach camp, and a sunrise at the easternmost point in Vietnam.",
        paragraphs: [
          "Included: van Nha Trang ↔ Đầm Môn, all meals (2 breakfasts, 2 lunches, 1 BBQ beach dinner), tents and sleeping mats, boat transfer to Bãi Thắm, local guide, Morning Vietnam host, welcome pack. Sleeping bag or liner recommended — not included.",
          "There is no standard tour to Mũi Đôi. Day boat trips to Vân Phong Bay take you around the headland — you see it from the water. To stand at the tip at sunrise requires 2 days. This is the only packaged route that gets you there.",
        ],
        compareTable: [
          { metric: "Getting to Mũi Đôi", typical: "Day boat · anchored offshore",    us: "2-day trek · standing on the headland" },
          { metric: "The sunrise",         typical: "From water · looking at a cliff", us: "From the tip · first light in Vietnam" },
          { metric: "Overnight",           typical: "Hotel in Nha Trang",              us: "Wild camp · Bãi Rạng · South China Sea" },
          { metric: "Other tourists",      typical: "Nha Trang beach crowd",           us: "Likely just your group" },
          { metric: "Seafood dinner",      typical: "Restaurant · Nha Trang",          us: "BBQ on the beach · at camp" },
          { metric: "Group size",          typical: "Open groups · varies",            us: "3 – 12 people · your group only" },
        ],
      },
    },

    storytelling: {
      headline: "Vân Phong Bay — one of Vietnam's last pristine bays, and the door to a coastline almost nobody reaches.",
      paragraphs: [
        "Vân Phong Bay sits on the northern coast of Khánh Hòa province, about 50km north of Nha Trang. It is one of Vietnam's 21 designated National Tourist Areas — selected for its deep, sheltered natural harbour and coral reef ecosystems that remain largely intact. The bay is known for lobster farming and fishing. What it isn't known for is resorts. There aren't any.",
        "Đầm Môn is the fishing village at the base of the peninsula, in Vạn Ninh district. The road ends here. South of the village, the coast becomes scrub forest and wild trail — a narrow strip of land with the South China Sea on the east and the sheltered bay on the west. The trail to Mũi Đôi covers roughly 12km over 2 days, passing two remote beaches before reaching the headland.",
        "Mũi Đôi is Vietnam's easternmost mainland point, at approximately 109°28'E longitude. Because of this, it receives the first sunlight of any point on the Vietnamese mainland each morning. The headland is a rocky cliff above the sea, accessible only on foot via the trail from Bãi Rạng camp. The final 500m of trail follows the cliff edge above open ocean.",
        "Bãi Thắm — sometimes called Chú Năm beach — is reached by boat on Day 2 morning. It is a wide arc of white sand accessible only by water or by crossing the sand dunes from the road. No development, no facilities, no entrance gate. It is regularly described by those who've been there as one of the most beautiful beaches in Vietnam. Most people have never heard of it.",
      ],
      pullImage: "/tours/mui-doi/storytelling.webp",
    },

    elevationProfile: [
      { time: "05:30", label: "Nha Trang pickup",      elevation: 5,  icon: "van",    highlight: false, day: 1 },
      { time: "07:30", label: "Đầm Môn · breakfast",   elevation: 10, icon: "food",   highlight: false, day: 1 },
      { time: "08:00", label: "Trek begins",            elevation: 10, icon: "hike",   highlight: false, day: 1 },
      { time: "10:00", label: "Coastal hill section",   elevation: 75, icon: "hike",   highlight: false, day: 1 },
      { time: "11:30", label: "Bãi Na · packed lunch",  elevation: 5,  icon: "food",   highlight: false, day: 1 },
      { time: "13:30", label: "Scrub forest trail",     elevation: 80, icon: "hike",   highlight: false, day: 1 },
      { time: "16:30", label: "Bãi Rạng · camp",       elevation: 5,  icon: "resort", highlight: false, day: 1 },
      { time: "18:00", label: "BBQ beach dinner",       elevation: 5,  icon: "food",   highlight: true,  day: 1 },

      { time: "04:30", label: "Depart camp in darkness", elevation: 5,  icon: "hike",   highlight: false, day: 2 },
      { time: "05:30", label: "Mũi Đôi · first sunrise", elevation: 60, icon: "hike",   highlight: true,  day: 2 },
      { time: "07:00", label: "Return to camp",           elevation: 5,  icon: "hike",   highlight: false, day: 2 },
      { time: "07:30", label: "Boat to Bãi Thắm",        elevation: 2,  icon: "van",    highlight: false, day: 2 },
      { time: "08:00", label: "Bãi Thắm · swim + rest",  elevation: 2,  icon: "resort", highlight: true,  day: 2 },
      { time: "10:30", label: "Sand dune crossing",       elevation: 25, icon: "hike",   highlight: false, day: 2 },
      { time: "12:00", label: "Lunch · Đầm Môn",         elevation: 10, icon: "food",   highlight: false, day: 2 },
      { time: "14:00", label: "Return to Nha Trang",      elevation: 5,  icon: "return", highlight: false, day: 2 },
    ],
    elevationMax: 120,

    activityCards: [
      // ── Day 1 ──────────────────────────────────────────────────────────────
      {
        badgeLabel: "Drive",
        time: "05:30 – 07:30 · Day 1",
        title: "Nha Trang to Đầm Môn — Van, Coast Road North",
        desc: "Early pickup from your Nha Trang hotel. The drive north follows the coast road through Vạn Ninh district toward Đầm Môn — roughly 2 hours. As the road narrows and the fishing villages get smaller, the bay opens to the east: still water, scattered islands, no development. You arrive at the fishing village, have breakfast with the team, get your gear sorted, and meet your local guide. Trek starts at 08:00.",
        highlight: false,
      },
      {
        badgeLabel: "Trek",
        time: "08:00 – 11:30 · Day 1",
        title: "Morning Section: Đầm Môn to Bãi Na",
        desc: "The first trekking section covers roughly 5km along the eastern coast of the peninsula. The trail leaves the village and immediately enters coastal scrub — low trees, thorny brush, the occasional open section where the sea appears on your right. Two low ridges break the route, each topping out with views over Vân Phong Bay and the South China Sea. The descent from the second ridge brings you down to Bãi Na: a small, wild beach where you stop for lunch. No other parties. No facilities. Just a beach and a packed meal.",
        highlight: false,
      },
      {
        badgeLabel: "Trek",
        time: "13:00 – 16:30 · Day 1",
        title: "Afternoon Section: Bãi Na to Bãi Rạng",
        desc: "After lunch and a rest, the trail continues south through a denser section of coastal forest. The canopy closes overhead, the path narrows. This is the quieter, more remote stretch of the day — scrub forest alternating with rocky sections above the sea. No signage, no waypoints, just the guide and the trail. About 3km and 2.5 hours later, the trees open onto Bãi Rạng: a wide, east-facing beach exposed to open ocean. Tents go up while the light is still good.",
        highlight: false,
      },
      {
        badgeLabel: "Food",
        time: "16:30 – 20:00 · Night 1",
        title: "Camp Setup & BBQ Dinner — Bãi Rạng",
        desc: "Tents up, then swim. The water at Bãi Rạng is clear and the current is mild — it's the right moment to wash off the trail and let the day settle. Dinner is built around seafood sourced from Vân Phong Bay: squid, prawns, fish, grilled over a wood fire on the sand. Rice, charred vegetables, dipping sauces. The cook is your local guide, who has been running this route for years. The fire stays lit after dinner. Sleep comes early — wake-up call is 04:00.",
        highlight: true,
      },
      // ── Day 2 ──────────────────────────────────────────────────────────────
      {
        badgeLabel: "Hiking",
        time: "04:30 – 05:30 · Day 2",
        title: "Pre-dawn Cliff Trek to Mũi Đôi — In Darkness",
        desc: "Headlamps on at 04:30. The trail from Bãi Rạng to Mũi Đôi covers 500m along a coastal cliff above the South China Sea. Rocky underfoot, exposed in places — your guide leads and you follow closely. The path climbs to the headland ridge then descends slightly to the tip. After 20–25 minutes of careful walking, the trail ends at the cliff edge. You arrive in darkness, before the horizon changes. The sea is audible on three sides. You wait.",
        highlight: true,
      },
      {
        badgeLabel: "Sunrise",
        time: "~05:30 · Day 2",
        title: "First Sunrise at Mũi Đôi — Vietnam's Easternmost Point",
        desc: "Vietnam's easternmost mainland point, at approximately 109°28'E. The sun rises here before any other point on the Vietnamese mainland — every single day, without exception. The light appears as a thin line above the horizon, then widens fast. The South China Sea runs to the edge of vision in three directions. There is nothing between this headland and the Philippines. Most people go quiet when it happens. Photographs help, but they don't capture the silence.",
        highlight: true,
      },
      {
        badgeLabel: "Drive",
        time: "07:00 – 08:00 · Day 2",
        title: "Return to Camp & Boat Transfer to Bãi Thắm",
        desc: "After the sunrise, the group returns to Bãi Rạng along the same cliff trail — faster in daylight, easier underfoot. Camp is packed down: tents, mats, kitchen gear. A small boat meets you at the shoreline and takes the group 15 minutes south along the coast to Bãi Thắm. There is no road to Bãi Thắm, which is why it looks the way it does.",
        highlight: false,
      },
      {
        badgeLabel: "Beach",
        time: "08:00 – 16:00 · Day 2",
        title: "Bãi Thắm Beach, Sand Dunes & Return to Nha Trang",
        desc: "Bãi Thắm is a long arc of white sand and shallow turquoise water — clear enough to see the bottom at chest depth, calm enough to float. Breakfast is served on the beach. Swim, rest, do nothing. When the group is ready, the exit is either a 30-minute walk over the sand dunes to the Đầm Môn road (scenic, worth it) or a shared truck for 1,500,000 ₫ per trip (up to 10 people). Lunch in Đầm Môn village, then the van back south to Nha Trang. Arrive mid-afternoon.",
        highlight: true,
      },
    ],

    itinerary: [
      {
        day: 1,
        title: "Day 1 — Nha Trang → Đầm Môn → Coastal Trek → Bãi Rạng Camp",
        slots: [
          "05:30  Hotel pickup · Nha Trang",
          "07:30  Arrive Đầm Môn fishing village · breakfast + gear check",
          "08:00  Trek begins — coastal trail heading south toward Mũi Đôi",
          "10:00  Cross first hill section (~75m) · views open over Vân Phong Bay",
          "11:30  Lunch at Bãi Na · packed meal, beach rest",
          "13:00  Continue through coastal scrub forest · eastern face of the peninsula",
          "16:30  Arrive Bãi Rạng · set up camp · swim",
          "18:00  BBQ beach dinner — seafood grilled on the sand",
          "Overnight at Bãi Rạng · wild beach camp · wake-up 04:00",
        ],
      },
      {
        day: 2,
        title: "Day 2 — Pre-dawn to Mũi Đôi · Sunrise · Bãi Thắm · Nha Trang",
        slots: [
          "04:00  Wake up",
          "04:30  Depart camp · headlamps on · 500m cliff trail to Mũi Đôi headland",
          "05:30  Arrive Mũi Đôi · sunrise (time varies by season)",
          "06:30  Return to camp · pack down",
          "07:30  Boat transfer Bãi Rạng → Bãi Thắm (~15 minutes)",
          "08:00  Arrive Bãi Thắm · breakfast · swimming · free time",
          "10:30  Sand dune crossing on foot to Đầm Môn road (~30 min) · OR truck add-on 1,500,000 ₫ / trip / up to 10 pax",
          "12:00  Lunch at Đầm Môn",
          "14:00  Depart Đầm Môn → Nha Trang",
          "16:00  Arrive Nha Trang · end of tour",
        ],
      },
    ],

    seasonality: {
      intro: "Vân Phong Bay is one of the most sheltered bays on Vietnam's central coast. What changes across seasons is sea conditions and overnight comfort at camp.",
      months: [
        { name: "Jan", level: "best" },
        { name: "Feb", level: "best" },
        { name: "Mar", level: "best" },
        { name: "Apr", level: "best" },
        { name: "May", level: "best" },
        { name: "Jun", level: "good" },
        { name: "Jul", level: "good" },
        { name: "Aug", level: "good" },
        { name: "Sep", level: "wet"  },
        { name: "Oct", level: "wet"  },
        { name: "Nov", level: "best" },
        { name: "Dec", level: "best" },
      ],
      notes: [
        { title: "Best conditions (Nov – May)", desc: "Dry season on the south-central coast. Clear skies, calm seas, comfortable nights at camp. Sunrise visibility is highest December through March. These months are the reason to go." },
        { title: "Shoulder season (Jun – Aug)", desc: "Hot and humid, occasional afternoon showers. Vân Phong Bay stays relatively sheltered even when the open coast is choppy. Camp is manageable — main differences are heat on the trail and insects at night." },
        { title: "Typhoon season (Sep – Oct)", desc: "Highest rainfall and wave activity on the central coast. We run tours year-round but will flag conditions closer to your date. If the sea requires it, departure may be adjusted for safety." },
      ],
    },

    faqs: [
      { q: "How fit do I need to be?", a: "Moderate fitness. The trek covers roughly 12km over two days on uneven coastal trail — scrub forest, rocky sections, and one cliff path. No technical climbing, but the pre-dawn section requires steady footing on uneven rock in the dark. If you can hike 4–5 hours comfortably, you can do this. Not ideal if you have knee problems." },
      { q: "What's the truck option on Day 2?", a: "After Bãi Thắm, you can either walk across the sand dunes back to the Đầm Môn road (~30 minutes) or share a truck (xe bán tải) for 1,500,000 ₫ per trip, fitting up to 10 people. We decide together at the beach based on how the group is feeling." },
      { q: "What camping gear is provided?", a: "Tents and sleeping mats are included. Bring your own sleeping bag or lightweight liner — Bãi Rạng nights are warm but a liner adds comfort. A headlamp is essential for the 04:30 cliff walk — bring one or ask us in advance." },
      { q: "I'm not staying in Nha Trang — can I still join?", a: "Yes. We depart from Nha Trang on Saturday mornings at 05:30. If you need a flight, we can add a Nha Trang (Cam Ranh Airport · CXR) flight package to your booking — just ask when you enquire." },
      { q: "What's the private group option?", a: "Groups of 6 or more can book a private departure on any day that works — not only Saturdays. Contact us with your dates and group size." },
      { q: "Is there signal on the trail?", a: "Weak to none once you leave Đầm Môn village. Tell someone where you're going before you depart. Your guide carries emergency contact and knows the route." },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host hands you a Morning Vietnam pack at the trailhead in Đầm Môn. One item was chosen for the kind of morning that starts at 04:00.",
    },

    unlockChallenge: null,
  },

  // ── Lai Châu Loop ────────────────────────────────────────────────────────
  {
    slug:        "lai-chau-loop",
    name:        "Lai Châu Loop",
    region:      "north",
    duration:    ["3D2N"],
    price:       "From $185",
    priceUSD:    185,
    priceVND:    4830000,
    tagline:     "3 cultures. 1 stone plateau. The Black River, from the road and from the water.",
    description: "Three days through a Northwest of Vietnam most tours skip — Sìn Hồ's high roads, Mường Lay's flooded-valley lake town, the stone plateau of Tủa Chùa, a boat crossing on the Da River, and Sì Thâu Chải Village at sunset. Thai, H'Mông, and Red Dao in one loop.",
    highlights: [
      "Sunset over Mường Lay from the Da River bridges",
      "Evening fishing on the Da River lake — thả đó with local Thai fishermen",
      "Cao nguyên đá Tủa Chùa — limestone stone plateau, Điện Biên province",
      "Boat crossing on the Da River reservoir between Điện Biên and Lai Châu",
      "Sì Thâu Chải Village — Red Dao village at 1,450m",
      "Two waterfalls, two landscapes: Thác Bay (Sìn Hồ) and Thác Tác Tình",
    ],
    included: [
      "Transport Hanoi → Tam Đường (overnight van, Day 0) and Sì Thâu Chải Village → Hanoi (overnight, Day 3)",
      "All meals: 3 breakfasts · 3 lunches · 3 dinners",
      "2 nights accommodation: Thai family homestay (Mường Lay) + Pa Phông bridge homestay",
      "Boat transfer on the Da River lake (Day 3 morning)",
      "Local guide and Morning Vietnam host",
      "Fishing equipment for evening activity (Day 1, optional)",
      "Morning Vietnam welcome pack",
    ],
    hub:        "Hanoi",
    languages:  ["EN", "FR", "DE"],
    comingSoon: false,
    image:      "/tours/lai-chau-loop/1.webp",

    selectorMode: 'vehicle-only',

    panoramicImage: "/tours/lai-chau-loop/panorama.webp",

    gallery: [
      { src: "/tours/lai-chau-loop/1.webp",  alt: "A mountain road winding through green forest on the Lai Châu Loop, seen from above" },
      { src: "/tours/lai-chau-loop/2.webp",  alt: "A motorbike parked on a bridge above the Da River lake, limestone peaks on the far shore" },
      { src: "/tours/lai-chau-loop/3.webp",  alt: "A red suspension bridge over the green Da River, a long-tail boat moored below" },
      { src: "/tours/lai-chau-loop/4.webp",  alt: "Tủa Chùa stone plateau — jagged grey limestone and conical hills under a blue sky" },
      { src: "/tours/lai-chau-loop/5.webp",  alt: "A traveller with arms wide on the Tủa Chùa stone plateau, a conical mountain behind" },
      { src: "/tours/lai-chau-loop/6.webp",  alt: "Three riders standing on limestone rocks on the Tủa Chùa stone plateau" },
      { src: "/tours/lai-chau-loop/7.webp",  alt: "Local hosts and travellers resting among sharp limestone pinnacles, some in traditional dress" },
      { src: "/tours/lai-chau-loop/8.webp",  alt: "The Da River winding through a wide green valley under low cloud" },
      { src: "/tours/lai-chau-loop/9.webp",  alt: "A tall waterfall dropping through forest beside a hillside path in Lai Châu" },
      { src: "/tours/lai-chau-loop/10.webp", alt: "A long road bridge across the calm Da River lake" },
      { src: "/tours/lai-chau-loop/11.webp", alt: "Inside Hang Khó Chua La cave — limestone formations lit in warm colours" },
      { src: "/tours/lai-chau-loop/12.webp", alt: "Hang Khó Chua La cave — a walkway through limestone chambers lit purple and gold" },
      { src: "/tours/lai-chau-loop/13.webp", alt: "A traveller by a wooden welcome sign in Mường Lay, a White Thai village on the Da River" },
      { src: "/tours/lai-chau-loop/14.webp", alt: "H'Mông women and children in colourful pleated skirts at a highland market" },
      { src: "/tours/lai-chau-loop/15.webp", alt: "A woman in a pink headscarf stitching embroidery at a highland market" },
      { src: "/tours/lai-chau-loop/16.webp", alt: "Stalls of red cloth and embroidered textiles at a highland market" },
      { src: "/tours/lai-chau-loop/17.webp", alt: "A dog on a hilltop above a sea of clouds at sunrise" },
      { src: "/tours/lai-chau-loop/18.webp", alt: "A rider passing the thatched welcome gate of Lao Chải 1 village" },
      { src: "/tours/lai-chau-loop/19.webp", alt: "A traveller swimming in the pool beneath a forest waterfall in Lai Châu" },
    ],

    durationOptions: [
      {
        id:       "self-ride",
        label:    "Self-ride",
        price:    185,
        priceVND: 4830000,
        tagline:  "Hanoi → Tam Đường · Sìn Hồ · Mường Lay · Tủa Chùa · Pa Phông · Da River Boat · Sì Thâu Chải Village → Hanoi",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book the Lai Châu Loop (3D2N, self-ride)",
        paxTiers: [
          { min: 1,  max: 2,  price: 185, priceVND: 4830000, note: "This trip joins an existing group — we depart once at least 3 guests confirm the same date." },
          { min: 3,  max: 5,  price: 185, priceVND: 4830000 },
          { min: 6,  max: 9,  price: 171, priceVND: 4490000 },
          { min: 10, max: 14, price: 162, priceVND: 4240000 },
        ],
      },
      {
        id:       "easy-rider",
        label:    "Easy-rider",
        price:    238,
        priceVND: 6210000,
        tagline:  "Hanoi → Tam Đường · Sìn Hồ · Mường Lay · Tủa Chùa · Pa Phông · Da River Boat · Sì Thâu Chải Village → Hanoi",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book the Lai Châu Loop (3D2N, Easy-rider)",
        paxTiers: [
          { min: 1,  max: 2,  price: 238, priceVND: 6210000, note: "This trip joins an existing group — we depart once at least 3 guests confirm the same date." },
          { min: 3,  max: 5,  price: 238, priceVND: 6210000 },
          { min: 6,  max: 9,  price: 229, priceVND: 5980000 },
          { min: 10, max: 14, price: 227, priceVND: 5900000 },
        ],
      },
    ],

    tripInfo: {
      "self-ride": [
        { icon: "map-pin",         label: "Pickup",     value: "Hanoi · Sa Pa · or Hà Giang" },
        { icon: "users",           label: "Group size", value: "Max 14 people · private departure from 3+" },
        { icon: "car",             label: "Transport",  value: "Self-ride motorbike or easy-rider" },
        { icon: "tools-kitchen-2", label: "Meals",      value: "Breakfast · Lunch · Dinner — all 3 days" },
        { icon: "home",            label: "Sleep",      value: "Local homestay × 2 nights" },
        { icon: "mountain",        label: "Terrain",    value: "National/Provincial road · Mountain roads · Stone plateau · Da River · Highland forest" },
        { icon: "users",           label: "Cultures",   value: "3 ethnic groups: Thai · H'Mông · Red Dao" },
        { icon: "fish",            label: "Activity",   value: "Evening trap & net fishing on the Da River lake · optional · Day 1" },
      ],
      "easy-rider": [
        { icon: "map-pin",         label: "Pickup",     value: "Hanoi · Sa Pa · or Hà Giang" },
        { icon: "users",           label: "Group size", value: "Max 14 people · private departure from 3+" },
        { icon: "car",             label: "Transport",  value: "Self-ride motorbike or easy-rider" },
        { icon: "tools-kitchen-2", label: "Meals",      value: "Breakfast · Lunch · Dinner — all 3 days" },
        { icon: "home",            label: "Sleep",      value: "Local homestay × 2 nights" },
        { icon: "mountain",        label: "Terrain",    value: "National/Provincial road · Mountain roads · Stone plateau · Da River · Highland forest" },
        { icon: "users",           label: "Cultures",   value: "3 ethnic groups: Thai · H'Mông · Red Dao" },
        { icon: "fish",            label: "Activity",   value: "Evening trap & net fishing on the Da River lake · optional · Day 1" },
      ],
    },

    pitch: {
      headline: "3 ethnic groups. 1 stone plateau. The Black River, from the road and from the water.",
      bullets: [
        "Mường Lay: a riverside town that adapted when the Sơn La Dam filled — now a lake town at 270m, with Thai fishing traditions carried on at the water's edge",
        "Tủa Chùa stone plateau (Điện Biên): bare limestone karst at 1,300m — the Northwest of Vietnam that looks nothing like the postcards",
        "The Da River by boat on Day 3 — a crossing between provinces through drowned valley and mountain ranges that no commercial tour operates",
      ],
      closingLine: "Three days. The northwest, lived from inside it.",
    },

    valueAnchor: {
      "self-ride": {
        headline: "Three days through a Northwest of Vietnam most tours never reach.",
        paragraphs: [
          "This route links Sìn Hồ's high plateau roads, Mường Lay's lake-town, and the stone plateau of Tủa Chùa into a circular loop that starts and ends in Hanoi. Most northwest itineraries skip it: the roads are longer, the distances require real driving time, and none of the destinations have international hotel infrastructure. That's exactly the point.",
          "Two nights in working homestays — a Thai family in Mường Lay, a family at Pa Phông suspension bridge above the Da River. Morning on the water: a boat crossing of the Da River reservoir through submerged valley between two provinces, a route used by local families and not found in any tour catalogue. Three cultures across three days: Thai in Mường Lay, H'Mông on the Tủa Chùa plateau, Red Dao at Sì Thâu Chải Village.",
        ],
        compareTable: [
          { metric: "Tủa Chùa stone plateau",  typical: "Not visited — off all standard routes",           us: "Full afternoon + sunset at the plateau" },
          { metric: "Mường Lay",                typical: "Drive-through between Điện Biên and Lai Châu",    us: "Overnight · sunset on the lake · fishing" },
          { metric: "Da River boat crossing",   typical: "Not offered on any tour",                         us: "Morning boat · Điện Biên → Lai Châu side · Day 3" },
          { metric: "Ethnic groups",            typical: "Usually one — H'Mông near Sa Pa",                 us: "Thai · H'Mông · Red Dao across 3 days" },
          { metric: "Group size",               typical: "20 – 45 people",                                  us: "Min 3 · groups of 14+ split into teams" },
          { metric: "Homestay",                 typical: "Tourist guesthouse",                              us: "Working family homes — 2 nights" },
        ],
      },
      "easy-rider": {
        headline: "Three days through a Northwest of Vietnam most tours never reach.",
        paragraphs: [
          "This route links Sìn Hồ's high plateau roads, Mường Lay's lake-town, and the stone plateau of Tủa Chùa into a circular loop that starts and ends in Hanoi. Most northwest itineraries skip it: the roads are longer, the distances require real driving time, and none of the destinations have international hotel infrastructure. That's exactly the point.",
          "Two nights in working homestays — a Thai family in Mường Lay, a family at Pa Phông suspension bridge above the Da River. Morning on the water: a boat crossing of the Da River reservoir through submerged valley between two provinces, a route used by local families and not found in any tour catalogue. Three cultures across three days: Thai in Mường Lay, H'Mông on the Tủa Chùa plateau, Red Dao at Sì Thâu Chải Village.",
        ],
        compareTable: [
          { metric: "Tủa Chùa stone plateau",  typical: "Not visited — off all standard routes",           us: "Full afternoon + sunset at the plateau" },
          { metric: "Mường Lay",                typical: "Drive-through between Điện Biên and Lai Châu",    us: "Overnight · sunset on the lake · fishing" },
          { metric: "Da River boat crossing",   typical: "Not offered on any tour",                         us: "Morning boat · Điện Biên → Lai Châu side · Day 3" },
          { metric: "Ethnic groups",            typical: "Usually one — H'Mông near Sa Pa",                 us: "Thai · H'Mông · Red Dao across 3 days" },
          { metric: "Group size",               typical: "20 – 45 people",                                  us: "Min 3 · max 13 · with a local easy-rider driver" },
          { metric: "Homestay",                 typical: "Tourist guesthouse",                              us: "Working family homes — 2 nights" },
        ],
      },
    },

    storytelling: {
      headline: "Mường Lay — the town that moved when the water rose.",
      paragraphs: [
        "When the Sơn La Dam was completed in 2010, it created one of the largest reservoirs in Southeast Asia. Mường Lay — then called Lai Châu City — was partly submerged. The town relocated uphill. The lake filled in. What remains today is a quiet settlement at 270 metres, built along the edges of a body of water that didn't exist sixteen years ago.",
        "The Thai fishing communities around Mường Lay adapted rather than left. Thả đó and thả lưới — traditional trap-and-net techniques passed through families — now take place on the reservoir that covers the old valley floor. At sunset, the Da River bridges at Cầu Lai Hà and Cầu Hang Tôm frame the mountains and the water at an angle you don't find anywhere else in the northwest.",
        "The stone plateau of Tủa Chùa, across the Điện Biên border, is the other face of this route. Where most of Northwest of Vietnam is layered green — terraced fields, forested ridges, morning mist — Tủa Chùa is bare limestone and karst at 1,300m. The H'Mông communities here have farmed this soil for generations. The Tả Phìn plateau road is one of the most distinctive driving stretches in the northern highlands.",
        "Sì Thâu Chải Village at the end of Day 3 is a Red Dao village at 1,450m above the Lai Châu valley. The Red Dao are distinct from the H'Mông communities closer to Sa Pa — embroidery more intricate, medicinal plant knowledge deeper, the herbal bath tradition a functional daily practice rather than a wellness product. The sunset from the village looks west across the Lai Châu basin. The van departs for Hanoi at 22:00.",
      ],
      pullImage: "/tours/lai-chau-loop/storytelling.webp",
    },

    elevationProfile: [
      { time: "22:00", label: "Depart · Hanoi",              elevation: 12,   icon: "van",      highlight: false, day: 0 },

      { time: "07:00", label: "Tam Đường · freshen up",      elevation: 900,  icon: "resort",   highlight: false, day: 1 },
      { time: "07:30", label: "Breakfast",                   elevation: 880,  icon: "food",     highlight: false, day: 1 },
      { time: "09:00", label: "Cát Chùa Sì · Peak",          elevation: 1200, icon: "landmark", highlight: false, day: 1 },
      { time: "10:30", label: "Sìn Hồ · Flying · Waterfall", elevation: 1450, icon: "hike",     highlight: true,  day: 1 },
      { time: "12:00", label: "Lunch",                       elevation: 1500, icon: "food",     highlight: false, day: 1 },
      { time: "15:30", label: "Lai Hà & · Hang Tôm · Bridge", elevation: 290, icon: "landmark", highlight: false, day: 1 },
      { time: "17:00", label: "Mường Lay · sunset",          elevation: 265,  icon: "resort",   highlight: true,  day: 1 },
      { time: "20:00", label: "Fishing · (optional)",        elevation: 265,  icon: "hike",     highlight: false, day: 1 },

      { time: "08:00", label: "Depart · Mường Lay",          elevation: 265,  icon: "van",      highlight: false, day: 2 },
      { time: "10:00", label: "Khó Chua La · cave",          elevation: 520,  icon: "landmark", highlight: false, day: 2 },
      { time: "12:00", label: "Lunch",                       elevation: 950,  icon: "food",     highlight: false, day: 2 },
      { time: "14:00", label: "Tả Phìn · stone plateau",     elevation: 1300, icon: "hike",     highlight: true,  day: 2 },
      { time: "15:30", label: "Thành Lống Vàng",             elevation: 1250, icon: "landmark", highlight: false, day: 2 },
      { time: "17:30", label: "Pa Phông · suspension · bridge", elevation: 380, icon: "resort",  highlight: true,  day: 2 },

      { time: "07:30", label: "Pa Phông · morning",          elevation: 380,  icon: "hike",     highlight: false, day: 3 },
      { time: "09:00", label: "Boat · Da River",             elevation: 265,  icon: "van",      highlight: true,  day: 3 },
      { time: "11:30", label: "Lunch",                       elevation: 1160, icon: "food",     highlight: false, day: 3 },
      { time: "14:00", label: "Tác Tình · waterfall",        elevation: 1000, icon: "hike",     highlight: false, day: 3 },
      { time: "17:00", label: "Sì Thâu Chải · sunset",      elevation: 1450, icon: "resort",   highlight: true,  day: 3 },
      { time: "22:00", label: "Back to Hanoi",               elevation: 1450, icon: "van",      highlight: false, day: 3 },
    ],

    activityCards: [
      // ── Day 1 ──────────────────────────────────────────────────────────────
      {
        badgeLabel: "Drive",
        time: "Morning · Day 1",
        title: "San Thàng Market & the Cát Chùa Sì Road to Sìn Hồ",
        desc: "The day starts at Tam Đường — freshen up, leave luggage collected on the final day, and take breakfast at San Thàng cultural market. Then the road climbs toward Sìn Hồ via Cát Chùa Sì — a high ridge section where the mountain views open wide across the northwestern plateau. Stop at Đình Cát Chùa Sì, a communal house set against the mountain face, before continuing upward.",
        highlight: false,
      },
      {
        badgeLabel: "Trek",
        time: "Late Morning · Day 1",
        title: "Thác Bay Waterfall — Into the Sìn Hồ Forest",
        desc: "Thác Bay sits inside primary jungle at around 1,450m — the kind of stop you drive past unknowingly if nobody tells you to pull over. The surrounding forest is dense, the waterfall set back from the road. Lunch at a local restaurant in Sìn Hồ town before the long descent to Mường Lay.",
        highlight: true,
      },
      {
        badgeLabel: "Drive",
        time: "Afternoon · Day 1",
        title: "Descent to Mường Lay — Bridges, Lake, and the Da River",
        desc: "The road drops from Sìn Hồ (1,500m) to Mường Lay (265m) — mountain forest giving way to the Da River reservoir. Stops at Cầu Lai Hà and Cầu Hang Tôm: two bridge viewpoints above the lake where you see the flooded valley and the villages on the opposite slope. Arrive Mường Lay as the light shifts.",
        highlight: false,
      },
      {
        badgeLabel: "Food",
        time: "Evening · Day 1",
        title: "Sunset on the Da River + Thai Fishing (Optional)",
        desc: "Sunset on the Mường Lay reservoir — calm, wide, unhurried. Dinner is Thai cuisine at the homestay. After dinner: optional thả đó and thả lưới — traditional trap and net fishing on the lake with local Thai fishermen. Around 1.5 hours on the water. Not a demonstration; a working night out on the lake.",
        highlight: true,
      },
      // ── Day 2 ──────────────────────────────────────────────────────────────
      {
        badgeLabel: "Drive",
        time: "Morning · Day 2",
        title: "Mường Lay → Hang Khó Chua La Cave",
        desc: "Depart Mường Lay after breakfast and head toward Tủa Chùa in Điện Biên province. First stop: Hang Khó Chua La — a limestone cave in primary mountain forest between Mường Lay and Tủa Chùa. The interior is cool, the formations intact. Lunch at Tủa Chùa town.",
        highlight: false,
      },
      {
        badgeLabel: "Trek",
        time: "Afternoon · Day 2",
        title: "Tủa Chùa — The Stone Plateau",
        desc: "Tủa Chùa is where the Northwest of Vietnam landscape changes completely. Green terraces give way to bare limestone karst — a high plateau at 1,300m where rock surfaces replace most topsoil. The Tả Phìn plateau road runs through H'Mông settlements between stone formations. It looks nothing like the Northwest of Vietnam in any brochure.",
        highlight: true,
      },
      {
        badgeLabel: "Trek",
        time: "Late Afternoon · Day 2",
        title: "Thành Lống Vàng",
        desc: "On the eastern edge of the Tủa Chùa plateau, Thành Lống Vàng is a viewpoint where limestone cliffs frame the valley below. The name translates roughly as 'Golden Cage' — the karst formations create a natural enclosure around the open sky. Late afternoon light hits the rock at an angle the morning doesn't give you.",
        highlight: false,
      },
      {
        badgeLabel: "Food",
        time: "Sunset · Day 2",
        title: "Pa Phông Suspension Bridge — Sunset and Overnight",
        desc: "The final stop of Day 2 is the suspension bridge at Pa Phông, above the Da River lake. The homestay is a working family home at a viewpoint that catches the last light across the reservoir. Dinner: Da River specialties — river fish, local vegetables, rice wine if you want it. Sleep beside the lake.",
        highlight: true,
      },
      // ── Day 3 ──────────────────────────────────────────────────────────────
      {
        badgeLabel: "Trek",
        time: "Morning · Day 3",
        title: "Pa Phông Flycam Point + Boat Across the Da River Lake",
        desc: "The Pa Phông bridge at first light — mist over the reservoir, mountain ridges emerging in layers. Time for photography and drone shots before departure. Then the boat: a crossing of the Da River lake along the waterway between Điện Biên and Lai Châu provinces, through a submerged valley accessible only by water.",
        highlight: true,
      },
      {
        badgeLabel: "Food",
        time: "Midday · Day 3",
        title: "Lao Chải 1 — Community Tourism Village, Lunch at the River",
        desc: "Lao Chải 1 is a community-based tourism village with local food, craft products, and a setting at the river's edge. Lunch is regional: fish from the lake, greens from the terraces, cooked by the village. A full stop — not a transit point.",
        highlight: false,
      },
      {
        badgeLabel: "Trek",
        time: "Afternoon · Day 3",
        title: "Tác Tình Waterfall — A Cold, Clear Pool in the Forest",
        desc: "Thác Tác Tình drops through a forest clearing at 1,000m, accessible by a short trail from the road. The pool at the base is cold and clear, the surrounding jungle dense. The road at this hour is quiet enough that you often have it to yourselves.",
        highlight: false,
      },
      {
        badgeLabel: "Food",
        time: "Sunset & Evening · Day 3",
        title: "Sì Thâu Chải Village — Red Dao Village, Dinner, Return to Hanoi",
        desc: "The last stop: Sì Thâu Chải Village, a Red Dao village at 1,450m. Sunset looks west across the Lai Châu basin. Dinner with the community — local dishes, sing and dance with locals, Red Dao embroidery and herbal traditions up close. The van departs for Hanoi at 22:00.",
        highlight: true,
      },
    ],

    itinerary: [
      {
        day: 0,
        title: "Day 0 — Hanoi Overnight Departure",
        slots: [
          "22:00  Depart Hanoi · overnight van to Tam Đường",
        ],
      },
      {
        day: 1,
        title: "Day 1 — Tam Đường → Sìn Hồ → Thác Bay → Cát Chùa Sì → Mường Lay   150km",
        slots: [
          "07:00  Arrive Tam Đường · freshen up · leave luggage (collected Day 3)",
          "07:30  Breakfast at San Thàng cultural market",
          "08:30  Depart toward Sìn Hồ via Cát Chùa Sì — high mountain road",
          "09:00  Đình Cát Chùa Sì — panoramic mountain viewpoint",
          "10:30  Thác Bay waterfall · Sìn Hồ",
          "12:00  Lunch in Sìn Hồ town (~1,500m)",
          "13:00  Depart Sìn Hồ → Mường Lay — long descent",
          "15:30  Cầu Lai Hà · Cầu Hang Tôm — Da River lake viewpoints",
          "17:00  Arrive Mường Lay · sunset on the Da River",
          "18:30  Dinner — Thai cuisine at homestay",
          "20:00  (Optional) Thả đó, thả lưới — fishing on the Da River lake",
          "Overnight at Mường Lay homestay",
        ],
      },
      {
        day: 2,
        title: "Day 2 — Mường Lay → Hang Khó Chua La → Tủa Chùa → Cao Nguyên Đá → Pa Phông   140km",
        slots: [
          "08:00  Breakfast at Mường Lay · depart",
          "10:00  Hang Khó Chua La cave",
          "12:00  Lunch in Tủa Chùa town",
          "13:30  Cao nguyên đá Tả Phìn — stone plateau exploration",
          "15:30  Thành Lống Vàng viewpoint",
          "17:30  Arrive Pa Phông suspension bridge · check in · sunset on the lake",
          "18:30  Dinner — Da River specialties at the homestay",
          "Overnight at Pa Phông · beside the Da River",
        ],
      },
      {
        day: 3,
        title: "Day 3 — Pa Phông → Boat on Da River → Lao Chải 1 → Thác Tác Tình → Sì Thâu Chải Village   90km",
        slots: [
          "07:30  Breakfast at Pa Phông · photography at the bridge",
          "09:00  Board the boat — Da River lake crossing (Điện Biên → Lai Châu)",
          "11:30  Arrive Lao Chải 1 · lunch at the village",
          "13:30  Continue by road toward Thác Tác Tình",
          "14:00  Thác Tác Tình waterfall",
          "17:00  Arrive Sì Thâu Chải Village · sunset over the Lai Châu valley",
          "18:30  Dinner with the Red Dao community · sing and dance with locals",
          "22:00  Depart Sì Thâu Chải Village → overnight return to Hanoi",
        ],
      },
    ],

    seasonality: {
      intro: "The Lai Châu Loop crosses two climate zones — the Sìn Hồ and Tủa Chùa plateaus (high altitude) and the Da River valley (low). What changes across seasons is mountain road conditions, water clarity on the lake, and night temperature at altitude.",
      months: [
        { name: "Jan", level: "good" },
        { name: "Feb", level: "good" },
        { name: "Mar", level: "best" },
        { name: "Apr", level: "best" },
        { name: "May", level: "best" },
        { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  },
        { name: "Aug", level: "wet"  },
        { name: "Sep", level: "best" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "best" },
        { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Best conditions (Mar – May · Sep – Nov)", desc: "Dry season gives clear mountain road visibility, the best light across the Da River lake at Mường Lay, and comfortable conditions at altitude. September to November adds golden terraces to the Sìn Hồ and Tam Đường sections." },
        { title: "Cool and clear (Dec – Feb)", desc: "Cold at altitude — Sìn Hồ and Tủa Chùa drop to 5–10°C overnight. Bring warm layers for the high sections. The Da River lake is calm and flat. January mist on the plateau can make the landscape more dramatic rather than less." },
        { title: "Rainy season (Jun – Aug)", desc: "Mountain roads are passable but wet, with increased landslide risk on the Sìn Hồ descent. Thác Bay and Thác Tác Tình are more powerful in this period. We run tours year-round but will advise closer to your date if a route adjustment is needed." },
      ],
    },

    faqs: [
      { q: "Where does the tour start and end?", a: "Departs Hanoi at 22:00 the night before Day 1 (overnight van to Tam Đường). Returns to Hanoi the morning after Day 3 (overnight van from Sì Thâu Chải Village). Net time away from Hanoi: 3 days, 2 nights, plus two overnight travel periods." },
      { q: "How fit do I need to be?", a: "Moderate. The itinerary is primarily driving with walking stops — no sustained trekking or technical terrain. The longest walk is across the Tủa Chùa plateau and the waterfall sections. If you can walk comfortably for 2–3 hours, you're fine." },
      { q: "What is the optional fishing on Night 1?", a: "Thả đó and thả lưới are traditional trap-fishing and net-casting techniques used by Thai fishing families on the Da River reservoir. After dinner we go out with a local fisherman — around 1.5 hours on the water. Optional and weather-dependent. You can stay at the homestay if you prefer." },
      { q: "What is the boat crossing on Day 3?", a: "A working boat crossing of the Da River reservoir from the Pa Phông / Điện Biên side to the Lai Châu side, through the drowned valley between mountain ranges. Around 1.5–2 hours on the water. We use local boat operators. No commercial tour offers this route." },
      { q: "Can I join as a solo traveller?", a: "Yes — the tour runs as a joined small group. If you want a private departure, groups of 5+ can book on any dates. Contact us with your dates and group size." },
      { q: "What languages does the host speak?", a: "English (full trip). Local guides at Mường Lay, Tủa Chùa, and Sì Thâu Chải Village speak Vietnamese and the relevant local language. French and German hosts available on request." },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host hands you a Morning Vietnam pack at San Thàng market on the first morning in Tam Đường. One item was put there for three days of northwest mountain roads.",
    },

    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
  },

  // ── Ninh Bình In A New Way ───────────────────────────────────────────────
  {
    slug:        "ninh-binh-in-a-new-way",
    name:        "Ninh Bình In A New Way",
    region:      "north",
    duration:    ["2D1N", "3D2N"],
    price:       "Contact for pricing",
    tagline:     "Vietnam's most dramatic landscape, lived — not photographed.",
    description: "Limestone karsts, ancient capitals, and hidden villages. Ninh Binh is Vietnam's inland Halong Bay — but lived, not photographed. Row through Trang An with a local, sleep in the valley, unlock the old capital.",
    highlights:  ["Trang An boat row", "Bich Dong pagoda hike", "Hoa Lu ancient capital", "Village Unlock challenge", "Mua Cave sunrise"],
    included:    ["Transport from Hanoi", "All meals", "Accommodation", "Activities", "Unlock challenges", "Dedicated host"],
    hub:         "Hanoi",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  true,
    image:       "/tours/ninh-binh-in-a-new-way/thumbnail.jpg",
    itinerary: [
      {
        day: 1,
        title: "Into the Karsts",
        slots: [
          "06:30 Depart Hanoi",
          "09:00 Trang An boat row",
          "12:00 Lunch",
          "14:00 Hoa Lu ancient capital",
          "16:00 Check in",
          "17:30 Unlock challenge at sunset",
        ],
      },
      {
        day: 2,
        title: "The Hidden Side",
        slots: [
          "05:30 Optional Mua Cave sunrise",
          "08:00 Breakfast",
          "09:30 Bich Dong pagoda",
          "11:30 Village walk",
          "13:00 Farewell lunch",
          "15:00 Return Hanoi",
        ],
      },
    ],

    // ── Extended ──
    priceUSD: 85,
    tripInfo: {
      "default": [
        { icon: "map-pin",         label: "Meeting point",     value: "Old Quarter, 06:30" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Included" },
        { icon: "bus",             label: "Transportation",    value: "Private van, round trip" },
        { icon: "home",            label: "Accommodation",     value: "Ninh Bình valley (1 night)" },
        { icon: "user-check",      label: "Guide",             value: "Dedicated host, full trip" },
        { icon: "sun",             label: "Best season",       value: "Oct – Apr" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
        { icon: "credit-card",     label: "Payment method",    value: "Cash" },
        { icon: "tag",             label: "Admission fee",     value: "Included" },
        { icon: "mountain",        label: "Maximum altitude",  value: "185m · Mua Cave" },
      ],
    },
    gallery: [
      { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400&q=85",  alt: "Limestone karsts rising from Trang An waterway" },
      { src: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1400&q=85", alt: "Traditional rowing boat through karst caves" },
      { src: "https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=1400&q=85", alt: "Mua Cave summit at sunrise, overlooking the valley" },
      { src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1400&q=85",  alt: "Hoa Lu ancient capital temple complex" },
      { src: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1400&q=85",  alt: "Bich Dong pagoda carved into limestone cliff" },
    ],
    pitch: {
      headline: "Ninh Bình gives you Hạ Long Bay — without the cruise ship, the noise, or the itinerary.",
      bullets: [
        "Tràng An before 9 AM — wooden boat, near-silence, oarswoman who steers with her feet",
        "Hoa Lư: Vietnam's first imperial capital. Most tours give it 40 minutes. We stay two hours.",
        "Day 2 optional 5:30 AM: 500 steps up Mua Cave, sun spilling across the karst valley below",
      ],
      closingLine: "Vietnam's most dramatic landscape. Lived from inside it.",
    },
    valueAnchor: {
      headline: "$85 for two days in a landscape most tours reduce to a bus window.",
      paragraphs: [
        "The standard Ninh Bình day tour gets you Tràng An (in a boat queue), Hoa Lư (in 30 minutes), and a lunch stop near the car park. You see the landscape through a lens and leave without having touched it.",
        "We run this overnight because the most important moments here happen at 5:30 AM and at sunset — times that don't exist on a day trip from Hanoi. You stay in the valley. You're there when it's actually worth being there.",
        "Same destination. Completely different experience of it.",
      ],
      compareTable: DEFAULT_COMPARE_TABLE,
    },
    storytelling: {
      headline: "Hạ Long Bay without the cruise ship — and a thousand times better.",
      paragraphs: [
        "Ninh Bình is what Hạ Long Bay looked like before the boats arrived. The same limestone karsts, the same water threading between them — but here you row through caves with a local oarswoman who's done it ten thousand times and still knows which rock face catches the best afternoon light.",
        "Hoa Lư was Vietnam's first imperial capital. Most visitors give it 40 minutes. We give it two hours, a host who knows the dynastic history, and an Unlock challenge that turns ancient stone inscriptions into a race against time. By sunset you'll know more about the Đinh and Lê dynasties than you wanted — and won't want to stop.",
        "Day two begins before dawn, optional but almost everyone comes: 500 steps up Mua Cave to watch the sun spill across the valley. Then the pagoda at Bích Động, which is built directly into the limestone cliff. Then a village walk that has no itinerary because the best part of it is always something we didn't plan.",
      ],
      pullImage: "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1200&q=85",
    },
    elevationProfile: [
      { time: "06:30", label: "Depart Hanoi",            elevation: 12,  icon: "van",     highlight: false },
      { time: "09:00", label: "Trang An boat row",        elevation: 8,   icon: "boat",    highlight: true  },
      { time: "14:00", label: "Hoa Lu ancient capital",   elevation: 15,  icon: "temple",  highlight: false },
      { time: "17:30", label: "Unlock challenge",         elevation: 20,  icon: "unlock",  highlight: true  },
      { time: "05:30", label: "Mua Cave sunrise (opt.)", elevation: 185, icon: "sunrise", highlight: true  },
      { time: "09:30", label: "Bich Dong pagoda",         elevation: 60,  icon: "temple",  highlight: false },
    ],
    activityCards: [
      { badge: "trek",    badgeLabel: "Boat",    time: "09:00 – 11:30", title: "Tràng An Boat Row",            desc: "2 hours through 9 cave systems on a traditional wooden boat. Your oarswoman rows with her feet — a technique unique to this waterway. Arrive before the day-trippers.", highlight: true  },
      { badge: "culture", badgeLabel: "History", time: "14:00 – 16:00", title: "Hoa Lư Ancient Capital",       desc: "Vietnam's 10th-century imperial capital. Two temple complexes and the Unlock Challenge running through the Đinh and Lê dynasty history.", highlight: false },
      { badge: "free",    badgeLabel: "Challenge",time: "17:30 – sunset", title: "Unlock Challenge at Sunset",  desc: "Clues placed across the ancient capital. Your group decodes stone inscriptions before dark. Best 90 minutes of the trip.", highlight: true  },
      { badge: "trek",    badgeLabel: "Climb",   time: "05:30 – 07:00 (opt.)", title: "Mua Cave Sunrise",      desc: "500 steps up. Valley views at first light. Optional — but 90% of the group comes. Worth the early alarm.", highlight: false },
      { badge: "culture", badgeLabel: "Explore", time: "09:30 – 11:00", title: "Bích Động Pagoda",             desc: "Three pagoda levels built directly into a limestone cliff. The upper chamber requires climbing through a narrow rock passage — 10 minutes from base to top.", highlight: false },
    ],
    welcomePack: DEFAULT_WELCOME_PACK,
    seasonality: DEFAULT_SEASONALITY_NORTH,
    faqs: DEFAULT_FAQS,
    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
  },

  // ── Cát Bà: Not Just About Sea ───────────────────────────────────────────
  {
    slug:        "cat-ba-not-just-sea",
    name:        "Cát Bà: Not Just About Sea",
    region:      "north",
    duration:    ["1D", "2D1N", "3D2N"],
    price:       "Contact for pricing",
    tagline:     "The island beyond the Instagram. Forests, villages, and real connection.",
    description: "Cat Ba island has a national park, fishing villages, and trails that 99% of visitors never walk. We go there. Plus Halong Bay from a local angle, not a cruise ship.",
    highlights:  ["Cat Ba National Park hike", "Fishing village visit", "Kayak Halong Bay", "Unlock challenge: island navigation", "Local seafood dinner"],
    included:    ["Transport from Hanoi", "All meals", "Accommodation", "Activities", "Unlock challenges", "Dedicated host"],
    hub:         "Hanoi",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  true,
    image:       "/tours/cat-ba-not-just-sea/thumbnail.jpg",
    itinerary: [
      {
        day: 1,
        title: "Island Unlock",
        slots: [
          "06:00 Depart Hanoi",
          "10:30 Ferry to Cat Ba",
          "12:00 Lunch",
          "14:00 National Park hike",
          "17:00 Fishing village",
          "19:00 Seafood dinner",
        ],
      },
      {
        day: 2,
        title: "Halong Local",
        slots: [
          "07:00 Kayak Halong",
          "10:30 Unlock challenge",
          "12:30 Farewell lunch",
          "14:00 Ferry back",
          "18:00 Arrive Hanoi",
        ],
      },
    ],

    // ── Extended ──
    priceUSD: 95,
    tripInfo: {
      "default": [
        { icon: "map-pin",         label: "Meeting point",     value: "Old Quarter, 06:00" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Included" },
        { icon: "bus",             label: "Transportation",    value: "Van + ferry, round trip" },
        { icon: "home",            label: "Accommodation",     value: "Cát Bà island (1 night)" },
        { icon: "user-check",      label: "Guide",             value: "Dedicated host, full trip" },
        { icon: "sun",             label: "Best season",       value: "Oct – Apr" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
        { icon: "credit-card",     label: "Payment method",    value: "Cash" },
        { icon: "tag",             label: "Admission fee",     value: "Included" },
        { icon: "mountain",        label: "Maximum altitude",  value: "177m · Cát Bà National Park" },
      ],
    },
    gallery: [
      { src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1400&q=85",  alt: "Kayaking through Halong Bay karsts at sunrise" },
      { src: "https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=1400&q=85", alt: "Emerald waters of Halong Bay from above" },
      { src: "https://images.unsplash.com/photo-1536599018102-9f803c140fc1?w=1400&q=85", alt: "Cat Ba National Park jungle trail" },
      { src: "https://images.unsplash.com/photo-1573197388989-2b6d5e9e27d8?w=1400&q=85", alt: "Fishing village on Cat Ba island" },
      { src: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1400&q=85",  alt: "Sunset over the limestone islands from Cat Ba" },
    ],
    pitch: {
      headline: "Cát Bà is what Hạ Long Bay looks like when you step off the boat.",
      bullets: [
        "Cát Bà National Park: 17,000 hectares, world's rarest primates, trail not on any standard route",
        "Fishing village dinner — catch still swimming two hours earlier, no performance, no staging",
        "Day 2 kayaking: quiet lagoons, hidden beaches, Unlock Challenge from water level",
      ],
      closingLine: "The island most people only photograph from a boat deck. We go in.",
    },
    valueAnchor: {
      headline: "$95 for an island most people only see from a railing.",
      paragraphs: [
        "The typical Hạ Long Bay cruise charges more than this for a floating hotel where you see the karsts through a cabin porthole and eat from a buffet. The landscape is famous. The experience, usually, is not.",
        "We built this trip around what Cát Bà actually is: a national park, a fishing community, a kayak route through the empty part of the bay, and a challenge that requires you to actually navigate it. The island, not the postcard of it.",
        "Same destination. Completely different relationship with it.",
      ],
      compareTable: DEFAULT_COMPARE_TABLE,
    },
    storytelling: {
      headline: "An island that most people only see from a boat deck.",
      paragraphs: [
        "Cát Bà is the largest island in Hạ Long Bay, and almost nobody actually explores it. The cruise ships anchor offshore. The day-trippers stay on the beach strip. We go into the national park — 17,000 hectares of jungle that rises to 177 metres and contains a population of the world's most endangered primates.",
        "The fishing village in the afternoon is not a performance. The families there live by what they pull from the water every morning. Our host grew up on that water, and that difference — between someone who explains a village and someone who is from it — is the one that changes how you travel.",
        "Day two is kayaking, but not the kind where you paddle in a line behind a guide. We find the quiet lagoons. The hidden beaches. The places that don't appear in the photos because they require 20 minutes of paddling past the crowd. The Unlock challenge runs from water level — a navigation puzzle that ends at the best viewpoint on the island.",
      ],
      pullImage: "https://images.unsplash.com/photo-1512100356356-de1b84283e18?w=1200&q=85",
    },
    elevationProfile: [
      { time: "06:00", label: "Depart Hanoi",       elevation: 12,  icon: "van",     highlight: false },
      { time: "10:30", label: "Ferry to Cat Ba",     elevation: 0,   icon: "boat",    highlight: false },
      { time: "14:00", label: "National Park hike",  elevation: 177, icon: "hike",    highlight: true  },
      { time: "17:00", label: "Fishing village",     elevation: 5,   icon: "village", highlight: false },
      { time: "07:00", label: "Kayak Halong",        elevation: 0,   icon: "kayak",   highlight: true  },
      { time: "10:30", label: "Unlock challenge",    elevation: 10,  icon: "unlock",  highlight: true  },
    ],
    activityCards: [
      { badge: "trek",    badgeLabel: "Hike",     time: "14:00 – 16:30", title: "Cát Bà National Park Trail",   desc: "+177m elevation. Dense jungle, rare primates overhead if you're quiet. Not on any standard tour — your guide chooses the trail based on the group's pace.", highlight: true  },
      { badge: "culture", badgeLabel: "Village",  time: "17:00 – 18:30", title: "Fishing Village Visit",        desc: "Floating homes on the harbour. Families who live by the catch. Our host grew up here — the difference between guided and local is everything.", highlight: false },
      { badge: "food",    badgeLabel: "Dinner",   time: "19:00 – 21:00", title: "Seafood Dinner",               desc: "What came out of the water this morning, at a table on the pier. Included in your price.", highlight: false },
      { badge: "free",    badgeLabel: "Kayak",    time: "07:00 – 10:00", title: "Kayak Hạ Long Bay",            desc: "We paddle past the tour flotilla into quiet lagoons the crowd can't reach without 20 minutes of paddling. Hidden beaches. No noise.", highlight: true  },
      { badge: "free",    badgeLabel: "Challenge",time: "10:30 – 12:00", title: "Unlock Challenge",             desc: "Navigation puzzle from water level. Plot coordinates, paddle to checkpoints, finish at the best viewpoint on the island.", highlight: false },
    ],
    welcomePack: DEFAULT_WELCOME_PACK,
    seasonality: {
      ...DEFAULT_SEASONALITY_NORTH,
      notes: [
        { title: "Best conditions (Oct–Apr)", desc: "Cool, dry, clear skies. Best for hiking and kayaking visibility. Oct–Nov offers the calmest seas and emptiest trails." },
        { title: "Wet season (May–Sep)",       desc: "Warmer water, greener jungle. Afternoon rain possible — kayak routes and park trails remain open. Rain-friendly alternatives always available." },
      ],
    },
    faqs: DEFAULT_FAQS,
    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
  },

  // ── Coming soon ───────────────────────────────────────────────────────────

  {
    slug:        "central-vietnam",
    name:        "Central Vietnam",
    region:      "soon",
    duration:    ["5D4N"],
    price:       "Coming Q3 2026",
    tagline:     "Huế, Đà Nẵng, Hội An — the full arc. Coming Q3 2026.",
    description: "Three cities, one soul. Imperial Hue, coastal Da Nang, and the lanterns of Hoi An — Morning Vietnam style.",
    highlights:  [],
    included:    [],
    hub:         "Da Nang",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  true,
    image:       "https://images.unsplash.com/photo-1568775791746-bcc117bcb312?w=800&q=80",
    itinerary:   [],
    priceUSD:    null,
    gallery:     [],
    pitch:       { headline: "Coming Q3 2026.", paragraphs: [], closingLine: "" },
    valueAnchor: { headline: "", paragraphs: [], compareTable: [] },
    storytelling:{ headline: "Coming Q3 2026.", paragraphs: [], pullImage: "" },
    elevationProfile: [],
    activityCards: [],
    welcomePack: DEFAULT_WELCOME_PACK,
    seasonality: DEFAULT_SEASONALITY_NORTH,
    faqs:        DEFAULT_FAQS,
    unlockChallenge: null,
  },

  {
    slug:        "central-highlands",
    name:        "Central Highlands",
    region:      "soon",
    duration:    ["4D3N"],
    price:       "Coming Q3 2026",
    tagline:     "Đắk Lắk & Kon Tum. Coffee forests and living culture. Coming Q3 2026.",
    description: "Vietnam's least-visited region. Coffee at origin, elephant sanctuary, and indigenous Ede culture.",
    highlights:  [],
    included:    [],
    hub:         "Buon Ma Thuot",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  true,
    image:       "/tours/central-highlands-thumb.png",
    itinerary:   [],
    priceUSD:    null,
    gallery:     [],
    pitch:       { headline: "Coming Q3 2026.", paragraphs: [], closingLine: "" },
    valueAnchor: { headline: "", paragraphs: [], compareTable: [] },
    storytelling:{ headline: "Coming Q3 2026.", paragraphs: [], pullImage: "" },
    elevationProfile: [],
    activityCards: [],
    welcomePack: DEFAULT_WELCOME_PACK,
    seasonality: DEFAULT_SEASONALITY_NORTH,
    faqs:        DEFAULT_FAQS,
    unlockChallenge: null,
  },

  {
    slug:        "mekong-delta",
    name:        "Mekong Delta",
    region:      "soon",
    tags:        ["mekong-delta"],
    duration:    ["3D2N"],
    price:       "Coming Q4 2026",
    tagline:     "The river that feeds a nation. Coming Q4 2026.",
    description: "Floating markets, river villages, and the slow life of the south.",
    highlights:  [],
    included:    [],
    hub:         "Can Tho",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  true,
    image:       "/tours/mekong-delta-thumb.jpg",
    itinerary:   [],
    priceUSD:    null,
    gallery:     [],
    pitch:       { headline: "Coming Q4 2026.", paragraphs: [], closingLine: "" },
    valueAnchor: { headline: "", paragraphs: [], compareTable: [] },
    storytelling:{ headline: "Coming Q4 2026.", paragraphs: [], pullImage: "" },
    elevationProfile: [],
    activityCards: [],
    welcomePack: DEFAULT_WELCOME_PACK,
    seasonality: DEFAULT_SEASONALITY_NORTH,
    faqs:        DEFAULT_FAQS,
    unlockChallenge: null,
  },

  {
    // Added for the homepage "Vietnam, five ways in" section (Sept 2026) — no
    // itinerary/pricing exists yet, this is a coming-soon placeholder only.
    // TODO(Thế Anh): replace tagline/description/image once the route is real.
    slug:        "south-vietnam",
    name:        "South Vietnam",
    region:      "soon",
    tags:        ["south"],
    duration:    ["4D3N"],
    price:       "Coming 2026",
    tagline:     "Ho Chi Minh City and the delta beyond it. Coming 2026.",
    description: "Saigon's layered history, then south into the delta — Morning Vietnam's next inbound region.",
    highlights:  [],
    included:    [],
    hub:         "Ho Chi Minh City",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  true,
    image:       "https://images.unsplash.com/photo-1521019795854-14e15f600980?w=800&q=80", // Saigon skyline at Nguyễn Huệ (Unsplash, tagged "Saigon Skyline" / "Nguyen Hue, Vietnam") — swap once we have a real MVN photo
    itinerary:   [],
    priceUSD:    null,
    gallery:     [],
    pitch:       { headline: "Coming 2026.", paragraphs: [], closingLine: "" },
    valueAnchor: { headline: "", paragraphs: [], compareTable: [] },
    storytelling:{ headline: "Coming 2026.", paragraphs: [], pullImage: "" },
    elevationProfile: [],
    activityCards: [],
    welcomePack: DEFAULT_WELCOME_PACK,
    seasonality: DEFAULT_SEASONALITY_NORTH,
    faqs:        DEFAULT_FAQS,
    unlockChallenge: null,
  },

  // ── Sa Pa Trekking Classic ───────────────────────────────────────────────
  {
    slug:        "sapa-trekking-classic",
    name:        "Sa Pa Trekking Classic",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["2D1N"],
    price:       "from $67",
    priceUSD:    67,
    priceVND:    1750000,
    hidePrice:   true,
    tagline:     "Two days through the Mường Hoa valley — Black H'Mông villages, rice terraces, and a night in Tả Van.",
    description: "Hanoi sleeper bus to Sa Pa, then two days on foot through the Mường Hoa valley. Day 1 follows the classic route: Ý Linh Hồ, Lao Chải, Tả Van — Black H'Mông villages strung along the valley's terrace edges, ending with a night at a local H'Mông homestay. Day 2 continues to Giàng Tả Chải, explores the village, eats lunch in the bản, then returns to Sa Pa by car and back to Hanoi by evening bus. The most-trekked route in Sa Pa — done the right way.",
    highlights: [
      "Ý Linh Hồ, Lao Chải, Tả Van — three Black H'Mông villages in the Mường Hoa valley",
      "Night in a local H'Mông homestay at Tả Van — dinner and breakfast with the family",
      "Day 2: Giàng Tả Chải — bamboo forest, valley views, lunch in the village",
      "Full circuit: Hanoi → Sa Pa → valley trek → homestay → Giàng Tả Chải → Hanoi",
      "Unlock Challenge somewhere in the valley",
      "Small group only — no joined groups",
    ],
    included: [
      "Sleeper bus Hanoi ↔ Sa Pa (both ways)",
      "Private car Sa Pa ↔ villages as needed",
      "All meals: lunch + dinner Day 1 · breakfast + lunch Day 2",
      "1 night H'Mông homestay · Tả Van village",
      "Dedicated Morning Vietnam host, both days",
      "All entrance & activity fees",
      "Unlock Challenge",
      "Welcome pack",
    ],
    hub:         "Hanoi",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    tripGrading: { level: 1, label: "Basic" },
    image:       "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-3.webp",

    panoramicImage: "/tours/sapa-trekking-classic/panoramic.jpg",

    gallery: [
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-1.webp",  alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-2.webp",  alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-3.webp",  alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-4.webp",  alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-5.webp",  alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-6.webp",  alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-7.webp",  alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-8.webp",  alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-9.webp",  alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-11.webp", alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-12.webp", alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-13.webp", alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-14.webp", alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-15.webp", alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-16.webp", alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-17.webp", alt: "Sa Pa Trekking Classic" },
      { src: "/tours/sapa-trekking-classic/Sa Pa Trekking Classic-18.webp", alt: "Sa Pa Trekking Classic" },
    ],

    cabinUpgrade: {
      labelOn:       "Private cabin (upgraded)",
      labelOff:      "Standard sleeper bus",
      surchargeVND:  200000,
      surchargeUSD:  8,
      surchargeNote: "+$4/person/way · Your own private sleeping cabin",
    },

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "2d1n",
        label:    "2D1N",
        price:    67,
        priceVND: 1750000,
        tagline:  "Hanoi → Sa Pa · Ý Linh Hồ → Lao Chải → Tả Van homestay · Giàng Tả Chải → Hanoi.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Sa Pa Trekking Classic (2D1N, $67/person)",
      },
    ],

    tripInfo: {
      "2d1n": [
        { icon: "map-pin",         label: "Pickup",           value: "Old Quarter, Hanoi · 06:30 sleeper bus" },
        { icon: "users",           label: "Group size",       value: "3 – 12 people" },
        { icon: "car",             label: "Vehicle",          value: "Sleeper bus (HN ↔ Sa Pa) + private car + trekking" },
        { icon: "tools-kitchen-2", label: "Meals",            value: "Lunch + dinner Day 1 · breakfast + lunch Day 2" },
        { icon: "home",            label: "Accommodation",    value: "H'Mông local homestay · Tả Van village" },
        { icon: "mountain",        label: "Max altitude",     value: "~1,500m · Sa Pa area" },
        { icon: "calendar-check",  label: "Departure days",   value: "Mon · Flexible for groups of 3+" },
        { icon: "lock-open",       label: "Unlock Challenge", value: "Included" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "Day 1 — Hanoi → Sa Pa → Mường Hoa Valley → Tả Van",
        slots: [
          "06:30  Board sleeper bus · Old Quarter, Hanoi",
          "13:30  Arrive Sa Pa · lunch at a local restaurant",
          "14:30  Meet your Morning Vietnam host · Sa Pa town centre",
          "14:45  Drive to Ý Linh Hồ trailhead",
          "15:15  Trek begins — through Ý Linh Hồ (Black H'Mông) · terraced hillsides above Mường Hoa valley",
          "16:00  Continue to Lao Chải — Black H'Mông village on the valley floor",
          "17:00  Trek through rice terraces toward Tả Van",
          "18:30  Arrive Tả Van · check in to H'Mông homestay",
          "18:30 – 20:30  Dinner cooked by the host family · Northwest of Vietnam style",
          "Overnight · Tả Van homestay",
        ],
      },
      {
        day: 2,
        title: "Day 2 — Tả Van → Giàng Tả Chải → Sa Pa → Hanoi",
        slots: [
          "08:00 – 08:45  Breakfast at the homestay",
          "08:45 – 10:00  Trek from Tả Van to Giàng Tả Chải — bamboo forest, hillside path",
          "10:00 – 12:00  Explore Giàng Tả Chải village · local life",
          "12:00 – 13:00  Lunch at the village",
          "13:00 – 15:15  Car back to Sa Pa town · free time",
          "15:30  Board bus back to Hanoi",
          "21:30 – 22:30  Arrive Hanoi Old Quarter · end of tour",
        ],
      },
    ],

    pitch: {
      headline: "The Mường Hoa valley is Sa Pa's signature landscape. Most people see it from a minibus window. This is two days inside it.",
      bullets: [
        "Three villages in sequence: Ý Linh Hồ → Lao Chải → Tả Van — on foot, not a minibus",
        "Night in the valley: dinner cooked by an H'Mông family, sleep where the rice terraces begin",
        "Day 2: Giàng Tả Chải — a smaller, quieter settlement most Sa Pa tour groups never reach",
      ],
      closingLine: "The Mường Hoa valley is exactly as good as people say. The trick is being in it, not above it.",
    },

    valueAnchor: {
      "2d1n": {
        headline: "Two days in the Mường Hoa valley — Hanoi, three villages, homestay, all meals included.",
        paragraphs: [
          "Included: sleeper bus Hanoi ↔ Sa Pa (both ways), private car where needed, all meals from Day 1 lunch through Day 2 lunch, H'Mông homestay at Tả Van, dedicated host both days, Unlock Challenge, welcome pack. No hidden fees.",
          "The standard market for this format — 2 days, Hanoi bus, homestay, guide — is mostly joined groups led by agency guides. Morning Vietnam runs small groups only, no joined groups, local host (not a hired agency guide) — the same format, built differently.",
        ],
        compareTable: [
          { metric: "Group size",       typical: "Up to 20+ (joined groups)", us: "Max 12 · no joined groups" },
          { metric: "Guide",            typical: "Agency guide",              us: "Morning Vietnam local host" },
          { metric: "Villages",         typical: "2 (Y Linh Ho + Ta Van)",    us: "3 + Giàng Tả Chải Day 2" },
          { metric: "Homestay",         typical: "Basic bungalow or guesthouse", us: "H'Mông family homestay · Tả Van" },
          { metric: "Meals",            typical: "Lunch only",                us: "Lunch + dinner + breakfast + lunch" },
          { metric: "Unlock Challenge", typical: "Not available",             us: "Included" },
        ],
      },
    },

    storytelling: {
      headline: "The Mường Hoa valley is where Sa Pa's landscape becomes something you walk through, not look at.",
      paragraphs: [
        "Sa Pa sits at 1,500m on the edge of the Hoàng Liên Sơn range. Below it, the Mường Hoa valley drops in a series of terraced steps — rice fields stacked against hillsides, cultivated by Black H'Mông families who have farmed this land for generations. The valley is about 20km long and 300m lower than the town above it. Most visitors see it from the top.",
        "Ý Linh Hồ is the first village south of Sa Pa on the valley's eastern ridge — a Black H'Mông settlement at about 1,330m, perched where the terraces begin their descent. The path from here follows the terrace edges down through Lao Chải, another H'Mông village in the valley centre, and then across the valley floor to Tả Van at 1,070m. The entire descent covers roughly 8–10km on foot.",
        "Tả Van is where the night is. The village sits at the meeting point of the Mường Hoa River and several smaller streams — a flat pocket of valley floor surrounded by terraces on three sides. The homestay is a working family home, not a guesthouse. Dinner is northwestern Vietnamese cooking: rice, vegetables, pork or chicken from the yard, rice wine if you want it.",
        "Giàng Tả Chải on Day 2 is the furthest point into the valley on this route — a small H'Mông settlement across a bamboo-forested hillside from Tả Van. The path cuts through the forest before opening out onto views across the full width of the valley. Lunch is cooked in the village. The car back to Sa Pa takes 30–45 minutes from the main road. By late afternoon you're on the bus back to Hanoi.",
      ],
      pullImage: "/tours/lai-chau-motortour/1.webp",
    },

    elevationProfile: [
      { time: "06:30", label: "Depart Hanoi",         elevation: 20,   icon: "van",     highlight: false, day: 1 },
      { time: "13:30", label: "Sa Pa · lunch",         elevation: 1500, icon: "food",    highlight: false, day: 1 },
      { time: "15:15", label: "Ý Linh Hồ · trek",    elevation: 1330, icon: "hike",    highlight: false, day: 1 },
      { time: "16:00", label: "Lao Chải Village",       elevation: 1020, icon: "village", highlight: false, day: 1 },
      { time: "17:00", label: "Rice terraces",         elevation: 1000, icon: "hike",    highlight: false, day: 1 },
      { time: "18:30", label: "Tả Van · homestay",   elevation: 1070, icon: "resort",  highlight: true,  day: 1 },

      { time: "08:45", label: "Bamboo forest trek",   elevation: 1000, icon: "hike",    highlight: false, day: 2 },
      { time: "10:00", label: "Giàng Tả Chải Village", elevation: 990, icon: "village", highlight: true,  day: 2 },
      { time: "12:00", label: "Lunch with locals",    elevation: 990,  icon: "food",    highlight: false, day: 2 },
      { time: "13:30", label: "Car to Sa Pa",         elevation: 1500, icon: "van",     highlight: false, day: 2 },
      { time: "15:30", label: "Hanoi",                elevation: 10,   icon: "return",  highlight: false, day: 2 },
    ],
    elevationMax: 1600,

    activityCards: [
      {
        badge: "van", badgeLabel: "Night Bus",
        time: "06:30 – 13:30 · Day 1",
        title: "Hanoi to Sa Pa — Sleeper Bus",
        desc: "The journey starts with a high-quality sleeper bus from Hanoi's Old Quarter at 06:30 — lie-flat berths, air conditioning, roughly 7 hours to Sa Pa. You arrive in time for a late lunch before meeting your host and starting the afternoon trek. The same bus brings you back on Day 2 evening, departing Sa Pa at 15:30 and arriving Hanoi by 21:30.",
        highlight: false,
      },
      {
        badge: "hike", badgeLabel: "Trek",
        time: "15:15 – 18:30 · Day 1",
        title: "Ý Linh Hồ → Lao Chải → Tả Van",
        desc: "The main trek of Day 1 covers three villages in sequence, descending roughly 430m through the Mường Hoa valley. Starting at Ý Linh Hồ (1,330m) — a Black H'Mông settlement on the terrace hillside — the path drops through open rice fields to Lao Chải (1,100m), another H'Mông village in the valley centre. From there it follows the valley floor through terraced paddies to Tả Van (1,070m). About 8–10km on foot, 3 hours including rests. The classic Sa Pa trekking route — walked by locals for generations, not built for tourism.",
        highlight: true,
      },
      {
        badge: "resort", badgeLabel: "Homestay",
        time: "18:30 – 08:00 · Night",
        title: "Tả Van — H'Mông Homestay",
        desc: "The night is at a local H'Mông family homestay in Tả Van village. Dinner is cooked by the host: rice, vegetables from the garden, pork or chicken, northwestern Vietnamese dishes. The house is a working family home — wooden construction, communal dining, shared sleeping arrangements in the traditional style. Breakfast in the morning before the Day 2 trek departs. Tả Van sits at 1,070m at the valley floor — in clear weather, the terrace hillsides above the village are visible from the front of the house.",
        highlight: true,
      },
      {
        badge: "hike", badgeLabel: "Trek",
        time: "08:45 – 10:00 · Day 2",
        title: "Tả Van to Giàng Tả Chải — Through the Bamboo Forest",
        desc: "Day 2's trek is shorter and quieter than Day 1's. The path from Tả Van climbs slightly before entering a section of dense bamboo forest — cool, canopied, a different texture from the open terrace walking of the previous afternoon. After the forest the route opens onto a hillside with views across the full width of the Mường Hoa valley before descending to Giàng Tả Chải at 990m. About 75 minutes of walking.",
        highlight: false,
      },
      {
        badge: "village", badgeLabel: "Village",
        time: "10:00 – 13:00 · Day 2",
        title: "Giàng Tả Chải — The End of the Valley",
        desc: "Giàng Tả Chải is a Black H'Mông village at the far end of the valley circuit — smaller and less visited than Tả Van or Lao Chải. The path into the village crosses a small bridge over the Mường Hoa River. Time here is unstructured: walking through the village, talking to the families through your host, watching what's happening at the time of year you arrive. Lunch is cooked in the bản — rice, local vegetables, whatever's in season. The Unlock Challenge runs somewhere in this window.",
        highlight: true,
      },
      {
        badge: "van", badgeLabel: "Return",
        time: "13:00 – 15:30 · Day 2",
        title: "Back to Sa Pa — Free Time Before Bus",
        desc: "The car picks up at the main road above Giàng Tả Chải and takes 30–45 minutes to reach Sa Pa town. From 13:00 to 15:30 is free time — use it however you want: coffee at a local café, walking the Sa Pa market, or just sitting at the viewpoint before the bus south. The evening bus departs at 15:30 and arrives in Hanoi Old Quarter by 21:30.",
        highlight: false,
      },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host hands you a Morning Vietnam pack at the start of the trek. One item was chosen specifically for a day that ends in someone else's house.",
    },

    seasonality: {
      intro: "The Mường Hoa valley is walkable year-round. What changes is what the terraces look like and how the path feels underfoot.",
      months: [
        { name: "Jan", level: "good" },
        { name: "Feb", level: "good" },
        { name: "Mar", level: "good" },
        { name: "Apr", level: "good" },
        { name: "May", level: "best" },
        { name: "Jun", level: "best" },
        { name: "Jul", level: "best" },
        { name: "Aug", level: "best" },
        { name: "Sep", level: "best" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "good" },
        { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Rice season (May – Oct)", desc: "May–Jun: flooded terraces, mirror reflections, transplanting season. Jul–Aug: full green growth, mist and cloud. Sep–Oct: golden harvest — the most photographed period in Sa Pa, for good reason. The trail is muddier after rain but the valley is at its most alive." },
        { title: "Dry season (Nov – Apr)", desc: "Drier, clearer, easier underfoot. Jan–Feb brings cold and occasional frost at altitude — the homestay is warmer than it looks. Mar–Apr: plum and peach blossom season, the terraces start to green up. Fewer tourists than peak season." },
      ],
    },

    faqs: [
      { q: "How difficult is the trekking?", a: "Moderate. Day 1 is roughly 8–10km downhill through the Mường Hoa valley — 3 hours of walking with elevation loss of about 430m. Day 2 is shorter (5–6km, 75 min to Giàng Tả Chải). Paths are mostly dirt and uneven in places, particularly after rain. Suitable for anyone with normal fitness. Not recommended for people with knee issues (Day 1 descent). Trekking poles are useful but not required." },
      { q: "What is the homestay like?", a: "A local H'Mông family home in Tả Van village — wooden construction, basic facilities, communal sleeping area. Not a guesthouse or bungalow. You eat with the family, sleep under the same roof, and leave in the morning. If you're expecting hotel-style amenities, this isn't the right tour. If you want to understand what Tả Van actually is, this is the only way to do it." },
      { q: "What's included in the price?", a: "Sleeper bus Hanoi ↔ Sa Pa (both ways), private car where needed, all meals from Day 1 lunch through Day 2 lunch (4 meals total), H'Mông homestay at Tả Van, dedicated Morning Vietnam host for both days, all entrance and activity fees, Unlock Challenge, welcome pack. The only extras are personal spending and tips." },
      { q: "Can I join this tour solo?", a: "Yes — we run small joined groups, so solo travelers book the same way as groups. Minimum 3 people to confirm departure. If you're traveling alone and want to guarantee a specific date, contact us and we'll confirm availability." },
      { q: "What's the best time of year?", a: "Sep–Oct for golden rice terraces. May–Jun for flooded mirror fields. Mar–Apr for blossom season and clear skies. The route is walkable year-round — Dec–Feb is cold (3–7°C at night in the valley) but doable with layers." },
    ],

    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
    upcomingDates: ["2026-07-22", "2026-07-26", "2026-07-27", "2026-08-02"],
  },

  // ── Sa Pa · Nậm Cang ─────────────────────────────────────────────────────
  {
    slug:        "sapa-nam-cang",
    name:        "Sa Pa · Nậm Cang",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["1 Day", "2D1N"],
    price:       "from $52",
    priceUSD:    52,
    priceVND:    1360000,
    hidePrice:   true,
    tagline:     "Terraced rice fields, a Red Dao village, and a valley most Sa Pa visitors never reach — one day or two.",
    description: "Leave Sa Pa and trek into Nậm Cang — a Red Dao village 30km south, deep in the Hoàng Liên Sơn range, sitting at the edge of terraced fields that drop in layers toward the valley floor. One day covers the route from Nậm Sài through the rice terraces to the village. Two days starts from Hanoi, adds a night in a Black H'Mông homestay at Tả Van, and approaches Nậm Cang from Giàng Tả Chải across a longer trekking route.",
    highlights: [
      "Nậm Cang — Red Dao village in the Hoàng Liên Sơn, 30km from Sa Pa town",
      "Terraced rice fields: trekking through the paddies, not photographing them from a viewpoint",
      "1 Day: trek from Nậm Sài through rice terraces direct to Nậm Cang",
      "2D1N: Hanoi → Ý Linh Hồ → Tả Van (Black H'Mông homestay) → Giàng Tả Chải → Nậm Cang",
      "Red Dao culture: traditional dress, embroidery, medicinal herb knowledge",
      "Herb bath (Red Dao herbal soak) — included on 2D1N return to Sa Pa",
      "Unlock Challenge in the valley",
    ],
    included: [
      "Transport Sa Pa ↔ Nậm Cang (1 Day) / Hanoi ↔ Sa Pa sleeper bus + private car (2D1N)",
      "All meals: lunch (1 Day) · lunch + dinner + breakfast (2D1N)",
      "Homestay at Tả Van (2D1N only)",
      "Red Dao herbal bath in Sa Pa (2D1N only)",
      "Dedicated Morning Vietnam host, full day",
      "All activity & entrance fees",
      "Unlock Challenge",
      "Welcome pack",
    ],
    hub:         "Sa Pa",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    tripGrading: { level: 1, label: "Basic" },
    image:       "/tours/sapa-nam-cang/7.webp",
    panoramicImage: "/tours/sapa-trekking-classic/panoramic.jpg",
    selectorMode: 'duration-tabs',

    gallery: [
      { src: "/tours/sapa-nam-cang/1.webp",  alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/2.webp",  alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/3.webp",  alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/4.webp",  alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/5.webp",  alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/6.webp",  alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/7.webp",  alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/8.webp",  alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/9.webp",  alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/10.webp", alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/11.webp", alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/12.webp", alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/13.webp", alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/14.webp", alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/15.webp", alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/16.webp", alt: "Sa Pa · Nậm Cang" },
      { src: "/tours/sapa-nam-cang/17.webp", alt: "Sa Pa · Nậm Cang" },
    ],

    durationOptions: [
      {
        id:       "1day",
        label:    "1 Day",
        price:    52,
        priceVND: 1360000,
        tagline:  "Sa Pa → Nậm Sài → rice terrace trek → Nậm Cang Red Dao village → back to Sa Pa by 17:30.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Sa Pa · Nậm Cang (1 Day, $52/person)",
      },
      {
        id:       "2d1n",
        label:    "2D1N",
        price:    111,
        priceVND: 2900000,
        tagline:  "Hanoi → Sa Pa · Ý Linh Hồ trek → Tả Van homestay · Giàng Tả Chải → Nậm Cang · Red Dao herb bath → Sa Pa.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Sa Pa · Nậm Cang (2D1N, $111/person)",
      },
    ],

    tripInfo: {
      "1day": [
        { icon: "map-pin",         label: "Meeting point",    value: "Sa Pa town centre · 08:30" },
        { icon: "users",           label: "Group size",       value: "3 – 12 people" },
        { icon: "car",             label: "Vehicle",          value: "Private car to Nậm Sài · trekking from there" },
        { icon: "tools-kitchen-2", label: "Meals",            value: "Lunch at Nậm Cang included" },
        { icon: "mountain",        label: "Max altitude",     value: "~1,500m · Sa Pa area" },
        { icon: "calendar-check",  label: "Departure days",   value: "Thu & Sat · Flexible for groups of 3+" },
        { icon: "lock-open",       label: "Unlock Challenge", value: "Included" },
      ],
      "2d1n": [
        { icon: "map-pin",         label: "Pickup",           value: "Old Quarter, Hanoi · 06:30 sleeper bus" },
        { icon: "users",           label: "Group size",       value: "3 – 12 people" },
        { icon: "car",             label: "Vehicle",          value: "Sleeper bus (HN ↔ Sa Pa) + private car + trekking" },
        { icon: "tools-kitchen-2", label: "Meals",            value: "Lunch Day 1 + dinner + breakfast + lunch Day 2" },
        { icon: "home",            label: "Accommodation",    value: "Local H'Mông homestay · Tả Van village" },
        { icon: "leaf",            label: "Herb bath",        value: "Red Dao herbal bath in Sa Pa (Day 2)" },
        { icon: "mountain",        label: "Max altitude",     value: "~1,500m · Sa Pa area" },
        { icon: "calendar-check",  label: "Departure days",   value: "Tue · Flexible for groups of 3+" },
        { icon: "lock-open",       label: "Unlock Challenge", value: "Included" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "1 Day — Nậm Sài to Nậm Cang",
        slots: [
          "08:30  Meet at Sa Pa town centre · vehicle check",
          "08:30 – 10:00  Drive to Nậm Sài (1h30)",
          "10:00  Trek begins — through rice terraces toward Nậm Cang",
          "12:00  Arrive Nậm Cang · lunch at a local family",
          "13:30 – 15:00  Explore the village · Red Dao culture and daily life",
          "15:00 – 16:00  Deep into the terraced fields at Nậm Cang · photography",
          "16:00 – 17:30  Drive back to Sa Pa town centre",
        ],
      },
      {
        day: 0,
        title: "2D1N · Day 0 — Hanoi → Sa Pa",
        slots: [
          "06:30  Board high-quality sleeper bus · Old Quarter, Hanoi",
          "13:00  Arrive Sa Pa · lunch at a local restaurant",
          "14:30  Meet your Morning Vietnam host · Sa Pa town centre",
          "14:45  Drive to Ý Linh Hồ trailhead",
          "15:15  Trek begins — through Ý Linh Hồ (Black H'Mông village) · wild terraced hillsides",
          "18:30  Arrive Tả Van village · rest and dinner at homestay",
          "20:30  Sleep at local H'Mông homestay · Tả Van",
        ],
      },
      {
        day: 2,
        title: "2D1N · Day 2 — Tả Van to Nậm Cang",
        slots: [
          "08:00 – 08:30  Breakfast at the homestay",
          "08:30 – 10:30  Trek from Tả Van to Giàng Tả Chải",
          "10:30 – 11:30  Drive from Giàng Tả Chải to Nậm Sài",
          "11:30 – 13:30  Trek through Nậm Cang rice terraces",
          "13:30 – 14:30  Lunch at Nậm Cang · rest",
          "14:30 – 16:00  Explore Nậm Cang village · Red Dao culture",
          "16:00 – 16:45  Photography in the terraced fields",
          "16:45 – 17:45  Drive back to Sa Pa town centre",
          "17:45 – 18:45  Red Dao herbal bath in Sa Pa",
          "18:45 – 22:00  Free time in Sa Pa · explore the night market",
        ],
      },
    ],

    pitch: {
      "1day": {
        headline: "Sa Pa has a hundred trekking routes. Nậm Cang is the one the coach tours don't reach.",
        bullets: [
          "30km past the coach road — Red Dao families, no gift shops, no entrance gate",
          "2 hours through rice terrace edges: more actual Sa Pa landscape than most visitors see in a week",
          "Lunch cooked at the village. Unlock Challenge in the afternoon, in the fields.",
        ],
        closingLine: "One day. The valley without the crowds.",
      },
      "2d1n": {
        headline: "Two days. Hanoi to three villages, two ethnic groups, and a valley most Sa Pa itineraries miss entirely.",
        bullets: [
          "Sleeper bus north → Ý Linh Hồ → Tả Van homestay — trekking starts the moment you arrive",
          "Day 2: Black H'Mông to Red Dao — two completely different communities, one valley apart",
          "Ends with a Red Dao herbal bath in Sa Pa — a ritual women here have practiced for centuries",
        ],
        closingLine: "Three villages. Two nights. The Sa Pa most visitors go home having missed.",
      },
    },

    valueAnchor: {
      "1day": {
        headline: "A full day in Nậm Cang — the valley the coach tours don't reach.",
        paragraphs: [
          "Included: private car Sa Pa ↔ Nậm Sài, full trekking route through the terraces, lunch at the village, dedicated Morning Vietnam host, Unlock Challenge, welcome pack. Min group 3, max 12.",
          "Standard Sa Pa day tours charge $20–35 for Cat Cat Village + a viewpoint stop. This covers a route those operators don't run — because they don't have the local contacts to run it.",
        ],
        compareTable: [
          { metric: "Route",             typical: "Cat Cat / Fansipan circuit",        us: "Nậm Sài → Nậm Cang terraces" },
          { metric: "Village access",    typical: "Tourist village with gift shops",   us: "Working Red Dao community" },
          { metric: "Trekking",          typical: "30–60 min paved path",             us: "2h+ through rice terrace edges" },
          { metric: "Lunch",             typical: "Restaurant in Sa Pa town",         us: "Cooked in the village" },
          { metric: "Unlock Challenge",  typical: "Not available",                    us: "Included" },
        ],
      },
      "2d1n": {
        headline: "Two full days — Hanoi, three villages, two ethnic groups, everything included.",
        paragraphs: [
          "Included: sleeper bus Hanoi ↔ Sa Pa (both ways), private car on both days, all meals from Day 1 lunch through Day 2 dinner, H'Mông homestay at Tả Van, Red Dao herbal bath in Sa Pa, all activity fees, dedicated host, Unlock Challenge, welcome pack.",
          "The comparable product elsewhere — bus + basic homestay + one guided walk — costs $80–100 and covers a fraction of the ground.",
        ],
        compareTable: [
          { metric: "Villages visited",  typical: "1 (usually Cat Cat)",              us: "3 — Ý Linh Hồ, Tả Van, Nậm Cang" },
          { metric: "Ethnic groups",     typical: "H'Mông (tourist circuit)",         us: "Black H'Mông + Red Dao" },
          { metric: "Trekking",          typical: "Paved loop, 1–2h",                us: "Full day each day, proper trail" },
          { metric: "Homestay",          typical: "Tourist homestay near Sa Pa town", us: "Local family · Tả Van village" },
          { metric: "Herb bath",         typical: "Extra cost, tourist spa",          us: "Included · Red Dao practitioner" },
          { metric: "Unlock Challenge",  typical: "Not available",                    us: "Included" },
        ],
      },
    },

    storytelling: {
      headline: "Nậm Cang is where the Sa Pa tourist circuit ends and the real valley begins.",
      paragraphs: [
        "Most of the trekking routes out of Sa Pa converge on the same few villages within a few kilometres of town — places that have adjusted to tourism so thoroughly that the experience of 'local life' is largely a performance. Nậm Cang sits 30km further south, past the road the minibuses use, in a section of the Hoàng Liên Sơn range where the Red Dao community has had very little reason to rearrange itself for visitors.",
        "The Red Dao are distinct from the H'Mông communities closer to Sa Pa town. The women's embroidery is more intricate, the headwear more elaborate, the knowledge of medicinal herbs deeper and more practically alive — the herbal bath tradition isn't a wellness product here, it's a functional practice that's been passed down for generations. You encounter all of this in the context of working village life, not a demonstration staged for tour groups.",
        "The 2D1N route adds the Mường Hoa valley approach — through Ý Linh Hồ, a Black H'Mông settlement on the terrace edges above the valley floor, down to Tả Van for the night. Day 2 crosses from Tả Van to Giàng Tả Chải on foot, then connects to Nậm Cang by road and trail. Two days of walking that cover the full range of what the Sa Pa area actually contains, before most visitors have made it past the cable car.",
      ],
      pullImage: "/tours/lai-chau-motortour/3.webp",
    },

    elevationProfile: [
      // ── 1 Day ────────────────────────────────────────────────────────────
      { time: "08:30", label: "Sa Pa · meet",          elevation: 1500, icon: "resort",  highlight: false, durationOnly: "1day" },
      { time: "10:00", label: "Nậm Sài · trek start", elevation: 868,  icon: "hike",    highlight: false, durationOnly: "1day" },
      { time: "12:00", label: "Nậm Cang · lunch",     elevation: 660,  icon: "food",    highlight: true,  durationOnly: "1day" },
      { time: "14:30", label: "Red Dao village",       elevation: 800,  icon: "village", highlight: true,  durationOnly: "1day" },
      { time: "16:00", label: "Terraced fields",       elevation: 760,  icon: "free",    highlight: false, durationOnly: "1day" },
      { time: "17:30", label: "Back in Sa Pa",         elevation: 1500, icon: "resort",  highlight: false, durationOnly: "1day" },

      // ── 2D1N · Day 1 ─────────────────────────────────────────────────────
      { time: "06:30", label: "Depart Hanoi",          elevation: 20,   icon: "van",     highlight: false, durationOnly: "2d1n", day: 1 },
      { time: "13:30", label: "Arrive Sa Pa · lunch",  elevation: 1500, icon: "food",    highlight: false, durationOnly: "2d1n", day: 1 },
      { time: "15:15", label: "Ý Linh Hồ · trek",    elevation: 1330, icon: "hike",    highlight: false, durationOnly: "2d1n", day: 1 },
      { time: "17:00", label: "Mường Hoa valley",     elevation: 1050, icon: "hike",    highlight: false, durationOnly: "2d1n", day: 1 },
      { time: "18:30", label: "Tả Van · homestay",    elevation: 1070, icon: "resort",  highlight: true,  durationOnly: "2d1n", day: 1 },

      // ── 2D1N · Day 2 ─────────────────────────────────────────────────────
      { time: "08:30", label: "Giàng Tả Chải · trek", elevation: 990,  icon: "hike",    highlight: false, durationOnly: "2d1n", day: 2 },
      { time: "10:30", label: "Drive to Nậm Sài",     elevation: 868,  icon: "van",     highlight: false, durationOnly: "2d1n", day: 2 },
      { time: "11:30", label: "Rice terrace trek",     elevation: 780,  icon: "hike",    highlight: false, durationOnly: "2d1n", day: 2 },
      { time: "13:30", label: "Nậm Cang · lunch",     elevation: 660,  icon: "food",    highlight: true,  durationOnly: "2d1n", day: 2 },
      { time: "15:00", label: "Red Dao village",       elevation: 800,  icon: "village", highlight: true,  durationOnly: "2d1n", day: 2 },
      { time: "16:00", label: "Terraced fields",       elevation: 760,  icon: "free",    highlight: false, durationOnly: "2d1n", day: 2 },
      { time: "17:45", label: "Sa Pa · herb bath",    elevation: 1500, icon: "free",    highlight: true,  durationOnly: "2d1n", day: 2 },
    ],
    elevationMax: 1600,

    activityCards: [
      // ── 1 Day ─────────────────────────────────────────────────────────────
      {
        badge: "van", badgeLabel: "Drive",
        time: "08:30 – 10:00 · 1 Day",
        title: "Sa Pa to Nậm Sài — The Road South",
        desc: "The drive from Sa Pa toward Nậm Sài takes 90 minutes along mountain roads that most tour vehicles never use. The route drops out of the Sa Pa plateau and into a lower valley system — the air changes, the vegetation changes, and the tourist circuit falls away behind you. Nậm Sài is a small H'Mông settlement at 868m, at the edge of the terrace system that connects down to Nậm Cang. This is where you leave the car and start walking.",
        highlight: false,
        durationOnly: "1day",
      },
      {
        badge: "trek", badgeLabel: "Trek",
        time: "10:00 – 12:00 · 1 Day",
        title: "Nậm Sài to Nậm Cang — Through the Terraces",
        desc: "Two hours on foot through working rice terraces — not a loop trail, not a viewpoint path. The route descends from Nậm Sài at 868m to the Nậm Cang valley at 660m, following the edges of paddy fields that are actively farmed. The landscape is season-dependent: mirror-flat flooded fields in May, vivid green in July and August, deep gold in September and October. The trail is narrow in places and uneven underfoot — this is not a paved circuit. No other tour groups use this route.",
        highlight: true,
        durationOnly: "1day",
      },
      {
        badge: "food", badgeLabel: "Lunch",
        time: "12:00 – 13:30 · 1 Day",
        title: "Lunch at Nậm Cang — Cooked in the Village",
        desc: "Lunch is prepared by a Red Dao family in Nậm Cang — rice, local vegetables, whatever the season offers. Not a restaurant, not a tourist set menu. You eat in or around the family home, with time to sit and recover from the walk before the afternoon in the village. The food is simple and good. The setting is the point.",
        highlight: false,
        durationOnly: "1day",
      },
      {
        badge: "village", badgeLabel: "Village",
        time: "13:30 – 16:00 · 1 Day",
        title: "Nậm Cang — Red Dao Village",
        desc: "The Red Dao in Nậm Cang are one of the few communities in the Sa Pa region that have had limited exposure to organised tourism. The women's hand-embroidered indigo garments and layered headdresses are worn daily — not for visitors. The community maintains traditional herb gardens, practices indigo dyeing, and passes down medicinal knowledge through the women's line. Your host walks you through the village with introductions to the families, not a guided tour of crafts for sale.",
        highlight: true,
        durationOnly: "1day",
      },
      {
        badge: "free", badgeLabel: "Fields",
        time: "16:00 – 17:30 · 1 Day",
        title: "Terraced Fields — Last Light",
        desc: "The final stretch before the drive back is unstructured time in the terraced fields above the village — the best light of the day, no schedule pressure, and the Unlock Challenge running somewhere in this window. The terraces at Nậm Cang are less photographed than those in the Mường Hoa valley, which means you have them to yourself. The drive back to Sa Pa takes about an hour from here.",
        highlight: false,
        durationOnly: "1day",
      },

      // ── 2D1N ──────────────────────────────────────────────────────────────
      {
        badge: "van", badgeLabel: "Night Bus",
        time: "06:30 – 13:30 · Day 1 (2D1N)",
        title: "Hanoi to Sa Pa — Sleeper Bus Overnight",
        desc: "The 2D1N starts with a high-quality sleeper bus from Hanoi's Old Quarter at 06:30 — not the cheapest option on the road, and worth it. Lie-flat berths, air conditioning, roughly 7 hours. You arrive in Sa Pa by early afternoon, eat lunch, and meet your host before the afternoon trek begins. It's a long travel day compressed into a window that leaves both days free for walking.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        badge: "hike", badgeLabel: "Trek",
        time: "15:15 – 18:30 · Day 1 (2D1N)",
        title: "Ý Linh Hồ to Tả Van — Mường Hoa Valley Descent",
        desc: "The afternoon of Day 1 is the full Mường Hoa valley descent — starting at Ý Linh Hồ (1,330m), a Black H'Mông settlement on the terrace hillside, and ending at Tả Van on the valley floor (1,070m). Three hours of walking through wild rice terraces, bamboo forest, and open hillside with the Hoàng Liên Sơn peaks above. This is the classic Sa Pa trekking landscape — unmodified and mostly free of tourist infrastructure. You arrive at the homestay as the light leaves the mountains.",
        highlight: true,
        durationOnly: "2d1n",
      },
      {
        badge: "resort", badgeLabel: "Homestay",
        time: "18:30 – 08:00 · Night (2D1N)",
        title: "Tả Van Homestay — H'Mông Family",
        desc: "The night is spent at a local H'Mông family homestay in Tả Van — a village at the bottom of the Mường Hoa valley. Dinner is cooked by the family: rice, vegetables grown in the valley, occasionally chicken or pork. The house is traditional in structure. The experience is not curated — you sleep in a family home in a working village, not a boutique property. In the morning you eat breakfast with the family and set out on foot toward Giàng Tả Chải.",
        highlight: true,
        durationOnly: "2d1n",
      },
      {
        badge: "hike", badgeLabel: "Trek",
        time: "08:30 – 10:30 · Day 2 (2D1N)",
        title: "Tả Van to Giàng Tả Chải — Morning Trek",
        desc: "Day 2 starts on foot from the homestay. The route crosses from Tả Van to Giàng Tả Chải — two hours through the lower valley, rice fields, and a section of forested hillside. At 990m, Giàng Tả Chải sits slightly above Tả Van. The morning light on the terraces is the best of the day. From Giàng Tả Chải you board a vehicle for the drive to Nậm Sài, where the second major trek begins.",
        highlight: false,
        durationOnly: "2d1n",
      },
      {
        badge: "trek", badgeLabel: "Trek",
        time: "11:30 – 13:30 · Day 2 (2D1N)",
        title: "Nậm Sài to Nậm Cang — The Terrace Route",
        desc: "The same route the 1 Day option uses — from Nậm Sài at 868m down through the rice terraces to Nậm Cang at 660m. After a morning of walking from the homestay, this is the second half of a full day on foot. The Nậm Cang terraces are quieter and less visited than those in the Mường Hoa valley. The route is narrow, uneven, and passes through working paddy fields. No other tour groups are on it.",
        highlight: true,
        durationOnly: "2d1n",
      },
      {
        badge: "village", badgeLabel: "Village",
        time: "13:30 – 16:45 · Day 2 (2D1N)",
        title: "Nậm Cang — Red Dao Community & Terraced Fields",
        desc: "Lunch in the village, then time with the Red Dao community — the same cultural experience as the 1 Day option, but arrived at after two days of walking through three distinct ethnic communities: Black H'Mông at Ý Linh Hồ, H'Mông at Tả Van, and Red Dao here. The contrast is the point. The Unlock Challenge runs in the terraced fields in the afternoon before the drive back to Sa Pa.",
        highlight: true,
        durationOnly: "2d1n",
      },
      {
        badge: "free", badgeLabel: "Herb Bath",
        time: "17:45 – 18:45 · Day 2 (2D1N)",
        title: "Red Dao Herbal Bath — Sa Pa",
        desc: "The day ends with a Red Dao herbal bath in Sa Pa — a blend of 10–12 mountain herbs prepared by Red Dao women, used for centuries to treat muscle fatigue and joint pain after fieldwork. Nothing about it is staged: the herbs are the same ones used in the villages, sourced from the hills above Sa Pa, not a commercial formula. About 45 minutes in a wooden tub. After two full days of trekking through the valley, the timing makes sense.",
        highlight: true,
        durationOnly: "2d1n",
      },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "At the start of the day, your host hands you a Morning Vietnam pack. One item earns its place on the terrace walk.",
    },

    seasonality: {
      intro: "Nậm Cang's rice terraces change dramatically by season. The route is walkable year-round — what you see changes everything.",
      months: [
        { name: "Jan", level: "good" },
        { name: "Feb", level: "good" },
        { name: "Mar", level: "good" },
        { name: "Apr", level: "good" },
        { name: "May", level: "best" },
        { name: "Jun", level: "best" },
        { name: "Jul", level: "best" },
        { name: "Aug", level: "best" },
        { name: "Sep", level: "best" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "good" },
        { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Rice season peak (May – Oct)", desc: "May–Jun: flooded fields, mirror reflections, transplanting season — the terraces are at their most alive. Jul–Aug: vivid green, full growth, cloud season (expect mist — it adds to the atmosphere). Sep–Oct: golden harvest, the most photographed landscape in northern Vietnam. This is the window most people come for." },
        { title: "Dry season (Nov – Apr)", desc: "The terraces are quieter and drier. Jan–Feb can bring cold fog and occasional frost at altitude — bring layers. Mar–Apr: plum and peach blossoms in the valley. The trek is easier underfoot, the light is cleaner, and the village is calmer. A different experience, not a worse one." },
      ],
    },

    faqs: [
      { q: "Which option should I choose — 1 Day or 2D1N?", a: "1 Day is right if you're based in Sa Pa and want a full day in the Nậm Cang valley without the overnight. 2D1N is the fuller picture: it starts from Hanoi, adds the Mường Hoa valley approach via Ý Linh Hồ and Tả Van, and covers two different ethnic communities (Black H'Mông + Red Dao) across two days of proper trekking. The herb bath on Day 2 is a good reason to choose it on its own." },
      { q: "How hard is the trekking?", a: "Moderate — suitable for anyone with reasonable fitness. The 1 Day route is 2–3 hours of walking on uneven terrace paths with some elevation change. The 2D1N adds a longer Day 1 descent (3h+) through the Mường Hoa valley. No technical sections. Trekking poles are useful but not required. Minimum age 12." },
      { q: "What is the Red Dao herbal bath?", a: "A medicinal bath using a blend of 10–12 mountain herbs traditionally prepared by Red Dao women — used for centuries to treat fatigue and sore muscles after fieldwork. On the 2D1N, it's included at the end of Day 2 in Sa Pa. About 45 minutes of soaking in a wooden tub. You'll want it after two days of walking." },
      { q: "What is the best time of year for the rice terraces?", a: "Sep–Oct for golden harvest colour. May–Jun for flooded mirror-field reflections during transplanting season. Jul–Aug for vivid green and moody cloud conditions. The route is walkable year-round — what changes is what the terraces look like." },
      ...DEFAULT_FAQS.slice(2),
    ],

    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
    upcomingDates: ["2026-07-22", "2026-07-26", "2026-07-27", "2026-08-02"],
  },

  // ── Into Nậm Lúc Waterfall ───────────────────────────────────────────────
  {
    slug:        "into-nam-luc",
    name:        "Into Nậm Lúc Waterfall",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["1 Day"],
    price:       "from $86",
    priceUSD:    86,
    priceVND:    2250000,
    hidePrice:   true,
    tagline:     "A limestone cave, a jungle trek to an untouched waterfall, and the highest viewpoint in Lai Châu — all in one day from Sa Pa.",
    description: "Leave Sa Pa at dawn. Visit Tiên Sơn Cave, then ride motorbike taxis deep into the jungle to the trailhead at 430m. Trek up through primary forest — gaining 470 metres of altitude — to Nậm Lúc Waterfall, swim, eat lunch among the trees, then push to the summit at 900m. Car option ends at Linh Ứng Temple (1,250m) — the best sunset view in all of Lai Châu. Back in Sa Pa by evening.",
    highlights: [
      "Tiên Sơn Cave — limestone cave system",
      "Motorbike taxi into jungle — trailhead at 430m, arranged by Morning Vietnam",
      "Full trek: 430m (trailhead) → 900m (summit) through primary forest",
      "Swim at Nậm Lúc Waterfall — jungle lunch at the falls",
      "Car option: Linh Ứng Temple at 1,250m — sunset over Lai Châu city",
      "Day trip from Sa Pa, back by evening",
    ],
    included: [
      "Transport Sa Pa → Lai Châu → Sa Pa",
      "Motorbike taxi to & from waterfall trailhead (arranged, included)",
      "Cave entrance fee",
      "Jungle lunch at the waterfall",
      "Dedicated Morning Vietnam host, full day",
      "Unlock Challenge",
      "Welcome pack",
    ],
    hub:         "Sa Pa",
    hubUrl:      "/tours/sapa-lai-chau",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    tripGrading: { level: 1, label: "Basic" },
    image:       "/tours/into-nam-luc/1.webp",
    panoramicImage: "/tours/sapa-trekking-classic/panoramic.jpg",
    selectorMode: 'vehicle-only',

    gallery: [
      { src: "/tours/into-nam-luc/1.webp",  alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/2.webp",  alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/3.webp",  alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/4.webp",  alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/5.webp",  alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/6.webp",  alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/7.webp",  alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/8.webp",  alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/9.webp",  alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/10.webp", alt: "Into Nậm Lúc Waterfall" },
      { src: "/tours/into-nam-luc/11.webp", alt: "Into Nậm Lúc Waterfall" },
    ],

    durationOptions: [
      {
        id:       "car",
        label:    "By car",
        price:    105,
        priceVND: 2730000,
        tagline:  "Private car Sa Pa → cave → jungle → waterfall → Linh Ứng Temple sunset. Back by 20:15. Mon departures.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Into Nậm Lúc Waterfall (By Car, $105/person)",
      },
      {
        id:       "motor",
        label:    "By motorbike",
        price:    86,
        priceVND: 2250000,
        tagline:  "Motorbike Sa Pa → cave → jungle → waterfall. No Linh Ứng Temple — back in Sa Pa by 19:30. Thu departures.",
        ctaLabel: "I'm in →",
        ctaNote:  "Valid motorbike licence required for self-ride",
        waText:   "Hi Morning Vietnam — I'd like to book Into Nậm Lúc Waterfall (By Motorbike, $86/person)",
      },
    ],

    tripInfo: {
      "car": [
        { icon: "map-pin",         label: "Meeting point",     value: "Sa Pa town · Mon · 06:00" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "car",             label: "Vehicle",           value: "Private car, full day" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast + jungle lunch included" },
        { icon: "mountain",        label: "Max altitude",      value: "1,250m · Linh Ứng Temple" },
        { icon: "calendar-check",  label: "Departure days",    value: "Mon · Flexible for groups of 3+" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
      "motor": [
        { icon: "map-pin",         label: "Meeting point",     value: "Sa Pa town · Thu · 06:00" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "motorbike",       label: "Vehicle",           value: "Semi-auto 125cc Honda, full day" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast + jungle lunch included" },
        { icon: "mountain",        label: "Max altitude",      value: "900m · Nậm Lúc Waterfall summit" },
        { icon: "calendar-check",  label: "Departure days",    value: "Thu · Flexible for groups of 3+" },
        { icon: "license",         label: "Licence",           value: "Required for self-ride · backseat available" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
    },

    discountPolicy: {
      rules: [
        { label: "Group 10+",      value: "20% off per person" },
        { label: "Min age",        value: "15 years old (fitness & safety requirement)" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "Cave, Jungle & Waterfall",
        slots: [
          "06:00 Breakfast — chicken phở at Sơn Râu, Sa Pa",
          "06:30 Car: depart Sa Pa · drive to Bình Lư, Lai Châu (1h15)",
          "06:20 Motor: vehicle check, waiver sign · 06:30 depart Sa Pa (1h30 to cave)",
          "07:45 Car: Tiên Sơn Cave · 08:00 Motor: Tiên Sơn Cave",
          "08:45 Car: depart for Nậm Lúc trailhead (2h15) · 09:00 Motor: depart (2h30)",
          "11:00 Car: arrive trailhead (430m) · 11:30 Motor: arrive trailhead (430m)",
          "11:00 Car / 11:30 Motor: trek begins — primary forest, gaining altitude",
          "13:00 Car / 13:30 Motor: lunch at the waterfall",
          "13:30 Car / 14:00 Motor: summit push to 900m",
          "14:30 Car / 15:00 Motor: play, swim, explore at the waterfall",
          "15:00 Car / 15:30 Motor: descend to 500m · motorbike taxi picks up",
          "15:30 Car / 16:00 Motor: xe ôm back to trailhead (430m)",
          "16:00 Car: depart for Linh Ứng Temple (1h30) · 16:30 Motor: depart for Sa Pa (3h)",
          "17:30 Car only: Linh Ứng Temple (1,250m) — sunset over Lai Châu city",
          "18:15 Car only: depart for Sa Pa",
          "19:30 Motor: arrive Sa Pa",
          "20:15 Car: arrive Sa Pa",
        ],
      },
    ],

    pitch: {
      headline: "Nậm Lúc doesn't appear on maps that tourists use. That's why it's worth going.",
      bullets: [
        "80km past the last coach road — trailhead is a jungle clearing at 430m, no tourism infrastructure",
        "470m climb through primary forest, lunch cooked and eaten at the waterfall's edge",
        "Car option: Linh Ứng Temple at 1,250m — one of the northwest's best sunsets, almost no one knows it",
      ],
      closingLine: "One day. One waterfall. Nothing packaged about it.",
    },

    valueAnchor: {
      headline: "A waterfall most northwest travellers walk past without knowing exists.",
      paragraphs: [
        "Nậm Lúc is not on any standard tour operator's menu because getting there requires: a driver who knows the road, motorbike taxi contacts at the trailhead, and a guide who's done the forest route before. We have all three, built into the price.",
        "Included: private transport Sa Pa ↔ Lai Châu all day, motorbike taxi in and out of the jungle, cave entrance, jungle lunch, full-day host, Unlock Challenge, welcome pack. Min group 3, max 12 — this never runs as a coach tour.",
      ],
      compareTable: [
        { metric: "Waterfall access",     typical: "No equivalent for foreign tourists — we pioneered this",  us: "5-hour jungle trek, no road" },
        { metric: "Other tourists",       typical: "No equivalent for foreign tourists — we pioneered this",  us: "Likely just your group" },
        { metric: "Altitude range",       typical: "No equivalent for foreign tourists — we pioneered this",  us: "430m → 900m trek + 1,250m sunset" },
        { metric: "Lunch",                typical: "No equivalent for foreign tourists — we pioneered this",  us: "Cooked & eaten in the forest" },
        { metric: "Sunset (Car option)",  typical: "No equivalent for foreign tourists — we pioneered this",  us: "Linh Ứng Temple · 1,250m" },
        { metric: "Unlock Challenge",     typical: "No equivalent for foreign tourists — we pioneered this",  us: "Included" },
      ],
    },

    storytelling: {
      headline: "The waterfall has no gift shop. That's the whole point.",
      paragraphs: [
        "Nậm Lúc is not easy to find. It doesn't appear on Google Maps with a pin. The road to the trailhead exists because locals built it — not because tour operators needed it. The motorbike taxi drivers at the clearing at 430 metres are the same men who take villagers in and out when the forest road allows it.",
        "The trek goes through primary tropical forest — not the kind that's been cleared and planted back, but the kind that closes in around you within five minutes of starting. The canopy is thick enough that heavy rain barely reaches the trail. When the waterfall appears after the final climb, there is no viewing platform, no railing, no food stall. Just water, rock, and the sound of the jungle.",
        "The car option ends the day at Linh Ứng Temple, a Buddhist monastery at 1,250m on the ridge above Lai Châu city. The monks built it for prayer, not for tourism. The view over the valley from the terrace is the kind that makes you stop talking. We get there for the last hour of light.",
      ],
      pullImage: "/tours/into-nam-luc/pull.webp",
    },

    elevationProfile: [
      { time: "06:00", label: "Sa Pa · Meet & phở",        elevation: 1500, icon: "food",     highlight: false },
      { time: "07:45", label: "Tiên Sơn Cave",             elevation: 700,  icon: "cave",     highlight: true  },
      { time: "11:00", label: "Trek begins",               elevation: 430,  icon: "hike",     highlight: false },
      { time: "13:00", label: "Lunch in the jungle",       elevation: 700,  icon: "food",     highlight: false },
      { time: "14:30", label: "Nậm Lúc Summit",           elevation: 900,  icon: "peak",     highlight: true  },
      { time: "15:00", label: "Trekking out",              elevation: 900,  icon: "hike",     highlight: false },
      { time: "15:30", label: "Motorbike taxi",            elevation: 500,  icon: "van",      highlight: false },
      { time: "16:00", label: "To Linh Ứng Temple",       elevation: 430,  icon: "van",      highlight: false },
      { time: "17:30", label: "Sunset · Linh Ứng",        elevation: 1250, icon: "landmark", highlight: true  },
      { time: "20:15", label: "Back in Sa Pa",             elevation: 1500, icon: "resort",   highlight: false },
    ],
    elevationMax: 1500,

    activityCards: [
      {
        badge: "cave", badgeLabel: "Cave",
        time: "07:45 – 08:45",
        title: "Tiên Sơn Cave",
        desc: "A limestone cave system on the Lai Châu side of O Quy Hồ — stalactites, stalagmites, and an underground stream. Not on the Sa Pa tourist circuit. The cave sits at 750m in Tam Đường district, where the valley opens wide before the jungle starts.",
        highlight: false,
      },
      {
        badge: "trek", badgeLabel: "Motorbike taxi",
        time: "11:00 – 11:30",
        title: "Into the Jungle — Motorbike Taxi to the Trailhead",
        desc: "The car stops at 430m. From here, the only way in is motorbike taxis that thread through the final stretch of jungle track. Morning Vietnam arranges this. The 30-minute ride is itself an introduction to the forest before the trek begins.",
        highlight: false,
      },
      {
        badge: "trek", badgeLabel: "Trek",
        time: "11:30 – 14:30",
        title: "Nậm Lúc Waterfall Trek — Primary Forest to 900m",
        desc: "The full route gains 470 metres from the trailhead at 430m to the summit at 900m through primary tropical forest. No trail markers — that's what the guide is for. The waterfall base sits at 500m; the return route dips to 350m on a rough jungle track before xe ôm back to 430m. The forest is dense, the trail is real, and there's nothing touristy about any of it.",
        highlight: true,
      },
      {
        badge: "free", badgeLabel: "Waterfall",
        time: "13:00 – 15:00",
        title: "Nậm Lúc Waterfall — Swim & Explore",
        desc: "At the base: a pool fed by highland streams running off the ridge above. The water is cold and clear. Time here is unstructured — eat, swim, photograph, rest. No timetable on this section. The return motorbike taxi picks you up when you're ready.",
        highlight: true,
      },
      {
        badge: "landmark", badgeLabel: "Sunset",
        time: "17:30 – 18:15 · Car only",
        title: "Linh Ứng Temple — Sunset at 1,250m",
        desc: "A Buddhist monastery on the ridge at 1,250m above Lai Châu city. Built by monks, not for tourists — but the terrace has an unobstructed view over the entire valley. One of the best sunset positions in the northwest. Car option only: motorbike guests return directly to Sa Pa.",
        highlight: true,
      },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "At the start of the day, your host hands you a Morning Vietnam pack. One item in particular earns its place on the trek.",
    },

    seasonality: {
      intro: "The forest is always there. The trail has a season.",
      months: [
        { name: "Jan", level: "best" },
        { name: "Feb", level: "best" },
        { name: "Mar", level: "best" },
        { name: "Apr", level: "good" },
        { name: "May", level: "wet"  },
        { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  },
        { name: "Aug", level: "wet"  },
        { name: "Sep", level: "good" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "best" },
        { name: "Dec", level: "best" },
      ],
      notes: [
        { title: "Best conditions (Oct – Apr)", desc: "Dry trail, clear forest, maximum visibility at Linh Ứng Temple. October–November gives you rice terraces in the valley and sharp afternoon light on the ridge. January–February the mornings are cool and crisp — perfect for a long forest climb." },
        { title: "Wet season (May – Sep)",      desc: "The jungle section is wetter and muddier. The waterfall runs higher and louder — more dramatic, more slippery on the rocks. We check trail conditions each morning and adjust the route if needed. The cave visit is unaffected either way." },
      ],
    },

    faqs: [
      { q: "Car or motorbike — which should I choose?", a: "Car includes Linh Ứng Temple at sunset — a monastery at 1,250m with one of the best views in Lai Châu. Motorbike skips the sunset but costs less and ends earlier (Sa Pa by 19:30). The waterfall trek is the same either way." },
      { q: "Do I need to be fit for the trek?", a: "Yes — moderate fitness required. The trek gains 470m of altitude (430m → 900m) over roughly 3 hours, on uneven forest trail with no technical sections. Minimum age 15. If you can walk comfortably uphill for 90 minutes, you can do this." },
      { q: "Do I need a motorbike licence?", a: "Yes for self-ride — valid licence with motorcycle endorsement required. Backseat (pillion) is available without a licence. Let us know when booking." },
      { q: "What is the motorbike taxi and is it safe?", a: "Motorbike taxis are the standard way locals travel into areas where cars can't go. Morning Vietnam arranges them directly; the drivers know the jungle track. It's a 30-minute ride each way on a narrow forest road." },
      ...DEFAULT_FAQS.slice(2),
    ],

    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
    upcomingDates: ["2026-07-22", "2026-07-23"],
  },

  // ── Unlock Lai Châu ──────────────────────────────────────────────────────
  {
    slug:        "unlock-lai-chau",
    name:        "Unlock Lai Châu",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["2D1N"],
    price:       "from $184",
    priceUSD:    184,
    priceVND:    4790000,
    hidePrice:   true,
    tagline:     "Hanoi to Lai Châu direct — caves, villages, a waterfall, and a sunset monastery. No Sa Pa required.",
    description: "Skip Sa Pa entirely. Take the overnight bus from Hanoi straight into Lai Châu city — then spend two full days in a valley most northwest travellers never reach. Day 1: Động PuSamCap, Lao Chải 1 village, Thác Tác Tình waterfall, sunset and homestay at Sì Thâu Chải Village. Day 2: full jungle trek to Nậm Lúc Waterfall, then Chùa Linh Ứng at dusk — the highest viewpoint in Lai Châu. Sleeper bus back to Hanoi overnight. Car or motorbike — same two days, different way of taking them in.",
    highlights: [
      "Động PuSamCap — one of the largest cave systems in Lai Châu province",
      "Lao Chải 1 village — H'Mông community, local host, no tourist infrastructure",
      "Thác Tác Tình — waterfall swim in the valley",
      "Overnight at Sì Thâu Chải Village — Dao village homestay above the clouds",
      "Day 2: full Nậm Lúc Waterfall trek — 430m → 900m through primary forest",
      "Chùa Linh Ứng at 1,250m — the best sunset viewpoint in Lai Châu",
      "Sleeper bus both ways — zero overlap with the standard Sa Pa circuit",
    ],
    included: [
      "Overnight sleeper bus Hanoi ↔ Lai Châu (both ways)",
      "Private car / motorbike, full 2 days",
      "All meals: Day 1 breakfast → Day 2 dinner",
      "Homestay at Sì Thâu Chải Village (Local Dao homestay)",
      "Hotel (brief stay on arrival morning & departure night)",
      "All activity & entrance fees",
      "Motorbike taxi into Nậm Lúc jungle (Day 2)",
      "Dedicated Morning Vietnam host",
      "Unlock Challenge",
      "Welcome pack",
    ],
    hub:         "Hanoi",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    image:       "/tours/lai-chau-motortour/15.webp",
    panoramicImage: "/tours/sapa-trekking-classic/panoramic.jpg",
    gallery: [
      { src: "/tours/unlock-lai-chau/1.webp",  alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/2.webp",  alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/3.webp",  alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/4.webp",  alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/5.webp",  alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/6.webp",  alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/7.webp",  alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/8.webp",  alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/9.webp",  alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/10.webp", alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/11.webp", alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/12.webp", alt: "Unlock Lai Châu" },
      { src: "/tours/unlock-lai-chau/13.webp", alt: "Unlock Lai Châu" },
    ],
    selectorMode: 'vehicle-only',

    durationOptions: [
      {
        id:       "car",
        label:    "By car",
        price:    208,
        priceVND: 5420000,
        tagline:  "",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Unlock Lai Châu (By Car, $208/person)",
      },
      {
        id:       "motor",
        label:    "By motorbike",
        price:    184,
        priceVND: 4790000,
        tagline:  "Semi-auto 125cc · same two days, same route — felt through every curve. Licence required for self-ride. Mondays.",
        ctaLabel: "I'm in →",
        ctaNote:  "Valid motorbike licence required for self-ride · backseat available",
        waText:   "Hi Morning Vietnam — I'd like to book Unlock Lai Châu (By Motorbike, $184/person)",
      },
    ],

    tripInfo: {
      "car": [
        { icon: "map-pin",         label: "Pickup",            value: "Old Quarter, Hanoi · Sun · 21:30" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "car",             label: "Vehicle",           value: "Sleeper bus (HN ↔ Lai Châu) + private car" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast + lunch + dinner × 2 days" },
        { icon: "home",            label: "Accommodation",     value: "Local Dao Homestay · Sì Thâu Chải Village" },
        { icon: "mountain",        label: "Max altitude",      value: "1,250m · Linh Ứng Temple" },
        { icon: "calendar-check",  label: "Departure days",    value: "Sun nights · Flexible for groups of 3+" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
      "motor": [
        { icon: "map-pin",         label: "Pickup",            value: "Old Quarter, Hanoi · Mon · 21:30" },
        { icon: "users",           label: "Group size",        value: "3 – 12 people" },
        { icon: "motorbike",       label: "Vehicle",           value: "Sleeper bus (HN ↔ Lai Châu) + semi-auto 125cc Honda" },
        { icon: "tools-kitchen-2", label: "Meals",             value: "Breakfast + lunch + dinner × 2 days" },
        { icon: "home",            label: "Accommodation",     value: "Local Dao Homestay · Sì Thâu Chải Village" },
        { icon: "mountain",        label: "Max altitude",      value: "1,250m · Linh Ứng Temple" },
        { icon: "calendar-check",  label: "Departure days",    value: "Mon nights · Flexible for groups of 3+" },
        { icon: "license",         label: "Licence",           value: "Required for self-ride · backseat available" },
        { icon: "lock-open",       label: "Unlock Challenge",  value: "Included" },
      ],
    },

    discountPolicy: {
      rules: [
        { label: "Group 10+",  value: "20% off per person" },
        { label: "Min age",    value: "15 years old" },
      ],
    },

    itinerary: [
      {
        day: 0,
        title: "Night — Hanoi → Lai Châu",
        slots: [
          "21:30  Board sleeper bus at Old Quarter, Hanoi",
          "05:00  Arrive Lai Châu city — check in to hotel, freshen up",
        ],
      },
      {
        day: 1,
        title: "Cave, Village & Waterfall",
        slots: [
          "06:15  Vehicle check · Car: meet your driver · Motor: inspect bike, sign waiver",
          "06:45 – 07:30  Breakfast in Lai Châu city",
          "07:30  Drive to Động PuSamCap (30 min)",
          "08:00 – 09:30  Explore PuSamCap Cave — limestone galleries, stalactites, underground stream",
          "09:30  Drive to Lao Chải 1 village (1h)",
          "10:30 – 11:30  Explore the village with your local host",
          "11:30 – 13:00  Lunch at Lao Chải 1 and afternoon rest",
          "13:00  Drive to Thác Tác Tình (45 min)",
          "13:45 – 15:00  Hike to the waterfall · swim",
          "15:00  Drive to Sì Thâu Chải Village (15 min)",
          "15:15 – 18:15  Explore the Dao village · sunset from the ridge",
          "19:00 – 21:00  Dinner with happy water at the homestay",
          "21:00  Rest",
        ],
      },
      {
        day: 2,
        title: "Jungle, Summit & The Light",
        slots: [
          "07:30 – 08:15  Breakfast at the homestay — clouds still on the peaks",
          "08:15  Drive to Nậm Lúc Waterfall trailhead (3h)",
          "11:15 – 13:15  Trek begins at 430m — primary forest, gaining altitude",
          "13:15 – 13:45  Lunch break on the trail",
          "13:45 – 14:45  Summit push to 900m",
          "14:45 – 15:15  Play, swim, explore at the waterfall",
          "15:15  Descend · xe ôm picks up at 500m",
          "15:45  Xe ôm back to trailhead (430m)",
          "16:15  Drive to Linh Ứng Temple (1h30)",
          "17:45 – 18:30  Sunset at Chùa Linh Ứng — 1,250m above Lai Châu city",
          "18:30  Check in to hotel · rest",
          "20:00 – 22:00  Dinner — Lai Châu specialities with happy water",
          "22:00  Board sleeper bus back to Hanoi",
        ],
      },
    ],

    pitch: {
      headline: "Lai Châu is northwest Vietnam without the tourist circuit. You get there overnight.",
      bullets: [
        "Sleeper bus Hanoi → Lai Châu direct — no Sa Pa leg, no extra day, arrive at dawn",
        "Day 1: cave, H'Mông village, waterfall, Dao homestay above the valley — none of it on a standard menu",
        "Day 2: jungle trek to Nậm Lúc waterfall, then the highest viewpoint in Lai Châu at dusk",
      ],
      closingLine: "Two nights on a sleeper bus. Two days in Lai Châu. Nothing wasted.",
    },

    valueAnchor: {
      headline: "Two full days in the part of the northwest that doesn't get visited.",
      paragraphs: [
        "The price includes both sleeper buses, private car or motorbike for two full days, all meals from Day 1 breakfast through Day 2 dinner, homestay at Sì Thâu Chải Village, hotel (arrival morning and departure night), all entrance fees, motorbike taxi into the Nậm Lúc jungle, full-day host, Unlock Challenge, and welcome pack.",
        "Min group 3, max 12. Departs Monday nights — flexible for private groups of 3 or more.",
      ],
      compareTable: [
        { metric: "Departure point",    typical: "Sa Pa (requires prior travel)",       us: "Hanoi direct — no Sa Pa needed" },
        { metric: "Cave",               typical: "None on standard circuits",           us: "Động PuSamCap — Lai Châu's largest" },
        { metric: "Villages",           typical: "Tourist villages with gift shops",    us: "Lao Chải 1 + Sì Thâu Chải Village — no tourist infrastructure" },
        { metric: "Overnight",          typical: "Hotel in Sa Pa",                      us: "Local Dao homestay · Sì Thâu Chải Village" },
        { metric: "Day 2 waterfall",    typical: "Not available on standard tours",     us: "Full Nậm Lúc jungle trek · 430m → 900m" },
        { metric: "Unlock Challenge",   typical: "Not available",                       us: "Included" },
      ],
    },

    storytelling: {
      headline: "The bus arrives before the city wakes up. That's exactly the point.",
      paragraphs: [
        "Lai Châu city at 5am is quiet in a way Sa Pa never is. The market vendors are setting up. The streets smell like woodsmoke and phở. The sleeper bus from Hanoi pulls in and the day begins before most tourists in the northwest have had breakfast.",
        "Day 1 runs south through the valley. Động PuSamCap is a limestone cave system that sits an hour from Lai Châu city — galleries of stalactites, an underground stream, and almost no other visitors. From there, Lao Chải 1: a H'Mông village where the blacksmith forge is still the centre of the community. Lunch in the village. Then Thác Tác Tình — a waterfall in a narrow gorge where the water is cold and the afternoon light comes through the trees at an angle. By sunset, you're at Sì Thâu Chải Village, a Dao village on the ridge, watching the light leave the valley from the homestay terrace.",
        "Day 2 goes deep. The drive to the Nậm Lúc trailhead takes three hours and ends at a clearing at 430m. From there, the forest closes in. The trek gains 470 metres through primary jungle to the waterfall base, then pushes to the summit at 900m. The water is loud, the pool is cold, and there is no one else here. The day ends at Linh Ứng Temple — a Buddhist monastery at 1,250m on the ridge above the city. The monks built it for prayer. The view is consequence, not intention.",
      ],
      pullImage: "/tours/lai-chau-motortour/15.webp",
    },

    elevationProfile: [
      { time: "21:30", label: "Depart Hanoi",                    elevation: 20,   icon: "van",      highlight: false, day: 0 },
      { time: "05:00", label: "Arrive Lai Châu, quick nap",      elevation: 900,  icon: "resort",   highlight: false, day: 1 },
      { time: "08:00", label: "PuSamCap Cave",                   elevation: 1025, icon: "cave",     highlight: true,  day: 1 },
      { time: "10:30", label: "Lao Chải 1 Village",              elevation: 1160, icon: "village",  highlight: false, day: 1 },
      { time: "11:30", label: "Local lunch with Mong People",    elevation: 1160, icon: "food",     highlight: false, day: 1 },
      { time: "13:45", label: "Swim at Tác Tình Waterfall",      elevation: 1000, icon: "water",    highlight: true,  day: 1 },
      { time: "15:15", label: "Sì Thâu Chải Village · Sunset",          elevation: 1450, icon: "hike",     highlight: true,  day: 1 },
      { time: "07:30", label: "Breakfast in the middle of cloud",elevation: 1450, icon: "food",     highlight: false, day: 2 },
      { time: "08:15", label: "To Nậm Lúc Waterfall",           elevation: 1250, icon: "van",      highlight: false, day: 2 },
      { time: "11:15", label: "Trek begins · 430m",              elevation: 430,  icon: "hike",     highlight: false, day: 2 },
      { time: "13:15", label: "Lunch on trail",                  elevation: 700,  icon: "food",     highlight: false, day: 2 },
      { time: "14:45", label: "Nậm Lúc Waterfall Summit",       elevation: 900,  icon: "peak",     highlight: true,  day: 2 },
      { time: "15:45", label: "Motorbike taxi out · 430m",       elevation: 430,  icon: "van",      highlight: false, day: 2 },
      { time: "17:45", label: "Linh Ứng Temple · 1,250m",       elevation: 1250, icon: "landmark", highlight: true,  day: 2 },
      { time: "18:30", label: "Private time",                    elevation: 900,  icon: "free",     highlight: false, day: 2 },
      { time: "22:00", label: "Bus back to Hanoi",               elevation: 900,  icon: "return",   highlight: false, day: 2 },
    ],
    elevationMax: 1450,

    activityCards: [
      {
        badge: "cave", badgeLabel: "Cave",
        time: "08:00 – 09:30 · Day 1",
        title: "Động PuSamCap",
        desc: "One of the largest cave systems in Lai Châu province. Limestone galleries formed over millions of years, with stalactites, stalagmites, and an underground stream running through the lower chambers. The cave sits an hour south of Lai Châu city, in a karst ridge that most travellers drive past without stopping. No crowds, no light show — just the cave.",
        highlight: true,
      },
      {
        badge: "village", badgeLabel: "Village",
        time: "10:30 – 13:00 · Day 1",
        title: "Lao Chải 1 — H'Mông Village",
        desc: "A working H'Mông community in the valley below Sì Thâu Chải Village — not a display village, not on any coach tour route. Your local host walks you through the rhythms of daily life: the forge, the fields, the weavers. Lunch is cooked in the village and eaten with the family.",
        highlight: false,
      },
      {
        badge: "water", badgeLabel: "Waterfall",
        time: "13:45 – 15:00 · Day 1",
        title: "Thác Tác Tình",
        desc: "A waterfall in a narrow valley gorge at 1,000m — the water comes off the ridge above Sì Thâu Chải Village and drops into a pool cold enough to stop conversation. The hike in is 30 minutes through scrub forest. The swim is the reward.",
        highlight: false,
      },
      {
        badge: "village", badgeLabel: "Homestay",
        time: "15:15 – overnight · Day 1",
        title: "Sì Thâu Chải Village — Dao Village Overnight",
        desc: "A Dao village at 1,450m on the ridge above the valley. Your host family has been running the homestay for years — dinner is local, the happy water is local, and the view at sunset is the kind that takes a while to leave. Morning comes with cloud on the peaks and coffee that makes you stay at the table longer than you planned.",
        highlight: true,
      },
      {
        badge: "trek", badgeLabel: "Trek",
        time: "11:15 – 15:15 · Day 2",
        title: "Nậm Lúc Waterfall — Full Jungle Trek",
        desc: "The trailhead is a clearing at 430m where the road ends. From there: primary tropical forest, no trail markers, and 470 metres of altitude gain to the summit at 900m. The route passes the waterfall base at 500m before pushing to the top. Return is by xe ôm from 500m back to 430m — the trail is too steep and rough to walk out. Two hours up, two hours down, lunch on the trail. Nothing packaged about it.",
        highlight: true,
      },
      {
        badge: "landmark", badgeLabel: "Sunset",
        time: "17:45 – 18:30 · Day 2",
        title: "Chùa Linh Ứng — 1,250m above Lai Châu",
        desc: "A Buddhist monastery on the ridge above Lai Châu city, at 1,250m. The monks built it for practice; the terrace happened to become the best sunset viewpoint in the entire province. The valley spreads out below, the city lights come on as the light leaves the peaks. We arrive for the last hour before dark.",
        highlight: true,
      },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "On the night bus from Hanoi, your host hands you a Morning Vietnam pack. Each item was chosen for what two days in Lai Châu will ask of you.",
    },

    seasonality: {
      intro: "Lai Châu has weather of its own — drier and clearer than Sa Pa in most seasons.",
      months: [
        { name: "Jan", level: "best" },
        { name: "Feb", level: "best" },
        { name: "Mar", level: "best" },
        { name: "Apr", level: "good" },
        { name: "May", level: "wet"  },
        { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  },
        { name: "Aug", level: "wet"  },
        { name: "Sep", level: "good" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "best" },
        { name: "Dec", level: "best" },
      ],
      notes: [
        { title: "Best conditions (Oct – Apr)", desc: "Dry trails, clear skies, and the best light for the homestay sunrise at Sì Thâu Chải Village. October–November the rice terraces in the valley are golden. January–February the air is crisp and the cave system is at its most atmospheric." },
        { title: "Wet season (May – Sep)",      desc: "The Nậm Lúc jungle trek gets muddier and the trail is more demanding. The waterfall runs higher and louder. We monitor trail conditions daily and adjust if needed. PuSamCap Cave and the village visits are unaffected." },
      ],
    },

    faqs: [
      { q: "Car or motorbike — which should I choose?", a: "Both options run the same itinerary across both days. Car is more comfortable for the long drives and easier for those who prefer to focus on the scenery and the people rather than the road. Motorbike gives you the physical experience of the altitude and the valley — every kilometre is felt differently on two wheels. The trek, homestay, and cave are identical either way." },
      { q: "Do I need a motorbike licence?", a: "Yes for self-ride — a valid licence with motorcycle endorsement is required. Backseat (pillion) is available without a licence. Let us know when booking and we'll arrange accordingly." },
      { q: "Do I need to be fit for the Day 2 trek?", a: "Moderate fitness required for Day 2. The Nậm Lúc trek gains 470m of altitude (430m → 900m) over roughly 3 hours on uneven jungle trail. No technical climbing. Minimum age 15. Day 1 is lighter — cave, village, a short waterfall hike." },
      { q: "What is the homestay like at Sì Thâu Chải Village?", a: "A Local Dao family homestay — traditional house, communal dinner, shared sleeping area (mattresses on platform beds with blankets). No luxury. Running water and a basic bathroom. The dinner, the happy water, and the sunrise from the terrace are the experience." },
      ...DEFAULT_FAQS.slice(2),
    ],

    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
    upcomingDates: ["2026-07-24"],
  },

  // ── Fansipan 3D2N ─────────────────────────────────────────────────────────
  {
    slug:        "fansipan-3d2n",
    name:        "Fansipan 3D2N",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["3D2N"],
    price:       "From $192",
    priceUSD:    203,
    priceVND:    5300000,
    hidePrice:   true,
    tagline:     "Three days from Hanoi to the roof of Indochina — village trekking on Day 1, a 2,800m wilderness camp on Day 2, and a 3,143m summit at dawn on Day 3.",
    description: "The full Fansipan experience from Hanoi, on the north-face Trạm Tôn route — the most established trekking approach to the highest point in Indochina. Day 1 eases you in: sleeper bus to Sa Pa, afternoon trek through Ý Linh Hồ, Lao Chải and Tả Van — Black H'Mông and Giáy villages in the Mường Hoa valley — before returning to Sa Pa for the night. Day 2 is the climb: drive to Trạm Tôn trailhead (1,900m — top of O Quy Hồ Pass, Vietnam's highest mountain pass) and trek 6km through cloud forest and bamboo to a wilderness camp at 2,800m. Fall asleep above the cloud layer. Day 3 starts at 4:30am — summit push to 3,143m as the sun rises over the Hoàng Liên range. At this hour, before the cable car starts running, Fansipan is one of the most extraordinary places in Indochina to watch a sunrise. Collect your summit certificate, descend, soak in a Red Dao herbal bath in Sa Pa, and board the overnight bus back to Hanoi. All national park permits, forest ranger clearances, and licensed guide requirements are arranged — mandatory since 2026.",
    highlights: [
      "Day 1 valley trek: Ý Linh Hồ → Lao Chải → Tả Van — three villages, rice terraces, real H'Mông life",
      "Night at 2,800m wilderness camp — stars above the cloud layer, no infrastructure",
      "4:30am summit push to Fansipan 3,143m — roof of Indochina, certificate included",
      "Red Dao herbal bath in Sa Pa after descent — traditional medicinal soak",
      "Full circuit from Hanoi — sleeper bus both ways, nothing to arrange",
      "Small group only · no joined groups · dedicated host across all 3 days",
    ],
    included: [
      "Welcome gift — Morning Vietnam signature pack",
      "Drinking water throughout the tour",
      "Rain poncho",
      "All entrance & national park permit fees",
      "Travel insurance",
      "Personalised commemorative medal · Fansipan 3,143m",
      "Sanitation fee",
      "Licensed trek guide + porter",
      "All transportation within itinerary (sleeper bus HN ↔ Sa Pa · private car Sa Pa ↔ Trạm Tôn)",
      "1 night in Sa Pa guesthouse (Day 1)",
      "1 night wilderness shelter at 2,800m (tent, sleeping bag, mat)",
      "All meals: Day 1 lunch + dinner · Day 2 & 3 full board",
      "Red Dao herbal bath (Day 3)",
    ],
    hub:         "Hanoi",
    variants: [
      { slug: "fansipan-trekking", label: "Only trekking" },
      { slug: "fansipan-3d2n", label: "Extended tour" },
    ],
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    upcomingDates: ["2026-09-20", "2026-09-25"],
    image:       "/tours/fansipan/1.webp",

    panoramicImage: "/tours/fansipan/panorama2.webp",

    gallery: [
      { src: "/tours/fansipan/1.webp",  alt: "Fansipan trekking — mountain trail through cloud forest" },
      { src: "/tours/fansipan/2.webp",  alt: "Fansipan — trekkers on the north-face trail" },
      { src: "/tours/fansipan/3.webp",  alt: "Fansipan — bamboo forest section of the route" },
      { src: "/tours/fansipan/4.webp",  alt: "Fansipan — alpine zone above 2,500m" },
      { src: "/tours/fansipan/5.webp",  alt: "Fansipan — camp at 2,800m with cloud layer below" },
      { src: "/tours/fansipan/6.webp",  alt: "Fansipan — ridge views from the high camp" },
      { src: "/tours/fansipan/7.webp",  alt: "Fansipan — sunrise summit push at 4:30am" },
      { src: "/tours/fansipan/8.webp",  alt: "Fansipan — reaching 3,143m, roof of Indochina" },
      { src: "/tours/fansipan/9.webp",  alt: "Fansipan — summit views over the Hoàng Liên range" },
      { src: "/tours/fansipan/10.webp", alt: "Fansipan — descent through the cloud forest" },
      { src: "/tours/fansipan/11.webp", alt: "Mường Hoa valley — rice terraces, Day 1 trek" },
      { src: "/tours/fansipan/13.webp", alt: "Fansipan — trekking group with Morning Vietnam host" },
    ],

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "3d2n",
        label:    "3D2N from Hanoi",
        price:    203,
        priceVND: 5300000,
        tagline:  "Hanoi → Sa Pa → valley trek Day 1 → Trạm Tôn → 2,800m camp Day 2 → Fansipan summit 3,143m → Sa Pa → Hanoi Day 3.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Fansipan 3D2N. Can you tell me more about available dates?",
        paxTiers: [
          { min: 1, max: 2, price: 203, priceVND: 5300000, note: "This tour departs from a minimum of 3 guests. Booking as 1 or 2 — we'll confirm your date once the group reaches 3." },
          { min: 3, max: 3, price: 203, priceVND: 5300000 },
          { min: 4, max: 5, price: 201, priceVND: 5250000 },
          { min: 6, max: 7, price: 195, priceVND: 5100000 },
          { min: 8, max: 12, price: 192, priceVND: 5000000 },
        ],
      },
    ],

    tripInfo: {
      "3d2n": [
        { icon: "map-pin",         label: "Pickup",        value: "Old Quarter, Hanoi · 06:30 sleeper bus · Day 1" },
        { icon: "users",           label: "Group size",    value: "3 – 12 people · joined or private group" },
        { icon: "car",             label: "Transport",     value: "Sleeper bus (HN ↔ Sa Pa) · private car · trekking" },
        { icon: "tools-kitchen-2", label: "Meals",         value: "Day 1: lunch + dinner · Day 2 & 3: full board" },
        { icon: "home",            label: "Accommodation", value: "Day 1: Sa Pa guesthouse · Day 2: 2,800m wilderness shelter" },
        { icon: "mountain",        label: "Summit",        value: "Fansipan 3,143m · Roof of Indochina" },
        { icon: "trending-up",     label: "Trek",          value: "~15km return · 1,700m accumulated gain" },
        { icon: "calendar-check",  label: "Duration",      value: "3 days 2 nights · departs Hanoi Day 1" },
        { icon: "id",              label: "Required",      value: "Original passport · checked at ranger checkpoints" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "Day 1 — Hanoi → Sa Pa → Mường Hoa Valley",
        slots: [
          "06:30  Sleeper bus departs · Old Quarter, Hanoi",
          "13:30  Arrive Sa Pa · check in · lunch",
          "14:30  Trek begins — Ý Linh Hồ (Black H'Mông) → Lao Chải → Tả Van (Giáy)",
          "19:00  Back to Sa Pa · dinner · explore town (Stone Church, town square)",
          "22:00  Overnight · Sa Pa guesthouse",
        ],
      },
      {
        day: 2,
        title: "Day 2 — Sa Pa → Trạm Tôn → 2,800m Shelter",
        slots: [
          "07:30  Breakfast at hotel · Sa Pa",
          "09:00  Drive to Trạm Tôn (1,900m) · meet porters · gear check · trek departs",
          "12:00  Rest stop + lunch on trail",
          "18:00  Arrive camp · 2,800m · dinner · stars above the old-growth forest",
          "21:00  Overnight · wilderness camp · 2,800m",
        ],
      },
      {
        day: 3,
        title: "Day 3 — Fansipan Summit → Sa Pa → Hanoi",
        slots: [
          "04:00  Wake up · breakfast at camp",
          "04:30  Summit push begins · ~2km from camp to peak",
          "06:30  Fansipan 3,143m · summit · commemorative medal · cloud sea",
          "08:00  Descend to shelter (~2km)",
          "11:00  Shelter · pack up · lunch · continue descent to Trạm Tôn",
          "16:00  Car back to Sa Pa · rest",
          "17:00  Red Dao herbal bath · Sa Pa",
          "18:30  Farewell dinner · Sa Pa",
          "20:00  Sa Pa night market",
          "23:00  Sleeper bus to Hanoi",
          "~05:00 (Day 4)  Arrive Hanoi Old Quarter · end of tour",
        ],
      },
    ],

    pitch: {
      headline: "Fansipan is 3,143m. The cable car takes 20 minutes. The trail takes three days — and those three days are the point.",
      bullets: [
        "Day 1 is not a warm-up — it's the valley trek most Fansipan packages skip: Black H'Mông and Giáy villages in the Mường Hoa, rice terraces, a real afternoon on foot before you've even seen the mountain",
        "The 2,800m camp on the Trạm Tôn ridge is the rarest overnight in North Vietnam — above the cloud layer, below the summit, no infrastructure, no noise",
        "4:30am summit push means you arrive at 3,143m as the sun breaks over the Hoàng Liên range — before the cable car runs, before the crowds. The highest point in Vietnam, Laos, and Cambodia — earned on foot",
      ],
      closingLine: "The summit certificate is the same whether you took the cable car or the trail. What's different is the three days before you got there.",
    },

    storytelling: {
      headline: "The Roof of Indochina — every trekker's dream.",
      paragraphs: [
        "The Hoàng Liên Sơn range is the spine of northern Vietnam — a 180-kilometre ridge running northwest to southeast, marking the boundary between Lào Cai and Lai Châu provinces and forming a hard climatic wall between the Red River basin and the highlands of Lai Châu. Fansipan, at 3,143m, is its highest point and the highest in the old French Indochina territory: higher than anything in Laos or Cambodia. The name is believed to derive from a Hmong phrase meaning 'the huge rocky mountain split in the middle' — a description accurate enough to use as a map. The range is part of Hoàng Liên Sơn National Park, one of Vietnam's most biodiverse protected areas, covering over 29,000 hectares of primary and old-growth forest.",
        "Sa Pa sits at 1,500m on the eastern slope of the range. The French identified it as a hill station site in 1903 and built a resort town here — sanatoriums, villas, a church — exploiting the altitude to escape lowland heat. Most of that architecture is gone. What survived and grew is the town's position as the commercial and social hub for a dozen ethnic minority communities spread across the surrounding valleys: Black H'Mông, Red Dao, Giáy, Tày, Xa Phó. The Mường Hoa valley below Sa Pa to the south contains some of the most extensively cultivated rice terrace landscapes in Southeast Asia — terraces built by H'Mông and Giáy communities over centuries, following the contour lines of slopes that would otherwise be unusable farmland. At the right light and season, the valley floor looks like stacked mirrors.",
        "The vegetation on Fansipan changes completely with every 200m of altitude. Below 2,000m, the north-facing slope is cloud forest: dense, dark, permanent mist, every surface covered in moss, tree ferns growing where they haven't changed since before the road existed. Above 2,000m the forest opens into bamboo — tall, straight, hollow-stemmed, rattling constantly in the wind that comes over the pass. Above 2,500m the bamboo gives way to alpine scrub: dwarf rhododendrons, exposed granite, and a horizon that finally opens. Hoàng Liên Sơn is home to more than 40 rhododendron species — among them ancient trees that bloom between March and April in red, yellow, and deep purple along the upper trail sections and the ridge at 2,800m. Botanists began cataloguing the range's flora seriously only in the 1990s; new species are still being described.",
        "The Red Dao — Người Dao Đỏ — are among the largest ethnic groups in the Sa Pa district and the most visible in the market town. Their red-embroidered headdresses and distinctive tattoo traditions mark them apart even within the already-diverse community of highland peoples here. The Dao are also the keepers of an extensive tradition of medicinal plant knowledge: the herbal bath — tắm thuốc — is not a spa concept but a functional practice, using a specific blend of mountain plants gathered from the forest to treat exhaustion, joint pain, and skin conditions. The formula varies by family but typically includes a dozen or more species, some of which grow only above 1,500m. It is a practice passed down within Dao communities for generations, now available to outsiders through a handful of trusted families in Sa Pa who run the baths the traditional way.",
      ],
      pullImage: "/tours/fansipan/storytelling.webp",
    },

    elevationProfile: [
      { time: "06:30", label: "Depart Hanoi",          elevation: 20,   icon: "van",     highlight: false, day: 1 },
      { time: "13:30", label: "Sa Pa · check in",      elevation: 1500, icon: "food",    highlight: false, day: 1 },
      { time: "14:30", label: "Ý Linh Hồ · trek",     elevation: 1330, icon: "hike",    highlight: false, day: 1 },
      { time: "16:00", label: "Lao Chải Village",      elevation: 1020, icon: "village", highlight: false, day: 1 },
      { time: "17:30", label: "Tả Van · Giáy village", elevation: 1070, icon: "village", highlight: true,  day: 1 },
      { time: "19:00", label: "Sa Pa · dinner",        elevation: 1500, icon: "resort",  highlight: false, day: 1 },

      { time: "07:30", label: "Breakfast · Sa Pa",     elevation: 1500, icon: "food",    highlight: false, day: 2 },
      { time: "09:00", label: "Trạm Tôn · trek begins",elevation: 1900, icon: "hike",    highlight: false, day: 2 },
      { time: "12:00", label: "Lunch on trail",        elevation: 2400, icon: "food",    highlight: false, day: 2 },
      { time: "17:00", label: "Forest · 2,600m",       elevation: 2600, icon: "hike",    highlight: false, day: 2 },
      { time: "18:00", label: "Shelter · 2,800m",       elevation: 2800, icon: "resort",  highlight: true,  day: 2 },

      { time: "04:00", label: "Wake up · breakfast",   elevation: 2800, icon: "hike",    highlight: false, day: 3 },
      { time: "04:30", label: "Summit push",           elevation: 2800, icon: "hike",    highlight: false, day: 3 },
      { time: "06:30", label: "Fansipan · 3,143m",    elevation: 3143, icon: "mountain", highlight: true,  day: 3 },
      { time: "08:00", label: "Begin descent",         elevation: 2971, icon: "hike",    highlight: false, day: 3 },
      { time: "11:00", label: "Shelter · pack up · lunch", elevation: 2800, icon: "food", highlight: false, day: 3 },
      { time: "16:00", label: "Trạm Tôn · car",       elevation: 1900, icon: "van",     highlight: false, day: 3 },
      { time: "17:00", label: "Sa Pa · herbal bath",  elevation: 1500, icon: "resort",  highlight: true,  day: 3 },
      { time: "18:30", label: "Dinner · Sa Pa",        elevation: 1500, icon: "food",    highlight: false, day: 3 },
      { time: "23:00", label: "Sleeper bus · Hanoi",  elevation: 1500, icon: "return",  highlight: false, day: 3 },
    ],
    elevationMax: 3300,

    activityCards: [
      {
        badge: "hike", badgeLabel: "Valley Trek",
        time: "14:30 – 18:00 · Day 1",
        title: "Mường Hoa Valley — H'Mông and Giáy Villages",
        desc: "Day 1's afternoon is a 3.5-hour trek through the Mường Hoa valley south of Sa Pa — through Ý Linh Hồ (Black H'Mông), Lao Chải, and on to Tả Van, a Giáy village at the valley floor. The route descends through rice terraces that step in layers down the hillside, passing between fields still farmed by hand. The valley is quieter than Sa Pa town above it, and the light in the late afternoon catches the terraces differently depending on the season. The host introduces you to people and places.",
        highlight: true,
      },
      {
        badge: "hike", badgeLabel: "Trek",
        time: "08:00 – 16:00 · Day 2",
        title: "Trạm Tôn → Cloud Forest → 2,800m Shelter",
        desc: "The main climb starts at Trạm Tôn (1,900m) on the northern face of the massif — the same trailhead used by serious trekkers since before the cable car existed. The first section runs through cloud forest: mossy trees, hanging lichen, dense canopy. Above 2,200m the bamboo opens up and the views extend across the Hoàng Liên range. The path steepens as you enter the alpine zone above 2,500m — scrub vegetation, exposed rock, the summit visible above. Total gain is roughly 900m over 6km. The shelter at 2,800m sits on a small flat ridge — tents pitched with a clear view to the west. Time at the shelter: late afternoon to pre-dawn. On a clear night, the cloud layer fills the valley below and you're above it.",
        highlight: true,
      },
      {
        badge: "mountain", badgeLabel: "Summit",
        time: "04:45 – 06:30 · Day 3",
        title: "Fansipan 3,143m — Sunrise at the Roof of Indochina",
        desc: "The final 343m of elevation gain starts before dawn — head torches on, temperature well below Sa Pa, the mountain in silence. The summit of Fansipan sits at 3,143m: the highest point in Vietnam, Laos, and Cambodia combined. The temple complex built after the cable car is there, but at this hour, in these conditions, it reads differently. The sunrise over the Hoàng Liên range happens fast — a hard line of light moving across the ridges below. Summit certificate is included. The cable car doesn't run until 7:30am; most mornings you'll have the top to yourselves before the crowds arrive.",
        highlight: true,
      },
      {
        badge: "resort", badgeLabel: "Recovery",
        time: "11:30 – 12:30 · Day 3",
        title: "Red Dao Herbal Bath — Sa Pa",
        desc: "The Red Dao herbal bath is a traditional medicinal soak used by Dao communities in the Sa Pa highlands for recovery after physical exertion — a blend of over a dozen mountain plants including bark, roots, and leaves gathered from the forest. The bath runs at roughly 40°C for 45 minutes. After three days of trekking, the effect on the muscles is immediate. Not a spa treatment — a practical recovery method that has existed in these hills for generations. The farewell lunch follows directly after.",
        highlight: false,
      },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host meets you in Sa Pa with a Morning Vietnam pack before the valley trek. One item was chosen for a night spent above the clouds.",
    },

    seasonality: {
      intro: "Fansipan trekking is seasonal. The summit ridge is exposed, and conditions above 2,500m change fast. We monitor forecasts daily and build rain plans for every departure.",
      months: [
        { name: "Jan", level: "good" },
        { name: "Feb", level: "good" },
        { name: "Mar", level: "best" },
        { name: "Apr", level: "best" },
        { name: "May", level: "wet"  },
        { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  },
        { name: "Aug", level: "wet"  },
        { name: "Sep", level: "good" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "best" },
        { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Best season (Oct – Apr)", desc: "Oct–Nov: the most reliable window — post-monsoon clarity, golden rice terraces in the Mường Hoa valley on Day 1, and cloud inversions at camp are most frequent, the valley disappearing below a white layer while you're above it. Mar–Apr: rhododendron season — over 40 species of ancient rhododendron bloom red, yellow, and purple along the route from 2,000m up, making this the most spectacular time for colour on the trail. Jan–Feb: coldest months, below freezing at the summit, snow on the ridge in some years — extraordinary conditions but requires cold-weather gear briefing." },
        { title: "Wet season (May – Sep)", desc: "We do not operate this tour May–August. Cloud cover is persistent above 2,000m, the trail gets slippery, and since 2026 national park rangers also close the summit section during severe weather. September can open if a stable weather window appears — we monitor and confirm 48 hours in advance." },
      ],
    },

    faqs: [
      { q: "How fit do I need to be?", a: "High fitness required for Day 2 and Day 3. Day 2 is a full day's trek gaining 900m over 6km on uneven mountain trail — expect 6–8 hours of walking. Day 3 starts at 4:30am and requires another 343m of gain in the dark before the summit. No technical climbing, but this is genuine mountain trekking. Minimum age 16. People who do regular hiking or running will be comfortable. Gym-only fitness is not enough — the altitude affects everyone differently." },
      { q: "What does the camp at 2,800m look like?", a: "Basic tents on a flat ridge — sleeping bags and mats are provided. No running water at camp (we carry what we need), basic camp toilet. The altitude means the temperature drops significantly after sunset — expect 5–10°C at night even in warm seasons, below freezing in winter. The experience is the sky and the silence, not the comfort. If you're expecting a mountain hut, this is different." },
      { q: "What if the summit is clouded over?", a: "Cloud cover is part of mountain trekking in Vietnam — we cannot guarantee clear views. On cloudy summit days, the experience is still the 4:30am walk in the dark, the thinning air, and the ridge at 3,143m. We track conditions and give you an honest forecast 48 hours ahead. The trail and camp experience are unaffected by summit weather." },
      { q: "Can I take the cable car down instead of trekking?", a: "No — the cable car only goes from the Sa Pa valley station to the summit station on the south face. The trek approaches from the north face (Trạm Tôn). You cannot exit via cable car from the trekking route. Descent is the same trail." },
      { q: "What's the difference between this and the Fansipan Only Trekking (2D1N)?", a: "The 2D1N version skips Day 1 entirely — no valley trek, no Sa Pa guesthouse night. You start from Sa Pa in the morning, trek to camp, summit the next day, and return to Sa Pa. It's shorter and cheaper, but you miss the Mường Hoa valley section. If you're already based in Sa Pa or pressed for time, the 2D1N is the right choice." },
      { q: "Do I need a permit?", a: "Yes — since 2026, independent trekking to Fansipan is no longer permitted. A licensed guide and an official permit from Hoàng Liên Sơn National Park are mandatory. Your passport or ID is checked at forest ranger stations on the trail. Going without a permit results in a fine and being turned back. We handle all permits and guide certification as part of the tour — nothing to arrange separately." },
      { q: "What gear do I need to bring?", a: "Ankle-support waterproof hiking boots are essential — the trail is uneven and the camp is exposed and cold. Trekking poles are strongly recommended for the descent: they reduce knee load significantly on the 900m drop from summit to trailhead. Bring a layering system (moisture-wicking base, fleece, waterproof outer), a headlamp for the 4:30am summit push, grip gloves for the rocky sections near the top, and high socks to guard against leeches in the lower forest. Pack weight: aim for 5–7kg in your daypack. Camp gear (sleeping bag, mat, tent) is provided." },
      ...DEFAULT_FAQS.slice(2),
    ],

    // Level/label follow Morning Vietnam's own "Mountain Difficulty Rating Chart"
    // (see the reference note at the top of this file) — Fansipan is tier 2
    // "Advanced (Moderate)" on that chart despite being the tallest peak listed,
    // because of its maintained trail and nearby infrastructure.
    tripGrading: {
      level: 2,
      label: "Advanced",
      summary: "Vietnam's tallest peak, but also its most established route — a maintained trail, ranger checkpoints, and the cable car option nearby keep this at Morning Vietnam's 'Advanced' tier, not our hardest. Still two genuine trekking days with a high-altitude overnight, right for reasonably fit walkers without technical mountain experience.",
      criteria: [
        { id: "physical",   label: "Physical demand", score: 3, summary: "6–8 hours of trekking on Day 2 gaining 900m over 6km, plus another 343m of gain before dawn on Day 3. ~15km return, ~1,700m accumulated gain across the two days. No technical climbing — a well-trodden trail, not a bushwhack." },
        { id: "altitude",   label: "Altitude & terrain", score: 3, summary: "Summit at 3,143m and an overnight camp at 2,800m — genuinely cold overnight (often 5–10°C, below freezing in winter), but on a well-established route with rangers and infrastructure nearby, unlike a true wilderness ascent." },
        { id: "remoteness", label: "Remoteness", score: 2, summary: "Trạm Tôn is Vietnam's most established high-mountain trailhead — a ranger-patrolled route inside Hoàng Liên Sơn National Park, with the summit cable car station just over the ridge. The 2,800m camp itself has no facilities, but this is the least remote of Morning Vietnam's mountain treks." },
      ],
    },

    // DRAFT — medicalAccessTime, guideRatio and commsNote below are estimates
    // written from the route's general geography (Trạm Tôn/Sa Pa are far more
    // road-accessible than Putaleng's Lai Châu side) and from Putaleng's stated
    // operating policy, not an operator-confirmed figure for this specific
    // route — flagged for Thế Anh to confirm before this is treated as final.
    safetyInfo: {
      medicalAccessTime: "~2–3 hours from the 2,800m camp to hospital-level care in Sa Pa — shorter than the Lai Châu side treks, since Trạm Tôn sits on a paved road (O Quy Hồ Pass).",
      guideRatio: "A lead guide travels with every group, and porter support scales up with group size — roughly one extra porter for every 2–4 additional guests, up to 3 dedicated porters on our largest groups (12 people).",
      commsNote: "Phone signal is unreliable above the mid-trail rest stop and not available at camp or the summit. Your guide carries the group's primary means of communication — let family know not to expect contact for most of Day 2 and part of Day 3.",
      insuranceNote: "Travel insurance is included for every guest, with coverage up to 100,000,000₫ per person per incident — including emergency evacuation costs.",
      rescueSteps: [
        { title: "On-site response", detail: "Your guide carries a first-aid kit and is trained in wilderness first response. Minor injuries, blisters, and early altitude symptoms are treated on the trail and the group's pace is adjusted immediately." },
        { title: "Assisted evacuation", detail: "If a guest can't continue but isn't in danger, the guide and porters organise a supported descent — using trekking poles or an improvised carry — to the nearest ranger checkpoint or the closest point a vehicle can reach on the O Quy Hồ Pass road." },
        { title: "Medical evacuation", detail: "For serious cases, the guide contacts local emergency support and coordinates transport to the nearest hospital-level facility (Sa Pa or Lào Cai City). Travel insurance covering emergency evacuation is required for every booking." },
      ],
    },

    packingList: [
      { icon: "shirt",            label: "Clothing",         items: ["Quick-dry hiking clothes (avoid cotton)", "Warm mid-layer for the 2,800m camp night", "Waterproof rain jacket", "High socks — leech protection in lower forest"] },
      { icon: "shoe",             label: "Footwear",         items: ["Broken-in waterproof hiking boots with ankle support", "Camp sandals for the shelter"] },
      { icon: "first-aid-kit",    label: "Health & comfort", items: ["Personal medication", "Blister plasters", "Insect repellent", "Sunscreen and a hat", "Hand sanitiser", "Grip gloves for rocky sections near the summit"] },
      { icon: "moon-stars",       label: "Shelter nights",   items: ["Headlamp with spare batteries — needed for the 4:30am summit push", "Sleeping bag, mat and tent are provided at camp"] },
      { icon: "id",               label: "Documents & extras", items: ["Original passport or national ID", "Portable power bank", "Cash for tips (not included in tour price)"] },
    ],

    // Real GPS track recorded on this exact route (Trạm Tôn ⇄ Fansipan summit,
    // out-and-back) — covers the Day 2–3 mountain section of this itinerary.
    // Same file also used on fansipan-trekking (2D1N), since it's the identical
    // trekking route.
    gpxFile: "/tours/fansipan/fansipan-tram-ton.gpx",
    // Waypoints for the GPX route map — 4 distinct markers, all read directly off
    // the real .gpx track above (an out-and-back route, so start and end sit at
    // nearly the same spot):
    //   start/end = Trạm Tôn trailhead (first/last trkpt — ~40m apart, GPS drift
    //               in the parking area)
    //   summit    = highest point on track (idx 5145, km 11.1 — raw GPX read
    //               3,146m; shown here as 3,143m to match the figure used
    //               throughout this tour's copy, within normal GPS rounding)
    //   shelter   = point on the ascending leg closest to 2,800m elevation,
    //               confirmed against the near-identical point on the descent
    //               leg (~40m apart) — i.e. the same out-and-back camp spot
    //               named "shelter" here to match the marker schema, though
    //               this tour's camp is tents, not a structure.
    routeMarkers: {
      start: {
        lat: 22.352808, lon: 103.774855, ele: 1900,
        label: 'Trailhead — Trạm Tôn', desc: 'Top of Ô Quy Hồ Pass, where the trek begins, ~1,900m.'
      },
      summit: {
        lat: 22.303283, lon: 103.775233, ele: 3143,
        label: 'Fansipan Summit', desc: '3,143m — the roof of Indochina.'
      },
      shelter: {
        lat: 22.313683, lon: 103.765556, ele: 2800,
        label: 'Wilderness Camp', desc: 'Overnight camp above the cloud layer, ~2,800m.'
      },
      end: {
        lat: 22.353013, lon: 103.774809, ele: 1900,
        label: 'Finish — Trạm Tôn', desc: 'Same trailhead — this route is an out-and-back.'
      }
    },

    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
  },

  // ── Fansipan — Only Trekking (2D1N) ──────────────────────────────────────
  {
    slug:        "fansipan-trekking",
    name:        "Fansipan - Trekking",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["2D1N"],
    price:       "From $140",
    priceUSD:    148,
    priceVND:    3850000,
    hidePrice:   true,
    tagline:     "Summit Fansipan the right way — two days on the trail from Trạm Tôn, a 2,800m wilderness camp, and a dawn ascent to 3,143m.",
    description: "The trekking-only version of the Fansipan route — for those already in Sa Pa who want to go straight to the mountain. Day 1 drives from Sa Pa to Trạm Tôn trailhead at 1,900m — the top of O Quy Hồ Pass, Vietnam's highest mountain pass — and climbs 6km through three vegetation zones: cloud forest, bamboo above 2,000m, and alpine scrub approaching 2,600m. Camp at 2,800m on an exposed ridge, above the cloud layer. Day 2 starts at 4:30am: summit push to Fansipan 3,143m — the highest point in Vietnam, Laos, and Cambodia — as the sun rises over the Hoàng Liên range, summit certificate, then descent back to Sa Pa. All national park permits, forest ranger clearances, and licensed guide requirements are included — mandatory since 2026. Hanoi pickup available (+450,000₫/person).",
    highlights: [
      "Trek from Trạm Tôn (1,900m) — the original trailhead, north face approach",
      "Night at 2,800m wilderness camp — above the cloud layer",
      "4:30am summit push to Fansipan 3,143m — the roof of Indochina",
      "Summit certificate included",
      "Optional: Red Dao herbal bath in Sa Pa after descent",
      "Hanoi pickup available (+450,000₫/person)",
    ],
    included: [
      "Welcome gift — Morning Vietnam signature pack",
      "Drinking water throughout the tour",
      "Rain poncho",
      "All entrance & national park permit fees",
      "Travel insurance",
      "Personalised commemorative medal · Fansipan 3,143m",
      "Sanitation fee",
      "Licensed trek guide + porter",
      "All transportation within itinerary (private car Sa Pa ↔ Trạm Tôn)",
      "1 night wilderness shelter at 2,800m (tent, sleeping bag, mat)",
      "All meals: Day 1 lunch + dinner · Day 2 full board",
    ],
    hub:         "Sa Pa",
    variants: [
      { slug: "fansipan-trekking", label: "Only trekking" },
      { slug: "fansipan-3d2n", label: "Extended tour" },
    ],
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    upcomingDates: ["2026-09-21", "2026-09-26"],
    image:       "/tours/fansipan/5.webp",

    panoramicImage: "/tours/fansipan/panorama.webp",

    gallery: [
      { src: "/tours/fansipan/1.webp",  alt: "Fansipan trekking — mountain trail through cloud forest" },
      { src: "/tours/fansipan/2.webp",  alt: "Fansipan — trekkers on the north-face trail" },
      { src: "/tours/fansipan/3.webp",  alt: "Fansipan — bamboo forest section of the route" },
      { src: "/tours/fansipan/4.webp",  alt: "Fansipan — alpine zone above 2,500m" },
      { src: "/tours/fansipan/5.webp",  alt: "Fansipan — camp at 2,800m with cloud layer below" },
      { src: "/tours/fansipan/6.webp",  alt: "Fansipan — ridge views from the high camp" },
      { src: "/tours/fansipan/7.webp",  alt: "Fansipan — sunrise summit push at 4:30am" },
      { src: "/tours/fansipan/8.webp",  alt: "Fansipan — reaching 3,143m, roof of Indochina" },
      { src: "/tours/fansipan/9.webp",  alt: "Fansipan — summit views over the Hoàng Liên range" },
      { src: "/tours/fansipan/10.webp", alt: "Fansipan — descent through the cloud forest" },
      { src: "/tours/fansipan/13.webp", alt: "Fansipan — trekking group with Morning Vietnam host" },
    ],

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "2d1n",
        label:    "2D1N from Sa Pa",
        price:    148,
        priceVND: 3850000,
        tagline:  "Sa Pa → Trạm Tôn (1,900m) → 2,800m camp Day 1 → Fansipan 3,143m summit at dawn → Sa Pa Day 2.",
        ctaLabel: "I'm in →",
        ctaNote:  "Hanoi pickup +450,000₫/person",
        waText:   "Hi Morning Vietnam — I'd like to book Fansipan - Trekking (2D1N). Can you tell me about available dates?",
        paxTiers: [
          { min: 1, max: 2, price: 148, priceVND: 3850000, note: "This tour departs from a minimum of 3 guests. Booking as 1 or 2 — we'll confirm your date once the group reaches 3." },
          { min: 3, max: 3, price: 148, priceVND: 3850000 },
          { min: 4, max: 5, price: 146, priceVND: 3800000 },
          { min: 6, max: 7, price: 144, priceVND: 3750000 },
          { min: 8, max: 12, price: 140, priceVND: 3650000 },
        ],
      },
    ],

    tripInfo: {
      "2d1n": [
        { icon: "map-pin",         label: "Pickup",        value: "Sa Pa · morning · or Hanoi pickup +450,000₫/person" },
        { icon: "users",           label: "Group size",    value: "3 – 12 people · joined or private group" },
        { icon: "car",             label: "Transport",     value: "Private car Sa Pa ↔ Trạm Tôn · trekking" },
        { icon: "tools-kitchen-2", label: "Meals",         value: "Day 1: lunch + dinner · Day 2: full board" },
        { icon: "home",            label: "Accommodation", value: "2,800m wilderness shelter (tent, sleeping bag, mat)" },
        { icon: "mountain",        label: "Summit",        value: "Fansipan 3,143m · Roof of Indochina" },
        { icon: "trending-up",     label: "Trek",          value: "~15km return · 1,700m accumulated gain" },
        { icon: "calendar-check",  label: "Duration",      value: "2 days 1 night · starts Sa Pa morning" },
        { icon: "id",              label: "Required",      value: "Original passport · checked at ranger checkpoints" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "Day 1 — Sa Pa → Trạm Tôn → 2,800m Shelter",
        slots: [
          "07:30  Breakfast at hotel · Sa Pa",
          "09:00  Car to Trạm Tôn trailhead · 1,900m · meet porters · water and gear check · trek departs",
          "12:00  Mid-trail stop at a small shelter · lunch · rest before the steeper section",
          "13:00  Continue climbing — cloud forest, rocky switchbacks, views opening above 2,000m",
          "17:00  Arrive camp · 2,800m · dinner · stars above the old-growth forest",
          "21:00  Sleep at 2,800m",
          "Overnight · wilderness camp · 2,800m",
        ],
      },
      {
        day: 2,
        title: "Day 2 — Fansipan 3,143m → Red Dao Bath → Sa Pa Night",
        slots: [
          "04:00  Wake up · breakfast in the cold · head torches on",
          "04:30  Summit push begins · 2km from camp to the peak",
          "06:30  Fansipan 3,143m · roof of Indochina · commemorative medal · sea of clouds below",
          "09:30  Descent to shelter · ~2km back down",
          "11:00  Pack up · lunch at shelter · begin full descent to Trạm Tôn",
          "15:00  Car from Trạm Tôn back to Sa Pa",
          "15:30 – 17:00  Red Dao herbal bath · Sa Pa — traditional leaf bath, 40°C, 45 minutes",
          "17:00 – 18:30  Dinner at a local restaurant · Sa Pa town centre",
          "20:00 – 23:00  Town square and Sa Pa night market",
          "23:00  Check in to hotel in Sa Pa · or overnight bus to Hanoi",
        ],
      },
    ],

    pitch: {
      headline: "Two days. One night at 2,800m. One sunrise at 3,143m. The direct route — for those already in Sa Pa who want the mountain without anything else.",
      bullets: [
        "Trạm Tôn approach: the original north-face route, starting at 1,900m on Vietnam's highest mountain pass — wide, well-marked, and the most reliable trail to the summit",
        "2,800m camp: a ridge above the cloud layer — the rarest overnight in North Vietnam, with spring water, mountain-rated sleeping bags, and the kind of sky you don't see from Sa Pa town",
        "4:30am summit push to 3,143m — the highest point in Vietnam, Laos, and Cambodia — at the moment the Hoàng Liên range catches the first light, before the cable car starts running",
      ],
      closingLine: "If you're already in Sa Pa and you have two days, the trail is the only version worth taking.",
    },

    storytelling: {
      headline: "The Roof of Indochina — every trekker's dream.",
      paragraphs: [
        "O Quy Hồ is Vietnam's highest mountain pass — a 50-kilometre road that crosses the Hoàng Liên Sơn range at roughly 1,900m, connecting Sa Pa on the eastern side with the Lai Châu basin to the west. The pass has been a trade and migration route for highland communities for centuries; the modern road was built during the French colonial period and improved repeatedly since. Trạm Tôn, the checkpoint station near the top, is the northern trailhead for Fansipan — the point where the route into the national park begins. The pass itself is one of the most dramatic road sections in Vietnam: cloud-covered most mornings, cleared by wind in the afternoon, with views east across the Sa Pa valley and west toward the Lai Châu lowlands on clear days.",
        "Hoàng Liên Sơn National Park covers 29,845 hectares across the range — established in 1996 and listed as a UNESCO Biosphere Reserve candidate for its exceptional biodiversity. The northern face of Fansipan, where the trekking route runs, is primary forest that has never been logged commercially. The cloud forest below 2,000m supports over 2,000 recorded plant species, among them 20+ orchid species endemic to the range. Above 2,000m, a bamboo belt — Fargesia and Yushania species — forms a near-continuous cover that has historically made navigation above the treeline difficult without a guide. This is part of why independent trekking was restricted: the forest disorients, trails divide, and the weather shifts within minutes at altitude.",
        "The Hoàng Liên Sơn range is geologically part of the same uplift system that produced the Himalayas — formed by the collision of the Indian and Eurasian plates beginning roughly 50 million years ago, continuing to rise at a measurable rate. The rock exposed on Fansipan's upper sections is mainly granite and gneiss, grey and fractured, warm to the touch in the afternoon sun even when the air is cold. The summit area at 3,143m is wind-scoured and exposed: a small plateau of boulders where the Buddhist temple complex was built after the cable car opened in 2016. Below zero temperatures occur at the summit even in April; the daily temperature range from valley floor to peak can exceed 20°C.",
        "Sa Pa town sits at 1,500m and has been the commercial hub for a cluster of highland ethnic communities for over a century — Black H'Mông, Red Dao, Giáy, Tày, Xa Phó. The Saturday market that draws people down from the surrounding villages is one of the oldest in the region, predating the tourist economy. The Red Dao community — known for their red-embroidered headdresses and extensive medicinal plant knowledge — practice tắm thuốc, the herbal bath: a blend of a dozen or more forest plants, boiled and used as a therapeutic soak after physical exertion or illness. The recipe is family-specific and passed down orally. Several Dao families in Sa Pa offer the bath to outsiders using traditional preparations, without the spa-hotel packaging. After two days on the mountain, 40°C water and the specific smell of Dao medicinal plants is something you'll remember longer than the summit.",
      ],
      pullImage: "/tours/fansipan/storytelling.webp",
    },

    elevationProfile: [
      { time: "07:30", label: "Breakfast · Sa Pa hotel",  elevation: 1500, icon: "food",    highlight: false, day: 1 },
      { time: "09:00", label: "Trạm Tôn · trek begins",  elevation: 1900, icon: "hike",    highlight: false, day: 1 },
      { time: "12:00", label: "Mid-trail lunch",          elevation: 2400, icon: "food",    highlight: false, day: 1 },
      { time: "17:00", label: "Shelter · 2,800m",          elevation: 2800, icon: "resort",  highlight: true,  day: 1 },

      { time: "04:00", label: "Wake up · breakfast",      elevation: 2800, icon: "hike",    highlight: false, day: 2 },
      { time: "06:30", label: "Fansipan · 3,143m",        elevation: 3143, icon: "mountain",highlight: true,  day: 2 },
      { time: "08:00", label: "Begin descent",             elevation: 2971, icon: "hike",    highlight: false, day: 2 },
      { time: "11:00", label: "Shelter · pack up · lunch",elevation: 2800, icon: "food",    highlight: false, day: 2 },
      { time: "17:00", label: "Sa Pa · herbal bath",      elevation: 1500, icon: "resort",  highlight: true,  day: 2 },
      { time: "18:30", label: "Dinner · Sa Pa",           elevation: 1500, icon: "food",    highlight: false, day: 2 },
      { time: "20:00", label: "Night market · Sa Pa",     elevation: 1500, icon: "village", highlight: false, day: 2 },
      { time: "23:00", label: "Hotel or bus to Hanoi",    elevation: 1500, icon: "return",  highlight: false, day: 2 },
    ],
    elevationMax: 3300,

    activityCards: [
      {
        badge: "hike", badgeLabel: "Trek",
        time: "09:00 – 17:00 · Day 1",
        title: "Trạm Tôn → Cloud Forest → 2,800m",
        desc: "The climb starts at Trạm Tôn trailhead (1,900m) and gains 900m over 6km to the high camp. The route passes through three distinct vegetation zones: dense cloud forest in the lower section, bamboo above 2,000m, and alpine scrub as you approach 2,600m. There are fixed ropes on some steeper sections. Total walking time is 7–8 hours including stops. The trail is uneven, rocky in places, and muddy after rain. Trekking poles are strongly recommended.",
        highlight: true,
      },
      {
        badge: "resort", badgeLabel: "Shelter",
        time: "17:00 – 04:00 · Night",
        title: "2,800m Wilderness Shelter",
        desc: "The shelter sits on a flat section of ridge at 2,800m — tents, sleeping bags rated for mountain temperatures, and a shelter dinner cooked by your host. On clear nights the valley below is invisible under cloud, and the sky is the widest you've seen. On overcast nights the experience is different: the wind in the tents, the cold, the darkness below the summit. Both are part of this mountain. The alarm goes at 4:00am.",
        highlight: true,
      },
      {
        badge: "mountain", badgeLabel: "Summit",
        time: "04:30 – 06:30 · Day 2",
        title: "Fansipan 3,143m — Roof of Indochina",
        desc: "The final 2km from camp to the peak starts in darkness — head torch, cold air, the path steep and familiar by now. The last section includes some scrambling on rocky terrain; your host guides every step. At 3,143m the horizon is a ring of ridgelines. The sunrise moves from east to west across the Hoàng Liên range in about 20 minutes — if the sky is clear. Commemorative medal included. At this hour, before the cable car starts running, the top is yours.",
        highlight: true,
      },
      {
        badge: "resort", badgeLabel: "Recovery",
        time: "15:30 – 17:00 · Day 2",
        title: "Red Dao Herbal Bath — Sa Pa",
        desc: "After two days on the mountain — 900m of gain, a night at 2,800m, the summit before dawn, and the full descent — the Red Dao herbal bath is not a luxury addition. It's a traditional medicinal practice used by the Red Dao people of the Sa Pa highlands for recovery after physical exertion. The bath is a blend of over a dozen mountain plants: bark, roots, and leaves gathered from the surrounding forest, brewed into a dark aromatic soak at roughly 40°C. The practice improves circulation and accelerates muscle recovery — the Dao communities have used it this way for generations. Forty-five minutes in the water. Every muscle understands the value.",
        highlight: false,
      },
      {
        badge: "village", badgeLabel: "Sa Pa Night",
        time: "17:00 – 23:00 · Day 2",
        title: "Sa Pa Evening — Dinner, Square, Night Market",
        desc: "The last hours in Sa Pa. Dinner at a local restaurant in the town centre — the kind of meal after a summit that tastes different from any other. After: the stone church square, the night market, the mix of H'Mông vendors, travellers, and locals that give Sa Pa its after-dark character. The market runs until the streets empty. For those taking the overnight bus, departure is 23:00 and the journey arrives in Hanoi by early morning. For those staying: Sa Pa's hotels are quiet after midnight, and the mountain is still there in the window.",
        highlight: false,
      },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host meets you in Sa Pa with a Morning Vietnam pack before departure to Trạm Tôn. One item was chosen for a night at 2,800m.",
    },

    seasonality: {
      intro: "Fansipan trekking is seasonal. Conditions above 2,500m change fast and the summit ridge is fully exposed. We monitor forecasts 48 hours ahead.",
      months: [
        { name: "Jan", level: "good" },
        { name: "Feb", level: "good" },
        { name: "Mar", level: "best" },
        { name: "Apr", level: "best" },
        { name: "May", level: "wet"  },
        { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  },
        { name: "Aug", level: "wet"  },
        { name: "Sep", level: "good" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "best" },
        { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Best season (Oct – Apr)", desc: "Oct–Nov: clearest skies, post-monsoon air, and cloud inversions most frequent — the valley disappears below a white layer while you're at camp above it. Mar–Apr: rhododendron season — over 40 species of ancient rhododendron bloom red, yellow, and purple along the trail from 2,000m up; the camp ridge has views into the blooming forest below. Jan–Feb: coldest months, below freezing at the summit, ice on the rocky sections near the top — extraordinary conditions, but cold-weather gear briefing required." },
        { title: "Wet season (May – Sep)", desc: "We do not operate this tour May–August. Cloud cover is persistent above 2,000m, the trail is slippery, and since 2026 national park rangers close the summit section during severe weather. Leeches are more active in wet season — high socks are always advised regardless. September can open if a stable window appears — we confirm 48 hours ahead." },
      ],
    },

    faqs: [
      { q: "How fit do I need to be?", a: "High fitness required. Day 1 is 900m of elevation gain over 6km on mountain trail — 7–8 hours of walking. Day 2 adds another 343m before dawn. No technical climbing, but this is serious trekking. Minimum age 16. Regular hikers will be fine. Gym-only fitness is not enough preparation." },
      { q: "What does the camp look like?", a: "Basic tents on a ridge at 2,800m. Sleeping bags and mats are provided (rated for mountain conditions). No running water at camp. Expect 5–10°C at night in warm months, below freezing in winter. The view is the point, not the comfort." },
      { q: "Can I pick up from Hanoi?", a: "Yes — Hanoi pickup is available at an additional cost of 450,000₫ per person. This means a sleeper bus or private transfer to Sa Pa the night before. We'll arrange the logistics when you enquire." },
      { q: "What if I want to add the valley trekking day?", a: "That's the Fansipan 3D2N tour — it adds a full Day 1 in the Mường Hoa valley (Ý Linh Hồ, Lao Chải, Tả Van) and an extra night in Sa Pa before the mountain section. Same mountain route, but with the cultural context built in." },
      { q: "Can I take the cable car down?", a: "No — the cable car is on the south face and can only be used from the summit station to the valley station on that side. The trekking route is on the north face (Trạm Tôn). Descent is the same trail you climbed." },
      { q: "Do I need a permit?", a: "Yes — since 2026, independent trekking on Fansipan is no longer permitted. A licensed guide and a national park permit from Hoàng Liên Sơn National Park are mandatory. Your passport is checked at forest ranger stations on the trail. We handle all permits and guide certification — nothing to arrange on your side. Trekking without a permit results in a fine and being turned back." },
      { q: "What gear should I bring?", a: "Ankle-support waterproof hiking boots are non-negotiable — the trail is rocky and the camp is exposed. Trekking poles reduce knee load significantly on the 900m descent and are strongly recommended. Bring a layering system (moisture-wicking base, fleece, waterproof outer), a headlamp for the 4:30am push, grip gloves for the rocky sections near the top, and high socks to guard against leeches in the lower forest. Pack weight target: 5–7kg. Sleeping bags, mats, and tents are provided at camp." },
      ...DEFAULT_FAQS.slice(2),
    ],

    // Level/label follow Morning Vietnam's own "Mountain Difficulty Rating Chart"
    // (see the reference note at the top of this file) — Fansipan is tier 2
    // "Advanced (Moderate)" on that chart despite being the tallest peak listed,
    // because of its maintained trail and nearby infrastructure.
    tripGrading: {
      level: 2,
      label: "Advanced",
      summary: "Vietnam's tallest peak, but also its most established route — a maintained trail, ranger checkpoints, and the cable car option nearby keep this at Morning Vietnam's 'Advanced' tier, not our hardest. Still two genuine trekking days with a high-altitude overnight, right for reasonably fit walkers without technical mountain experience.",
      criteria: [
        { id: "physical",   label: "Physical demand", score: 3, summary: "7–8 hours of trekking on Day 1 gaining 900m over 6km, plus another 343m of gain before dawn on Day 2. ~15km return, ~1,700m accumulated gain across the two days. No technical climbing — a well-trodden trail, not a bushwhack." },
        { id: "altitude",   label: "Altitude & terrain", score: 3, summary: "Summit at 3,143m and an overnight camp at 2,800m — genuinely cold overnight (often 5–10°C, below freezing in winter), but on a well-established route with rangers and infrastructure nearby, unlike a true wilderness ascent." },
        { id: "remoteness", label: "Remoteness", score: 2, summary: "Trạm Tôn is Vietnam's most established high-mountain trailhead — a ranger-patrolled route inside Hoàng Liên Sơn National Park, with the summit cable car station just over the ridge. The 2,800m camp itself has no facilities, but this is the least remote of Morning Vietnam's mountain treks." },
      ],
    },

    // DRAFT — same estimated safety figures as fansipan-3d2n (identical
    // mountain route and operating policy) — flagged for Thế Anh to confirm.
    safetyInfo: {
      medicalAccessTime: "~2–3 hours from the 2,800m camp to hospital-level care in Sa Pa — shorter than the Lai Châu side treks, since Trạm Tôn sits on a paved road (O Quy Hồ Pass).",
      guideRatio: "A lead guide travels with every group, and porter support scales up with group size — roughly one extra porter for every 2–4 additional guests, up to 3 dedicated porters on our largest groups (12 people).",
      commsNote: "Phone signal is unreliable above the mid-trail rest stop and not available at camp or the summit. Your guide carries the group's primary means of communication — let family know not to expect contact for most of Day 1 and part of Day 2.",
      insuranceNote: "Travel insurance is included for every guest, with coverage up to 100,000,000₫ per person per incident — including emergency evacuation costs.",
      rescueSteps: [
        { title: "On-site response", detail: "Your guide carries a first-aid kit and is trained in wilderness first response. Minor injuries, blisters, and early altitude symptoms are treated on the trail and the group's pace is adjusted immediately." },
        { title: "Assisted evacuation", detail: "If a guest can't continue but isn't in danger, the guide and porters organise a supported descent — using trekking poles or an improvised carry — to the nearest ranger checkpoint or the closest point a vehicle can reach on the O Quy Hồ Pass road." },
        { title: "Medical evacuation", detail: "For serious cases, the guide contacts local emergency support and coordinates transport to the nearest hospital-level facility (Sa Pa or Lào Cai City). Travel insurance covering emergency evacuation is required for every booking." },
      ],
    },

    packingList: [
      { icon: "shirt",            label: "Clothing",         items: ["Quick-dry hiking clothes (avoid cotton)", "Warm mid-layer for the 2,800m camp night", "Waterproof rain jacket", "High socks — leech protection in lower forest"] },
      { icon: "shoe",             label: "Footwear",         items: ["Broken-in waterproof hiking boots with ankle support", "Camp sandals for the shelter"] },
      { icon: "first-aid-kit",    label: "Health & comfort", items: ["Personal medication", "Blister plasters", "Insect repellent", "Sunscreen and a hat", "Hand sanitiser", "Grip gloves for rocky sections near the summit"] },
      { icon: "moon-stars",       label: "Shelter nights",   items: ["Headlamp with spare batteries — needed for the 4:30am summit push", "Sleeping bag, mat and tent are provided at camp"] },
      { icon: "id",               label: "Documents & extras", items: ["Original passport or national ID", "Portable power bank", "Cash for tips (not included in tour price)"] },
    ],

    // Same real GPS track as fansipan-3d2n — this tour is exactly that trekking route.
    gpxFile: "/tours/fansipan/fansipan-tram-ton.gpx",
    routeMarkers: {
      start: {
        lat: 22.352808, lon: 103.774855, ele: 1900,
        label: 'Trailhead — Trạm Tôn', desc: 'Top of Ô Quy Hồ Pass, where the trek begins, ~1,900m.'
      },
      summit: {
        lat: 22.303283, lon: 103.775233, ele: 3143,
        label: 'Fansipan Summit', desc: '3,143m — the roof of Indochina.'
      },
      shelter: {
        lat: 22.313683, lon: 103.765556, ele: 2800,
        label: 'Wilderness Camp', desc: 'Overnight camp above the cloud layer, ~2,800m.'
      },
      end: {
        lat: 22.353013, lon: 103.774809, ele: 1900,
        label: 'Finish — Trạm Tôn', desc: 'Same trailhead — this route is an out-and-back.'
      }
    },

    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,
  },

  // ── Putaleng 3D2N ─────────────────────────────────────────────────────────
  {
    slug:        "putaleng-3d2n",
    name:        "Putaleng 3D2N",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["3D2N"],
    price:       "From $178",
    priceUSD:    186,
    priceVND:    4850000,
    hidePrice:   true,
    tagline:     "Three days from Hanoi into the densest primary forest on any top-10 Vietnamese peak — Lai Châu culture on Day 1, a full summit traverse on Days 2–3, finishing in a Red Dao village with a herbal bath.",
    description: "Putaleng is 3,049m and Vietnam's third highest peak — but what makes it different from every other peak on that list is the forest. The Tà Lèng approach on the Lai Châu side of the Hoàng Liên Sơn range is primary old-growth that has never been commercially logged: cloud forest below 2,000m, a bamboo belt above it, and above that a rhododendron ridge so dense the sub-summit at 2,400m is simply called Rhododendron Peak. Day 1 is Lai Châu: sleeper bus from Hanoi, Pusamcap cave, and an evening in Lao Chải 1 — an H'Mông village at the foot of the mountain. Day 2 is the climb: motorbike taxi to the trailhead, a full day through old-growth forest, shelter and lunch at 2,522m, summit at 3,049m in the afternoon, sleep at the shelter. Day 3 is the descent — not back the way you came, but a traverse: down through the rhododendron ridge at Rhododendron Peak, through old-growth all the way to Sì Thâu Chải village — a Red Dao community where the herbal bath closes the journey. Two mountain communities, two different slopes, one summit in between.",
    highlights: [
      "Day 1 in Lai Châu — Pusamcap cave and Lao Chải 1 H'Mông village before the trek begins",
      "Tà Lèng trailhead approach — primary old-growth, the wilder Lai Châu side of the massif",
      "Summit Putaleng 3,049m — Vietnam's third highest peak, afternoon summit on Day 2",
      "Post-summit reward at the shelter (~2,522m) — sturgeon and beef hotpot, not the plain chicken hotpot most trekking tours serve",
      "Rhododendron Peak ridge (~2,400m) on Day 3 — especially in Mar–Apr bloom",
      "True traverse: H'Mông Tà Lèng valley → summit → Red Dao Sì Thâu Chải village",
      "Red Dao herbal bath in Sì Thâu Chải — a functional Dao recovery practice, not a spa",
      "Small group only · max 12 people · no joined groups",
    ],
    included: [
      "Welcome gift — Morning Vietnam signature pack",
      "Drinking water throughout the tour",
      "Rain poncho",
      "All entrance & forest permit fees",
      "Travel insurance",
      "Personalised commemorative medal · Putaleng 3,049m",
      "Sanitation fee",
      "Licensed trek guide + porter",
      "All transportation within itinerary (sleeper bus HN → Lai Châu · minibus Lai Châu → Tà Lèng · motorbike taxi to trailhead · bus Sì Thâu Chải → Hanoi)",
      "1 night H'Mông homestay in Lao Chải 1 (Day 1)",
      "1 night mountain shelter (~2,522m) (Day 2)",
      "All meals: Day 1 lunch + dinner · Day 2 & 3 full board",
      "Post-summit hotpot dinner — sturgeon and beef, cooked at the shelter (~2,522m)",
      "Red Dao herbal bath in Sì Thâu Chải (Day 3)",
    ],
    hub:         "Hanoi",
    variants: [
      { slug: "putaleng-trekking", label: "Only trekking" },
      { slug: "putaleng-3d2n", label: "Extended tour" },
    ],
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    upcomingDates: ["2026-12-11", "2026-12-29"],
    upcomingDateNotes: {"2026-12-29": "Celebrating the New Year in the mountain"},
    image:       "/tours/putaleng/1.webp",

    panoramicImage: "/tours/putaleng/panorama.webp",

    gallery: [
      { src: "/tours/putaleng/1.webp",  alt: "Putaleng — cloud forest on the Tà Lèng approach trail" },
      { src: "/tours/putaleng/2.webp",  alt: "Putaleng — ancient rhododendron trees in full bloom" },
      { src: "/tours/putaleng/3.webp",  alt: "Putaleng — mossy old-growth forest below 2,000m" },
      { src: "/tours/putaleng/4.webp",  alt: "Putaleng summit 3,049m — views over the Hoàng Liên range" },
      { src: "/tours/putaleng/5.webp",  alt: "Putaleng — bamboo forest above 2,000m" },
      { src: "/tours/putaleng/6.webp",  alt: "Rhododendron Peak — the rhododendron ridge on descent" },
      { src: "/tours/putaleng/7.webp",  alt: "Putaleng — stream crossing in the primary forest" },
      { src: "/tours/putaleng/9.webp",  alt: "Putaleng — trekking through old-growth forest" },
      { src: "/tours/putaleng/10.webp", alt: "Putaleng — morning mist over the Hoàng Liên Sơn range" },
      { src: "/tours/putaleng/11.webp", alt: "Putaleng — camp shelter at 2,522m" },
      { src: "/tours/putaleng/12.webp", alt: "Sì Thâu Chải — Red Dao village at the foot of the descent" },
      { src: "/tours/putaleng/13.webp", alt: "Putaleng — herbal bath at Sì Thâu Chải village" },
      { src: "/tours/putaleng/14.webp", alt: "Putaleng — mountain views on the descent trail" },
      { src: "/tours/putaleng/15.webp",    alt: "Putaleng — H'Mông community in Lao Chải village" },
      { src: "/tours/putaleng/17.webp",    alt: "Putaleng — rhododendron forest at Rhododendron Peak" },
      { src: "/tours/putaleng/18.webp",    alt: "Putaleng — trekking through primary cloud forest" },
      { src: "/tours/putaleng/done-5.webp", alt: "Putaleng — summit push on Day 2" },
      { src: "/tours/putaleng/done-6.webp", alt: "Putaleng — descent through the rhododendron ridge" },
    ],

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "3d2n",
        label:    "3D2N from Hanoi",
        price:    186,
        priceVND: 4850000,
        tagline:  "Hanoi → Lai Châu · cave + H'Mông village Day 1 → Tà Lèng trailhead → summit 3,049m Day 2 → Đỉnh Đỗ Quyên → Sì Thâu Chải · herbal bath Day 3.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Putaleng 3D2N. Can you tell me about available dates?",
        paxTiers: [
          { min: 1, max: 2, price: 186, priceVND: 4850000, note: "This tour departs from a minimum of 3 guests. Booking as 1 or 2 — we'll confirm your date once the group reaches 3." },
          { min: 3, max: 3, price: 186, priceVND: 4850000 },
          { min: 4, max: 5, price: 184, priceVND: 4800000 },
          { min: 6, max: 7, price: 180, priceVND: 4700000 },
          { min: 8, max: 12, price: 178, priceVND: 4650000 },
        ],
      },
    ],

    tripInfo: {
      "3d2n": [
        { icon: "map-pin",         label: "Pickup",        value: "Mỹ Đình bus station, Hanoi · 07:30 sleeper bus · Day 1" },
        { icon: "users",           label: "Group size",    value: "3 – 12 people · joined or private group" },
        { icon: "car",             label: "Transport",     value: "Sleeper bus (HN → Lai Châu) · minibus · motorbike taxi to trailhead · night bus return" },
        { icon: "tools-kitchen-2", label: "Meals",         value: "Day 1: lunch + dinner\nDay 2 & 3: full board" },
        { icon: "home",            label: "Accommodation", value: "Day 1: H'Mông homestay (Lao Chải 1) · Day 2: mountain shelter (~2,522m)" },
        { icon: "mountain",        label: "Summit",        value: "Putaleng 3,049m · 3rd highest in Vietnam" },
        { icon: "trending-up",     label: "Trek",          value: "~23km traverse\n1,300m gain (Day 2)\n~1,200m net descent (Day 3)" },
        { icon: "calendar-check",  label: "Duration",      value: "3 days 2 nights · departs Hanoi Day 1" },
        { icon: "id",              label: "Required",      value: "Original passport or national ID · may be checked at forest checkpoints" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "Day 1 — Hanoi → Lai Châu → Lao Chải 1",
        accommodation: "H'Mông homestay, Lao Chải 1",
        meals: "Lunch + Dinner",
        narrative: "Day 1 ends in Lai Châu, not at a hotel. Pusamcap cave is a limestone cavern above the Nậm Na river — a short walk from the road, cool and quiet, with the specific silence of karst geology that the granite of the Hoàng Liên range above it doesn't have. Lao Chải 1 is the H'Mông village where the night is spent: stone walls, a homestay dinner cooked over wood, and a view toward the mountain that starts the next morning.",
        slots: [
          "07:30  Sleeper bus departs · Mỹ Đình bus station, Hanoi",
          "15:30  Pusamcap cave · limestone cavern above the Nậm Na river · Lai Châu",
          "17:30  Lao Chải 1 · H'Mông village · settle in, meet hosts",
          "19:30  Dinner at homestay",
          "21:00  Overnight · Lao Chải 1 homestay",
        ],
      },
      {
        day: 2,
        title: "Day 2 — Tà Lèng → Summit Putaleng 3,049m → Shelter",
        stats: { hours: "8–9 hrs trekking", distanceKm: 10, up: 1300, down: 850 },
        accommodation: "Mountain shelter, ~2,522m",
        meals: "Full board (B/L/D)",
        narrative: "The motorbike taxi ride to the trailhead at 1,700m is itself a transition — from the valley road to the forest edge, in 30 minutes of steep mountain track. The trek from there gains 1,300m over roughly 10km to the summit, through primary cloud forest and open bamboo. The summit at 3,049m is reached in the afternoon — the light across the Hoàng Liên range at this hour is different from a dawn push. Descent back to the shelter takes around two hours, for a hot sturgeon-and-beef hotpot — not the plain chicken most trekking shelters serve, even this high up.",
        slots: [
          "07:00  Breakfast at homestay",
          "07:30  Drive Lao Chải 1 → Tà Lèng village",
          "08:30  Motorbike taxi to trailhead · briefing · porter handover · trek departs",
          "12:30  Shelter at ~2,522m · lunch · rest",
          "16:00  Putaleng summit · 3,049m · photos · 360° views",
          "19:00  Return to shelter · sturgeon & beef hotpot dinner · overnight (~2,522m)",
        ],
      },
      {
        day: 3,
        title: "Day 3 — Shelter → Rhododendron Peak → Sì Thâu Chải → Hanoi",
        stats: { hours: "8–9 hrs trekking", distanceKm: 13, up: 200, down: 1400 },
        accommodation: "Night bus",
        meals: "Full board (B/L/D)",
        narrative: "The descent follows the Sì Thâu Chải route, not the way up — this is a true traverse. The trail crosses Rhododendron Peak ridge at roughly 2,400m, where more than 30 rhododendron species grow, densest between late February and mid-April. The route ends in Sì Thâu Chải village, a Red Dao community most visitors never reach, where a traditional herbal bath closes out two days in the forest before the night bus back to Hanoi.",
        slots: [
          "06:30  Breakfast at shelter",
          "07:00  Descent begins · Sì Thâu Chải route · old-growth forest",
          "11:00  Rhododendron Peak ridge · ~2,400m",
          "12:00  Lunch at shelter",
          "16:00  Arrive Sì Thâu Chải village · Red Dao community",
          "17:30  Red Dao herbal bath · traditional medicinal soak",
          "19:00  Chicken & beef hotpot dinner · Sì Thâu Chải",
          "22:00  Night bus to Hanoi · arrive Hanoi ~05:00 (Day 4) · end of tour",
        ],
      },
    ],

    pitch: {
      headline: "3,049m — and the summit isn't the point.",
      bullets: [
        "The Tà Lèng approach is a full-elevation traverse — from the valley floor through primary old-growth to the summit, then down through the rhododendron ridge at Rhododendron Peak to a Red Dao village that most visitors to the region never reach",
        "Day 1 in Lai Châu adds what most Putaleng packages skip: Pusamcap cave and a night in an H'Mông village at the foot of the mountain — context that changes what the forest means when you enter it on Day 2",
        "Rhododendron density on this massif is exceptional — 30+ species, ancient specimens above 2,200m, and a named ridge (Rhododendron Peak) on the descent that turns the trek into something genuinely different February through April",
      ],
      closingLine: "The summit is the midpoint. The forest is the point.",
    },

    storytelling: {
      headline: "The Kingdom of Rhododendrons — Vietnam's wildest trail.",
      paragraphs: [
        "Putaleng stands at 3,049m in the southern arm of the Hoàng Liên Sơn range, on the Lai Châu side of the massif — 20 kilometres northwest of Fansipan but in a fundamentally different world. Where Fansipan faces northeast toward the Sa Pa valley and the tourist infrastructure that has grown around it, Putaleng faces west toward the Lai Châu basin and the Đà River drainage — a wetter, more isolated exposure that has kept the primary forest intact far longer and far denser than anything on the Sa Pa side. The mountain sits within Tả Lèng commune, Tam Đường district — a name most travellers to the region have never encountered, which is part of what makes it worth knowing. The road from Lai Châu city reaches the village at the valley bottom, and above that, the trail begins on its own terms.",
        "The forest on Putaleng is the main reason climbers who have done both peaks describe the experience differently. Below 2,000m: cloud forest typical of the Hoàng Liên range — dense, dark, every surface covered in moss and lichen, streams cold and constant, the bamboo belt above it so thick it disorients. What Putaleng has that other peaks in the range do not, at least not to the same density, is its rhododendron population. More than 30 species have been recorded within the massif — including ancient specimens several centuries old, with trunks broader than a person's armspan, growing along the ridge between 2,200m and 2,600m. The sub-summit on the descent route — Rhododendron Peak, at approximately 2,400m — has given Putaleng the informal title \"kingdom of rhododendrons,\" earned between late February and mid-April when the blooms cover the ridgeline in red, pink, and white in a display with few parallels in Southeast Asia. The peak was not shaped for visitors; it was named by the people who lived beneath it.",
        "The route from Tả Lèng to Sì Thâu Chải is not simply a traverse — it is a passage between two entirely distinct ethnic worlds. The approach side is H'Mông territory: stone-walled fields, the distinctive roof lines of H'Mông houses, an agricultural economy oriented to the valley floor. The descent side — Sì Thâu Chải village — is a Red Dao (Người Dao Đỏ) community, recognisable by its weaving traditions and the aromatic steam that rises from the houses where herbal baths are prepared. These two communities occupy opposite slopes of the same mountain, speak different languages, and have different material cultures — separated by a summit at 3,049m that both treat as a presence in the landscape rather than a destination. The trek covers both slopes because the trail goes where the people went first.",
      ],
      pullImage: "/tours/putaleng/storytelling.webp",
    },

    elevationProfile: [
      { time: "07:30", label: "Depart Hanoi",             elevation: 20,   icon: "van",     highlight: false, day: 1 },
      { time: "15:30", label: "Pusamcap cave",             elevation: 650,  icon: "hike",    highlight: true,  day: 1 },
      { time: "17:30", label: "Lao Chải 1 · H'Mông village", elevation: 900, icon: "village", highlight: false, day: 1 },
      { time: "21:00", label: "Sleep · Lao Chải 1",        elevation: 900,  icon: "resort",  highlight: false, day: 1 },

      { time: "07:00", label: "Breakfast · homestay",      elevation: 900,  icon: "food",    highlight: false, day: 2 },
      { time: "07:30", label: "Drive · Tà Lèng village",   elevation: 800,  icon: "van",     highlight: false, day: 2 },
      { time: "08:30", label: "Motorbike taxi · trailhead",  elevation: 1700, icon: "hike",    highlight: false, day: 2 },
      { time: "09:00", label: "Trek begins",                elevation: 1700, icon: "hike",    highlight: false, day: 2 },
      { time: "12:30", label: "Shelter · lunch",            elevation: 2522, icon: "food",    highlight: false, day: 2 },
      { time: "16:00", label: "Putaleng",                   elevation: 3049, icon: "mountain",highlight: true,  day: 2 },
      { time: "19:00", label: "Dinner · sleep at shelter",  elevation: 2522, icon: "resort",  highlight: false, day: 2 },

      { time: "06:30", label: "Breakfast · shelter",        elevation: 2522, icon: "food",    highlight: false, day: 3 },
      { time: "07:00", label: "Descent · Sì Thâu Chải route", elevation: 2522, icon: "hike", highlight: false, day: 3 },
      { time: "11:00", label: "Rhododendron Peak",          elevation: 2400, icon: "mountain",highlight: true,  day: 3 },
      { time: "12:00", label: "Lunch · shelter",            elevation: 2100, icon: "food",    highlight: false, day: 3 },
      { time: "16:00", label: "Sì Thâu Chải village",       elevation: 1000, icon: "village", highlight: false, day: 3 },
      { time: "17:30", label: "Red Dao herbal bath",         elevation: 1000, icon: "resort",  highlight: true,  day: 3 },
      { time: "19:00", label: "Dinner · Sì Thâu Chải",      elevation: 1000, icon: "food",    highlight: false, day: 3 },
      { time: "22:00", label: "Night bus · Hanoi",           elevation: 1000, icon: "return",  highlight: false, day: 3 },
    ],
    elevationMax: 3200,

    // activityCards intentionally omitted — day-level narrative now lives on
    // each `itinerary` day (accommodation/meals/narrative) and is rendered
    // in place of activityCards in "The Journey" section (see useDayCards
    // in [slug].astro) to avoid duplicating the same content twice.

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host meets you at Mỹ Đình or in Lai Châu with a Morning Vietnam pack before the trek. One item was chosen for a night at altitude in a mountain shelter.",
    },

    seasonality: {
      intro: "Putaleng is a year-round mountain for experienced trekkers — but the experience is dramatically different depending on the season. The rhododendron bloom is the defining seasonal event, and the post-monsoon window offers the clearest conditions.",
      months: [
        { name: "Jan", level: "good" },
        { name: "Feb", level: "best" },
        { name: "Mar", level: "best" },
        { name: "Apr", level: "best" },
        { name: "May", level: "wet"  },
        { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  },
        { name: "Aug", level: "wet"  },
        { name: "Sep", level: "good" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "best" },
        { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Rhododendron season (Feb – Apr)", desc: "The Putaleng massif hosts over 30 rhododendron species — and the bloom on the Rhododendron Peak ridge and the upper trail is the reason experienced trekkers time their visit. Peak colour is mid-March to mid-April: the ridge between 2,200m and 2,600m turns red, pink, and white under continuous canopy of blooms on trees several centuries old. February marks the beginning — earlier than Fansipan, because the Lai Châu side of the range is warmer and wetter. This is the most visually striking window in the Vietnamese trekking calendar." },
        { title: "Post-monsoon best (Oct – Nov)", desc: "Oct–Nov is the clearest weather window: post-monsoon skies, strong light, the summit views extending across the Hoàng Liên range. The forest is at its greenest from the wet season rainfall, the streams are full, and the temperature at shelter altitude (~2,522m) is cold enough at night to make the sleeping bags earn their rating — roughly 8–12°C — without the below-freezing conditions of winter." },
        { title: "Wet season (May – Sep)", desc: "We operate this route May–August only for experienced groups who understand the conditions: persistent cloud above 2,000m, slippery trail, leeches active in the lower forest (high socks essential). The primary forest in wet season has its own character — the moss is saturated, the streams are loud, the light inside the canopy is extraordinary — but the summit views are rarely clear. September often transitions to stable weather; we monitor and confirm 48 hours ahead." },
        { title: "Winter (Jan, Dec)", desc: "Cold and dry. Below freezing at the shelter and summit in some years. The forest is still, visibility excellent on clear days, and the trail is at its quietest. Cold-weather sleeping bags and layering are required. Snow is rare but has occurred on the upper ridge — a memorable experience if conditions align." },
      ],
    },

    faqs: [
      { q: "How fit do I need to be?", a: "High fitness required for Day 2. The main climb gains 1,300m over approximately 10km from the trailhead — expect 6–7 hours of ascent on uneven mountain trail, much of it in dense forest with roots and stream crossings. The descent on Day 3 is 900m over 13km with a partial re-ascent to Rhododendron Peak. No technical climbing, but this is serious mountain trekking. Minimum age 16. Regular hikers and runners will manage. Gym-only fitness is not adequate preparation." },
      { q: "What is the shelter like?", a: "A basic wooden mountain shelter at approximately 2,522m — sleeping on mats or wooden bunks, blankets provided. There are basic toilet facilities. The shelter is not heated — temperature at this altitude drops to 8–15°C at night in warm seasons, below freezing in winter. Bring a layering system and expect cold. The shelter is shared between your group and the porter team." },
      { q: "What makes Putaleng different from Fansipan?", a: "Different mountain, different approach, completely different forest. Fansipan has more infrastructure and a well-established tourist route; Putaleng's Tà Lèng approach is primary old-growth that has seen far fewer visitors. Putaleng also involves a true traverse — you start in one valley and finish in another, crossing two ethnic communities (H'Mông and Red Dao) in the process. The rhododendron forest on the descent route is exceptional and has no equivalent on the Fansipan trail." },
      { q: "Is the rhododendron bloom guaranteed?", a: "No — bloom timing varies by year and altitude. The Rhododendron Peak ridge typically blooms between late February and mid-April, with peak colour in mid-March. Earlier and later in that window the blooms are partial. We give honest forecasts based on conditions that year. Outside bloom season the forest is still remarkable — ancient specimens, dense rhododendron coverage, extraordinary moss and lichen. The forest earns the name even when nothing is flowering." },
      { q: "Do I need a permit?", a: "A local forest permit is required and is included in the tour fee. The Putaleng route does not require the same national park permitting as Fansipan, but the forest is managed and trekking without a registered guide and permit is not permitted. Your guide handles all paperwork." },
      { q: "What gear do I need to bring?", a: "Ankle-support waterproof hiking boots are essential — the Tà Lèng trail has frequent stream crossings and the lower forest is wet. Trekking poles are strongly recommended for the 900m descent on Day 3. Bring a layering system (moisture-wicking base, fleece, waterproof outer), high socks against leeches in the lower forest, and a headlamp. Pack weight: aim for 5–7kg in your daypack — the porter carries your overnight gear. Blankets are provided at the shelter but bring a light sleeping bag liner if you run cold." },
      { q: "Is Putaleng harder than Fansipan?", a: "Yes — on our difficulty scale, Fansipan sits at 'Advanced' and Putaleng at 'Hard,' a real step up. It's not really about elevation (Fansipan is actually 94m taller); it comes down to infrastructure and remoteness. Fansipan's Trạm Tôn route is Vietnam's most established high-mountain trailhead, with rangers, a maintained trail, and the cable car nearby. The Tà Lèng trailhead has none of that — you're in primary forest from the first step, and phone signal is unreliable above 2,000m. The descent traverse via Rhododendron Peak and Sì Thâu Chải also adds distance compared to Fansipan's out-and-back, making Day 3 the longest day of either trek. Both are achievable for fit, experienced walkers — Fansipan suits a first big mountain, Putaleng rewards those who've already done at least one serious multi-day trek." },
      { q: "What's the guide-to-guest ratio?", a: "A lead guide travels with every group, and porter support scales up with group size — roughly one extra porter for every 2–4 additional guests, up to 3 dedicated porters on our largest groups (12 people)." },
      { q: "What's dinner like on the mountain?", a: "Sturgeon and beef hotpot at the shelter on Day 2 — not the plain chicken hotpot most trekking tours serve, even this high up. It's a genuine reward after the summit push, and easier eating for international guests unfamiliar with Vietnamese-style whole-bird cuts. Day 3's closing dinner in Sì Thâu Chải is chicken and beef hotpot, alongside the Red Dao herbal bath." },
      ...DEFAULT_FAQS.slice(2),
    ],

    tripGrading: {
      level: 4,
      label: "Hard",
      summary: "Consistently demanding trekking days through primary forest, on a trail with far less infrastructure than Fansipan's. Right for fit, experienced walkers — not a beginner's first mountain.",
      criteria: [
        { id: "physical",   label: "Physical demand", score: 4, summary: "6–9 hours of trekking on both Day 2 and Day 3, on uneven mountain trail with stream crossings and root-covered ground. ~23km total, 1,300m of ascent and roughly 1,200m of net descent." },
        { id: "altitude",   label: "Altitude & terrain", score: 3, summary: "Summit at 3,049m is high enough to feel, but the overnight shelter sits at ~2,522m — well below the range where altitude sickness becomes a major risk. No technical climbing; the challenge is distance and terrain, not exposure." },
        { id: "remoteness", label: "Remoteness", score: 4, summary: "Primary forest with no road access between the Tà Lèng trailhead and Sì Thâu Chải. Phone signal is unreliable above roughly 2,000m. This is genuine backcountry, not a marked park trail." },
      ],
    },

    safetyInfo: {
      medicalAccessTime: "~6 hours from the furthest point on the route to hospital-level care in Lai Châu — consistent with the benchmark used across Hoàng Liên Sơn treks on this side of the range.",
      phoneSignal: "Unreliable above ~2,000m · no signal at the shelter or summit · your guide carries the group's primary means of communication",
      guideRatio: "A lead guide travels with every group, and porter support scales up with group size — roughly one extra porter for every 2–4 additional guests, up to 3 dedicated porters on our largest groups (12 people).",
      commsNote: "Phone signal becomes unreliable above roughly 2,000m and is not available at the summit or the shelter. Your guide carries the group's primary means of communication — let family know not to expect contact for most of Day 2 and part of Day 3.",
      insuranceNote: "Travel insurance is included for every guest, with coverage up to 100,000,000₫ per person per incident — including emergency evacuation costs.",
      rescueSteps: [
        { title: "On-site response", detail: "Your guide carries a first-aid kit and is trained in wilderness first response. Minor injuries, blisters, and early altitude symptoms are treated on the trail and the group's pace is adjusted immediately." },
        { title: "Assisted evacuation", detail: "If a guest can't continue but isn't in danger, the guide and porters organise a supported descent — using trekking poles, a improvised carry, or the nearest point a motorbike can reach — to the closest village or ranger checkpoint." },
        { title: "Medical evacuation", detail: "For serious cases, the guide contacts local emergency support and coordinates transport to the nearest hospital-level facility (Lai Châu or Sa Pa). Travel insurance covering emergency evacuation is required for every booking." },
      ],
    },

    packingList: [
      { icon: "shirt",            label: "Clothing",         items: ["Quick-dry hiking clothes (avoid cotton)", "Warm mid-layer for shelter nights", "Waterproof rain jacket", "High socks — leech protection in lower forest"] },
      { icon: "shoe",             label: "Footwear",         items: ["Broken-in waterproof hiking boots with ankle support", "Camp sandals for the shelter"] },
      { icon: "first-aid-kit",    label: "Health & comfort", items: ["Personal medication", "Blister plasters", "Insect repellent", "Sunscreen and a hat", "Hand sanitiser"] },
      { icon: "moon-stars",       label: "Shelter nights",   items: ["Sleeping bag liner if you run cold (blankets provided)", "Headlamp with spare batteries"] },
      { icon: "id",               label: "Documents & extras", items: ["Original passport or national ID", "Portable power bank", "Cash for tips (not included in tour price)"] },
    ],

    // Real GPS track recorded on this exact route (Tà Lèng → Putaleng summit
    // → Sì Thâu Chải) — covers Days 2–3 of this itinerary. Same file also
    // used on putaleng-trekking (2D1N), since it's the identical trekking route.
    gpxFile: "/tours/putaleng/putaleng-ta-leng-si-thau-chai.gpx",
    // Waypoints for the GPX route map — 4 distinct markers, all read directly off
    // the real .gpx track above:
    //   start   = first trkpt (Tà Lèng trailhead)
    //   end     = last trkpt (Sì Thâu Chải)
    //   summit  = highest point on track (idx 4463, km 8.28 — matches the
    //             "Dist 8.1km, Elev 3,063m" tooltip within GPS/measurement rounding)
    //   shelter = the point where the descent-from-summit path re-converges with
    //             the ascent path (a ~370m stretch walked twice, up and down — a
    //             classic out-and-back spur to the peak).
    // Shelter elevation confirmed by Thế Anh at ~2,522m (raw GPX at this point
    // measured ~2,590m — GPS altitude error on a wooded ridge; the confirmed
    // figure is used here and matches the itinerary text above).
    routeMarkers: {
      start: {
        lat: 22.427720, lon: 103.562473, ele: 1629,
        label: 'Trailhead — Tả Lèng', desc: 'Where the trek begins, ~1,629m.'
      },
      summit: {
        lat: 22.422901, lon: 103.603916, ele: 3067,
        label: 'Putaleng Summit', desc: '3,067m — the roof of Lai Châu.'
      },
      shelter: {
        lat: 22.414010, lon: 103.603200, ele: 2522,
        label: 'Mountain Shelter', desc: 'Trail fork — lunch stop on the way up, dinner & overnight after the summit push.'
      },
      end: {
        lat: 22.361411, lon: 103.601976, ele: 1546,
        label: 'Finish — Sì Thâu Chải', desc: 'Where the trek ends, ~1,546m.'
      }
    },

    unlockChallenge: null,
  },

  // ── Putaleng — Only Trekking (2D1N) ──────────────────────────────────────
  {
    slug:        "putaleng-trekking",
    name:        "Putaleng - Trekking",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["2D1N"],
    price:       "From $126",
    priceUSD:    136,
    priceVND:    3550000,
    hidePrice:   true,
    tagline:     "Two days, one summit, and a descent through the densest rhododendron forest in the northwestern highlands — the direct Putaleng route from Sa Pa.",
    description: "The trekking-only version of the Putaleng traverse — for those already in Sa Pa who want to go straight to the mountain. Day 1 picks up from Sa Pa hotel, drives to Tà Lèng on the Lai Châu side of the Hoàng Liên range, motorbike taxi to the trailhead at 1,700m, and climbs through primary old-growth to a mountain shelter at 2,522m and the summit at 3,049m in the afternoon. Day 2 descends via the Sì Thâu Chải route — not back the way you came — crossing Rhododendron Peak ridge at 2,400m and finishing in a Red Dao village with a traditional herbal bath before returning to Sa Pa. No out-and-back: the route traverses the full mountain from one valley to another, crossing two ethnic communities in the process.",
    highlights: [
      "Tà Lèng trailhead (1,700m) — the wilder, Lai Châu side approach to the summit",
      "Summit Putaleng 3,049m — Vietnam's third highest peak — afternoon Day 1",
      "Rhododendron Peak (~2,400m) on the Day 2 descent",
      "True traverse — H'Mông valley approach, Red Dao village descent",
      "Red Dao herbal bath in Sì Thâu Chải — traditional Dao recovery practice",
      "For those already in Sa Pa — no sleeper bus required",
    ],
    included: [
      "Welcome gift — Morning Vietnam signature pack",
      "Drinking water throughout the tour",
      "Rain poncho",
      "All entrance & forest permit fees",
      "Travel insurance",
      "Personalised commemorative medal · Putaleng 3,049m",
      "Sanitation fee",
      "Licensed trek guide + porter",
      "All transportation within itinerary (private car Sa Pa → Tà Lèng · motorbike taxi to trailhead · car Sì Thâu Chải → Sa Pa)",
      "1 night mountain shelter (~2,522m)",
      "All meals: Day 1 lunch + dinner · Day 2 full board",
      "Red Dao herbal bath in Sì Thâu Chải (Day 2)",
    ],
    hub:         "Sa Pa",
    variants: [
      { slug: "putaleng-trekking", label: "Only trekking" },
      { slug: "putaleng-3d2n", label: "Extended tour" },
    ],
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    upcomingDates: ["2026-12-12", "2026-12-30"],
    upcomingDateNotes: {"2026-12-30": "Celebrating the New Year in the mountain"},
    image:       "/tours/putaleng/4.webp",

    panoramicImage: "/tours/putaleng/panorama.webp",

    gallery: [
      { src: "/tours/putaleng/1.webp",  alt: "Putaleng — cloud forest on the Tà Lèng approach trail" },
      { src: "/tours/putaleng/2.webp",  alt: "Putaleng — ancient rhododendron trees in full bloom" },
      { src: "/tours/putaleng/3.webp",  alt: "Putaleng — mossy old-growth forest below 2,000m" },
      { src: "/tours/putaleng/4.webp",  alt: "Putaleng summit 3,049m — views over the Hoàng Liên range" },
      { src: "/tours/putaleng/5.webp",  alt: "Putaleng — bamboo forest above 2,000m" },
      { src: "/tours/putaleng/6.webp",  alt: "Rhododendron Peak — the rhododendron ridge on descent" },
      { src: "/tours/putaleng/7.webp",  alt: "Putaleng — stream crossing in the primary forest" },
      { src: "/tours/putaleng/9.webp",  alt: "Putaleng — trekking through old-growth forest" },
      { src: "/tours/putaleng/10.webp", alt: "Putaleng — morning mist over the Hoàng Liên Sơn range" },
      { src: "/tours/putaleng/11.webp", alt: "Putaleng — camp shelter at 2,522m" },
      { src: "/tours/putaleng/12.webp", alt: "Sì Thâu Chải — Red Dao village at the foot of the descent" },
      { src: "/tours/putaleng/13.webp", alt: "Putaleng — herbal bath at Sì Thâu Chải village" },
      { src: "/tours/putaleng/14.webp", alt: "Putaleng — mountain views on the descent trail" },
      { src: "/tours/putaleng/15.webp", alt: "Putaleng — H'Mông community in Lao Chải village" },
      { src: "/tours/putaleng/17.webp", alt: "Putaleng — rhododendron forest at Rhododendron Peak" },
    ],

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "2d1n",
        label:    "2D1N from Sa Pa",
        price:    136,
        priceVND: 3550000,
        tagline:  "Sa Pa → Tà Lèng (motorbike taxi to trailhead) → summit 3,049m Day 1 → Rhododendron Peak → Red Dao herbal bath → Sa Pa Day 2.",
        ctaLabel: "I'm in →",
        ctaNote:  "Hanoi pickup +450,000₫/person",
        waText:   "Hi Morning Vietnam — I'd like to book Putaleng - Trekking (2D1N). Can you tell me about available dates?",
        paxTiers: [
          { min: 1, max: 2, price: 136, priceVND: 3550000, note: "This tour departs from a minimum of 3 guests. Booking as 1 or 2 — we'll confirm your date once the group reaches 3." },
          { min: 3, max: 3, price: 136, priceVND: 3550000 },
          { min: 4, max: 5, price: 134, priceVND: 3500000 },
          { min: 6, max: 7, price: 130, priceVND: 3400000 },
          { min: 8, max: 12, price: 126, priceVND: 3300000 },
        ],
      },
    ],

    tripInfo: {
      "2d1n": [
        { icon: "map-pin",         label: "Pickup",        value: "Sa Pa hotel · 06:15 · or Hanoi pickup +450,000₫/person" },
        { icon: "users",           label: "Group size",    value: "3 – 12 people · joined or private group" },
        { icon: "car",             label: "Transport",     value: "Private car Sa Pa → Tà Lèng · motorbike taxi to trailhead · car Sì Thâu Chải → Sa Pa" },
        { icon: "tools-kitchen-2", label: "Meals",         value: "Day 1: lunch + dinner · Day 2: full board" },
        { icon: "home",            label: "Accommodation", value: "Mountain shelter (~2,522m) · mat, blanket provided" },
        { icon: "mountain",        label: "Summit",        value: "Putaleng 3,049m · 3rd highest in Vietnam" },
        { icon: "trending-up",     label: "Trek",          value: "~23km traverse · 1,300m gain Day 1 · 900m gain Day 2" },
        { icon: "calendar-check",  label: "Duration",      value: "2 days 1 night · starts Sa Pa morning" },
        { icon: "id",              label: "Required",      value: "Original passport or national ID · may be checked at forest checkpoints" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "Day 1 — Sa Pa → Tà Lèng → Summit Putaleng 3,049m → Shelter",
        slots: [
          "06:15  Pickup from Sa Pa hotel",
          "08:30  Motorbike taxi to trailhead · briefing · porter handover · trek departs",
          "09:00  Trek begins · 1,700m · primary old-growth",
          "12:30  Shelter at ~2,522m · lunch · rest",
          "16:00  Putaleng summit · 3,049m · views across the Hoàng Liên range",
          "19:00  Return to shelter · dinner · overnight at shelter (~2,522m)",
        ],
      },
      {
        day: 2,
        title: "Day 2 — Shelter → Rhododendron Peak → Sì Thâu Chải → Sa Pa",
        slots: [
          "06:30  Breakfast at shelter",
          "07:00  Descent begins · Sì Thâu Chải route",
          "11:00  Rhododendron Peak ridge · ~2,400m",
          "12:00  Lunch at shelter",
          "16:00  Arrive Sì Thâu Chải village · Red Dao community",
          "17:30  Red Dao herbal bath · traditional medicinal soak",
          "18:30  Car back to Sa Pa · end of tour",
        ],
      },
    ],

    pitch: {
      headline: "Two days. One summit. The wildest forest trek in Vietnam.",
      bullets: [
        "The Tà Lèng approach from the Lai Châu side is wilder and less infrastructure-heavy than any other route up a top-10 Vietnamese peak — motorbike taxi to the trailhead, then primary old-growth all the way to 3,049m",
        "Descent via Rhododendron Peak ridge (~2,400m) adds a second high point and changes the route completely — this is a true traverse through 30+ rhododendron species, not an out-and-back",
        "Finish in Sì Thâu Chải — a Red Dao village — with a traditional herbal bath: a functional recovery practice that the Dao have used for generations after physical exertion in these mountains",
      ],
      closingLine: "If Fansipan is the most famous Vietnamese summit, Putaleng is the one serious trekkers describe differently.",
    },

    storytelling: {
      headline: "The Kingdom of Rhododendrons — Vietnam's wildest trail.",
      paragraphs: [
        "Putaleng stands at 3,049m in the southern arm of the Hoàng Liên Sơn range, on the Lai Châu side of the massif — 20 kilometres northwest of Fansipan but in a fundamentally different world. Where Fansipan faces northeast toward the Sa Pa valley and the infrastructure that has grown around it, Putaleng faces west toward the Lai Châu basin and the Đà River drainage — a wetter, more isolated exposure that has kept the primary forest intact far longer and far denser than anything on the Sa Pa side. The mountain sits within Tả Lèng commune, Tam Đường district — a name most travellers to the region have never encountered, which is part of what makes it worth knowing. The road from Lai Châu reaches the village at the valley bottom, and above that, the trail begins on its own terms.",
        "The forest on Putaleng is the main reason climbers who have done both peaks describe the experience differently. Below 2,000m: cloud forest typical of the Hoàng Liên range — dense, dark, every surface covered in moss and lichen, streams cold and constant, the bamboo belt above it so thick it disorients. What Putaleng has that other peaks in the range do not, at least not to the same density, is its rhododendron population. More than 30 species have been recorded within the massif — including ancient specimens several centuries old, with trunks broader than a person's armspan, growing along the ridge between 2,200m and 2,600m. The sub-summit on the descent route — Rhododendron Peak, at approximately 2,400m — has given Putaleng the informal title \"kingdom of rhododendrons,\" earned between late February and mid-April when the blooms cover the ridgeline in red, pink, and white. The peak was not shaped for visitors; it was named by the people who lived beneath it.",
        "The route from Tả Lèng to Sì Thâu Chải is a passage between two entirely distinct ethnic worlds. The approach side is H'Mông territory: stone-walled fields, the distinctive roof lines of H'Mông houses, an agricultural economy oriented to the valley floor. The descent side — Sì Thâu Chải village — is a Red Dao (Người Dao Đỏ) community, recognisable by its weaving traditions and the aromatic steam that rises from the houses where herbal baths are prepared. These two communities occupy opposite slopes of the same mountain, speak different languages, and have different material cultures — separated by a summit at 3,049m that both treat as a presence in the landscape rather than a destination. The trek covers both slopes because the trail goes where the people went first.",
        "Sa Pa sits at 1,500m on the eastern side of the Hoàng Liên range — and the drive from Sa Pa to Tả Lèng crosses the range via tunnel or the O Quy Hồ pass, dropping from 1,500m down to the Lai Châu basin before climbing again to the trailhead. This transition is physical and visible: the air changes, the vegetation changes, the light changes. The Lai Châu side is wetter and less visited — the same mountain range, the opposite face. The Red Dao herbal bath that closes the trek at Sì Thâu Chải is a traditional medicinal practice passed down within Dao families for generations: a blend of over a dozen mountain plants gathered from the surrounding forest, brewed into a dark aromatic soak at roughly 40°C. After two days in the primary forest, the bath makes a practical kind of sense that no description does justice to.",
      ],
      pullImage: "/tours/putaleng/storytelling.webp",
    },

    elevationProfile: [
      { time: "06:15", label: "Pickup · Sa Pa hotel",      elevation: 1500, icon: "van",     highlight: false, day: 1 },
      { time: "08:30", label: "Motorbike taxi · trailhead",  elevation: 1700, icon: "hike",    highlight: false, day: 1 },
      { time: "09:00", label: "Trek begins",                elevation: 1700, icon: "hike",    highlight: false, day: 1 },
      { time: "12:30", label: "Shelter · lunch",            elevation: 2522, icon: "food",    highlight: false, day: 1 },
      { time: "16:00", label: "Putaleng",                   elevation: 3049, icon: "mountain",highlight: true,  day: 1 },
      { time: "19:00", label: "Dinner · sleep at shelter",  elevation: 2522, icon: "resort",  highlight: false, day: 1 },

      { time: "06:30", label: "Breakfast · shelter",        elevation: 2522, icon: "food",    highlight: false, day: 2 },
      { time: "07:00", label: "Descent · Sì Thâu Chải route", elevation: 2522, icon: "hike", highlight: false, day: 2 },
      { time: "11:00", label: "Rhododendron Peak",          elevation: 2400, icon: "mountain",highlight: true,  day: 2 },
      { time: "12:00", label: "Lunch · shelter",            elevation: 2100, icon: "food",    highlight: false, day: 2 },
      { time: "16:00", label: "Sì Thâu Chải village",       elevation: 1000, icon: "village", highlight: false, day: 2 },
      { time: "17:30", label: "Red Dao herbal bath",         elevation: 1000, icon: "resort",  highlight: true,  day: 2 },
      { time: "18:30", label: "Car back to Sa Pa",           elevation: 1000, icon: "return",  highlight: false, day: 2 },
    ],
    elevationMax: 3200,

    activityCards: [
      {
        badge: "hike", badgeLabel: "Trek",
        time: "09:00 – 16:00 · Day 1",
        title: "Tà Lèng → Primary Forest → Putaleng 3,049m",
        desc: "The motorbike taxi ride to the trailhead at 1,700m is itself a transition — from the valley road to the forest edge in 30 minutes of steep mountain track. From there the trek gains 1,300m over roughly 10km to the summit. The lower section runs through primary cloud forest: mossy, dense, the canopy continuous, streams crossing the trail. The bamboo opens above 2,000m. Above the shelter at 2,522m the forest thins into alpine scrub and the views begin. The summit at 3,049m is an afternoon summit — the light across the Hoàng Liên range at this hour is different from dawn. Descent back to the shelter takes 2 hours.",
        highlight: true,
      },
      {
        badge: "resort", badgeLabel: "Shelter",
        time: "19:00 – 06:30 · Night",
        title: "Mountain Shelter — ~2,522m",
        desc: "The shelter at 2,522m is a basic wooden structure — mats, blankets, basic toilet facilities. The temperature at this altitude drops to 8–15°C at night in warm months, below freezing in winter. The forest is quiet at this elevation after dark; the sound is wind and the occasional stream. Breakfast is ready at 06:30. The descent begins at 07:00.",
        highlight: false,
      },
      {
        badge: "mountain", badgeLabel: "Rhododendron Ridge",
        time: "07:00 – 12:00 · Day 2",
        title: "Rhododendron Peak — descent ridge at 2,400m",
        desc: "The descent from the shelter follows the Sì Thâu Chải route — not the way up, which makes this a true traverse. The trail crosses Rhododendron Peak, a secondary ridge at approximately 2,400m. More than 30 rhododendron species grow on this massif; the concentration along this ridge is the densest. Between late February and mid-April the blooms are red, pink, and white — covering the ridge in continuous colour on trees several centuries old. Outside bloom season the ridge is still extraordinary: ancient gnarled trunks, dense lichen, the specific silence of old forest.",
        highlight: true,
      },
      {
        badge: "resort", badgeLabel: "Recovery",
        time: "17:30 – 18:30 · Day 2",
        title: "Red Dao Herbal Bath — Sì Thâu Chải village",
        desc: "The descent ends in Sì Thâu Chải, a Red Dao village most visitors to the region never reach. The herbal bath is prepared the traditional Dao way: a blend of over a dozen mountain plants — bark, roots, leaves — gathered from the surrounding forest and boiled into a dark aromatic soak at roughly 40°C. This is a functional recovery practice used by the Red Dao for generations after physical exertion. After a full day of climbing and a second day of descent — 1,300m up, 900m down — 45 minutes in that water is not optional.",
        highlight: false,
      },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host meets you at your Sa Pa hotel with a Morning Vietnam pack before the drive to Tà Lèng. One item was chosen for a night at altitude.",
    },

    seasonality: {
      intro: "Putaleng is a year-round mountain for experienced trekkers — but the rhododendron bloom (Feb–Apr) and the post-monsoon window (Oct–Nov) are the seasons that define the experience.",
      months: [
        { name: "Jan", level: "good" },
        { name: "Feb", level: "best" },
        { name: "Mar", level: "best" },
        { name: "Apr", level: "best" },
        { name: "May", level: "wet"  },
        { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  },
        { name: "Aug", level: "wet"  },
        { name: "Sep", level: "good" },
        { name: "Oct", level: "best" },
        { name: "Nov", level: "best" },
        { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Rhododendron season (Feb – Apr)", desc: "The Putaleng massif hosts over 30 rhododendron species — and the bloom on the Rhododendron Peak ridge and the upper trail is the reason experienced trekkers time their visit. Peak colour is mid-March to mid-April: the ridge between 2,200m and 2,600m turns red, pink, and white under a continuous canopy of blooms on trees several centuries old. February marks the start — earlier than Fansipan, because the Lai Châu side of the range is warmer and wetter." },
        { title: "Post-monsoon best (Oct – Nov)", desc: "Oct–Nov: clearest skies, post-monsoon air, the summit views extending across the Hoàng Liên range. The forest is at its greenest, the streams full. Temperature at the shelter (~2,522m) drops to 8–12°C at night — cold enough to matter, not cold enough to be a problem with proper layering." },
        { title: "Wet season (May – Sep)", desc: "We operate this route in wet season only for experienced groups: persistent cloud above 2,000m, slippery trail, leeches active in the lower forest (high socks essential). The primary forest in wet season is extraordinary in a different way — saturated moss, loud streams, green light. September often transitions; we confirm conditions 48 hours ahead." },
      ],
    },

    faqs: [
      { q: "How fit do I need to be?", a: "High fitness required. Day 1 gains 1,300m over approximately 10km from the trailhead — expect 6–7 hours of ascent on uneven mountain trail. Day 2 descends 900m over 13km with a partial re-ascent to Rhododendron Peak. No technical climbing, but this is serious mountain trekking. Minimum age 16." },
      { q: "What is the shelter like?", a: "A basic wooden mountain shelter at approximately 2,522m — mats or wooden bunks, blankets provided. Basic toilet facilities. Not heated — expect 8–15°C at night in warm months, colder in winter. Pack a layering system regardless of season." },
      { q: "Can I pick up from Hanoi?", a: "Yes — Hanoi pickup available at an additional cost of 450,000₫ per person. This means a sleeper bus or private transfer to Sa Pa the night before. We arrange logistics when you enquire." },
      { q: "What makes this different from the Putaleng 3D2N?", a: "The 3D2N version adds Day 1 in Lai Châu: Pusamcap cave and a night in Lao Chải 1 H'Mông village at the foot of the mountain. The mountain trekking is identical. If you're already in Sa Pa and want to go straight to the mountain, the 2D1N is the right choice. If you want the full Lai Châu context and a slower approach, take the 3D2N." },
      { q: "Is the rhododendron bloom guaranteed?", a: "No — bloom timing varies by year and altitude. The Rhododendron Peak ridge typically blooms between late February and mid-April, with peak colour in mid-March. We give honest forecasts based on current conditions. Outside bloom season the forest is still exceptional — ancient specimens, dense coverage, extraordinary moss and lichen." },
      { q: "What gear do I need?", a: "Ankle-support waterproof hiking boots are essential. Trekking poles are strongly recommended for the 900m descent on Day 2. Bring a layering system (moisture-wicking base, fleece, waterproof outer), high socks against leeches in the lower forest, and a headlamp. Pack weight: 5–7kg daypack. Blankets are provided at the shelter; bring a light sleeping bag liner if you run cold." },
      ...DEFAULT_FAQS.slice(2),
    ],

    tripGrading: {
      level: 4,
      label: "Hard",
      summary: "Two big trekking days through primary old-growth forest on a trail with no tourist infrastructure. Right for fit, experienced walkers — not a beginner's first mountain.",
      criteria: [
        { id: "physical",   label: "Physical demand", score: 4, summary: "Day 1 gains 1,300m over ~10km from trailhead to summit, then descends to the shelter — expect 8–9 hours total. Day 2 descends 900m over 13km with a partial re-ascent to Rhododendron Peak. ~23km total traverse." },
        { id: "altitude",   label: "Altitude & terrain", score: 3, summary: "Summit at 3,049m is high enough to feel, but the overnight shelter sits at ~2,522m — well below the range where altitude sickness becomes a serious risk. No technical climbing; the challenge is distance and terrain." },
        { id: "remoteness", label: "Remoteness", score: 4, summary: "Primary forest with no road access between the Tà Lèng trailhead and Sì Thâu Chải. Phone signal unreliable above roughly 2,000m. Genuine backcountry — not a marked park trail." },
      ],
    },

    // Same real GPS track as putaleng-3d2n — this tour is exactly that trekking route.
    gpxFile: "/tours/putaleng/putaleng-ta-leng-si-thau-chai.gpx",
    routeMarkers: {
      start: {
        lat: 22.427720, lon: 103.562473, ele: 1629,
        label: 'Trailhead — Tả Lèng', desc: 'Where the trek begins, ~1,629m.'
      },
      summit: {
        lat: 22.422901, lon: 103.603916, ele: 3067,
        label: 'Putaleng Summit', desc: '3,067m — the roof of Lai Châu.'
      },
      shelter: {
        lat: 22.414010, lon: 103.603200, ele: 2522,
        label: 'Mountain Shelter', desc: 'Trail fork — lunch stop on the way up, dinner & overnight after the summit push.'
      },
      end: {
        lat: 22.361411, lon: 103.601976, ele: 1546,
        label: 'Finish — Sì Thâu Chải', desc: 'Where the trek ends, ~1,546m.'
      }
    },

    unlockChallenge: null,
  },

  // ── Hoàng Liên Old-Growth Forest Trek (1 day) ─────────────────────────────
  // Route is intentionally NOT published: no gpxFile / routeMarkers / elevationProfile,
  // and `privateRoute: true` hides the map + chart sections. Keep place names of the
  // trailhead out of every public string (content, slug, image names, alt text, SEO).
  {
    slug:        "hoang-lien-old-growth-forest-trek",
    name:        "Hoàng Liên Old-Growth Forest Trek",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["1 day"],
    price:       "From $53",
    priceUSD:    68,
    priceVND:    1780000,
    hidePrice:   true,
    tagline:     "One day inside the old-growth forest of Hoàng Liên National Park — ancient trees, a stream and a waterfall, back in Sa Pa by evening.",
    description: "A full day on foot in the old-growth forest of Hoàng Liên National Park, half an hour from Sa Pa town. After registering at the park entrance you climb through forest ridges and rocky slopes to a sturdy rest hut at around 2,200m, where lunch is served in the forest. The afternoon goes deeper into the core of the forest, among rare trees such as trâm ổi and ancient wild tea, before a descent past a stream and a large waterfall hidden in the old growth. About 11km and 800m of climbing in total, with a guide and porter throughout and a car waiting at the end of the trail.",
    highlights: [
      "Old-growth forest inside Hoàng Liên National Park — one day, no overnight",
      "Lunch in the forest at a sturdy rest hut, around 2,200m",
      "Rare trees in the core forest: trâm ổi, ancient wild tea trees",
      "Stream and waterfall hidden deep in the old growth, on the way down",
      "Guide and porter included · small groups, max 15 people",
    ],
    included: [
      "Welcome gift — Morning Vietnam signature pack",
      "Drinking water throughout the tour",
      "National park entrance ticket",
      "Travel insurance",
      "Licensed trek guide + porter",
      "Transport: Sa Pa town → park entrance → Sa Pa town (motorbike for 1–2 guests, car for 3+)",
      "Lunch in the forest",
    ],
    hub:         "Sa Pa",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    // Photos live in /tours/hoang-lien-forest/ (neutral folder name on purpose).
    image:       "/tours/hoang-lien-forest/1.webp",

    panoramicImage: "/tours/hoang-lien-forest/panorama.webp",

    gallery: [
      { src: "/tours/hoang-lien-forest/1.webp",  alt: "Old-growth forest — a giant tree towering over the trekking group" },
      { src: "/tours/hoang-lien-forest/2.webp",  alt: "A forest stream crossing on the trail" },
      { src: "/tours/hoang-lien-forest/3.webp",  alt: "Trekking group on the rocky forest trail" },
      { src: "/tours/hoang-lien-forest/4.webp",  alt: "Looking up through the old-growth canopy" },
      { src: "/tours/hoang-lien-forest/5.webp",  alt: "Bright green moss carpeting the forest floor" },
      { src: "/tours/hoang-lien-forest/6.webp",  alt: "Lunch served in the forest — local dishes and sticky rice" },
      { src: "/tours/hoang-lien-forest/7.webp",  alt: "Morning Vietnam group at the national park ranger station" },
      { src: "/tours/hoang-lien-forest/8.webp",  alt: "Trekkers pausing above a green valley" },
      { src: "/tours/hoang-lien-forest/9.webp",  alt: "Open green valley under big clouds" },
      { src: "/tours/hoang-lien-forest/10.webp", alt: "Old forest canopy against the sky" },
      { src: "/tours/hoang-lien-forest/11.webp", alt: "Rest stop on a grassy slope below the forest" },
      { src: "/tours/hoang-lien-forest/12.webp", alt: "Distant ridge above the clouds" },
      { src: "/tours/hoang-lien-forest/13.webp", alt: "Mountain view over forested ridges" },
    ],

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "1day",
        label:    "1 day from Sa Pa",
        price:    68,
        priceVND: 1780000,
        tagline:  "Sa Pa town → park entrance → old-growth forest, rest-hut lunch, waterfall → back to Sa Pa by 16:30.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book the Hoàng Liên Old-Growth Forest Trek (1 day). Can you tell me about available dates?",
        // USD = VND ÷ ~26,100 (same rate as the other tours), rounded to the nearest dollar.
        paxTiers: [
          { min: 1,  max: 1,  price: 75, priceVND: 1950000, note: "Groups of 1–2 travel by motorbike." },
          { min: 2,  max: 2,  price: 69, priceVND: 1800000, note: "Groups of 1–2 travel by motorbike." },
          { min: 3,  max: 3,  price: 68, priceVND: 1780000, note: "Groups of 3 or more travel by car." },
          { min: 4,  max: 5,  price: 66, priceVND: 1720000, note: "Groups of 3 or more travel by car." },
          { min: 6,  max: 7,  price: 61, priceVND: 1600000, note: "Groups of 3 or more travel by car." },
          { min: 8,  max: 9,  price: 59, priceVND: 1530000,  note: "Groups of 3 or more travel by car." },
          { min: 10, max: 15, price: 53, priceVND: 1390000,  note: "Groups of 3 or more travel by car." },
        ],
      },
    ],

    tripInfo: {
      "1day": [
        { icon: "map-pin",         label: "Pickup",    value: "Sa Pa town centre or your hotel · 08:30" },
        { icon: "users",           label: "Group size", value: "1 – 15 people · small groups" },
        { icon: "car",             label: "Transport", value: "Motorbike (1–2 guests) or car (3+ guests) · Sa Pa ↔ park entrance" },
        { icon: "tools-kitchen-2", label: "Meals",     value: "Lunch in the forest · drinking water" },
        { icon: "trending-up",     label: "Trek",      value: "~11km · ~800m total gain" },
        { icon: "calendar-check",  label: "Duration",  value: "1 day · 08:30 pickup · back in Sa Pa ~16:30" },
        { icon: "id",              label: "Required",  value: "Original passport or national ID · may be checked at the park entrance" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "Into the old-growth forest — rest-hut lunch, rare trees, waterfall",
        // stats.hours is derived from the schedule (09:15–11:45 + 13:00–~16:15 of walking);
        // `down` deliberately omitted — not supplied.
        stats: { hours: "5–6 hrs trekking", distanceKm: 11, up: 800 },
        meals: "Lunch in the forest",
        narrative: "We collect you in Sa Pa and reach Hoàng Liên National Park by 09:00 to register your group for the forest. The first stretch, about 4km and 430m of climbing, winds through forest ridges and rocky slopes to a sturdy rest hut at around 2,200m, where lunch is served. After the break the trail turns deeper into the core of the forest — roughly 3.5 to 4km, with a further 200m of climbing — passing rare trees such as trâm ổi and ancient wild tea. From mid-afternoon the way leads down, past a stream and a large waterfall tucked into the old growth, before your car meets you for the ride back to Sa Pa town centre.",
        slots: [
          "08:30  Pickup · Sa Pa town centre or hotel",
          "09:00  Arrive Hoàng Liên National Park · register for the forest",
          "09:15  Trek begins · forest ridges and rocky slopes · ~4.2km, ~430m gain to the rest hut (~2,200m)",
          "11:45  Lunch at the rest hut",
          "13:00  Deeper into the core forest · rare trees: trâm ổi, ancient wild tea · ~3.5–4km, ~200m gain",
          "15:00  Descent · stream and waterfall in the old-growth forest",
          "16:30  Car pickup · back to Sa Pa town centre",
        ],
      },
    ],

    pitch: {
      headline: "A day inside the forest, not just beside it.",
      bullets: [
        "The trail leads into the old-growth core of Hoàng Liên National Park — rare trees, deep shade, and the specific quiet of forest that has stood for a very long time",
        "Lunch is served at a sturdy rest hut around 2,200m, so you eat in the forest instead of hiking back out for it",
        "The way down passes a stream and a large waterfall hidden in the old growth — the part of the day most people don't expect",
      ],
      closingLine: "Eleven kilometres, one day, and a forest that makes Sa Pa feel far away.",
    },

    storytelling: {
      headline: "Old-growth forest, half an hour from Sa Pa.",
      paragraphs: [
        "Above Sa Pa the Hoàng Liên range is blanketed by forest that most visitors only see from a distance. Hoàng Liên National Park protects it, and the walk begins where the park registers its visitors — a quiet checkpoint, then the trail.",
        "The climb is steady rather than brutal: forest ridges, rocky steps, a rest hut waiting around 2,200m. Beyond it the forest changes character. The trees are older, the light lower, and your guide points out rare species along the way — trâm ổi, ancient wild tea.",
        "The descent is the reward. A stream appears first, then a large waterfall tucked into the old growth. By 16:30 the car is waiting and the day is over — a full forest day with no night away from Sa Pa.",
      ],
      pullImage: "/tours/hoang-lien-forest/storytelling.webp",
    },

    // No elevationProfile / activityCards on purpose — the itinerary day card above
    // carries the story, and `privateRoute` keeps the elevation chart hidden.
    privateRoute: true,

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host meets you in Sa Pa with a Morning Vietnam pack before the drive to the park.",
    },

    seasonality: {
      intro: "This forest can be trekked in every season — there is no off month for the trail.",
      months: [
        { name: "Jan", level: "good" }, { name: "Feb", level: "good" }, { name: "Mar", level: "good" },
        { name: "Apr", level: "good" }, { name: "May", level: "good" }, { name: "Jun", level: "good" },
        { name: "Jul", level: "good" }, { name: "Aug", level: "good" }, { name: "Sep", level: "good" },
        { name: "Oct", level: "good" }, { name: "Nov", level: "good" }, { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Open all year", desc: "We run this trek in every month of the year. Check the forecast with your host before you go and pack for the weather on the day." },
      ],
    },

    faqs: [
      { q: "How fit do I need to be?", a: "Moderate to good fitness. The day covers about 11km and roughly 800m of total climbing over 5–6 hours of walking, with a lunch break in the middle. No technical climbing, but there are rocky slopes and steady uphill sections. Regular walkers will manage comfortably." },
      { q: "Do I travel by motorbike or car?", a: "It depends on group size. Groups of 1–2 travel by motorbike; groups of 3 or more travel by car. The trek itself is identical either way." },
      { q: "What's included in the price?", a: "Transport from Sa Pa town and back, lunch in the forest, drinking water, national park entrance ticket, travel insurance, a licensed trek guide and porter, and the Morning Vietnam welcome kit." },
      { q: "What's the maximum group size?", a: "Up to 15 people. Prices drop as the group grows — see the group-size selector above." },
      { q: "What should I bring?", a: "Broken-in waterproof hiking boots with ankle support, quick-dry clothes, a rain jacket, a hat and sunscreen, insect repellent, and a small daypack. Drinking water is provided; bring a refillable bottle if you like." },
      ...DEFAULT_FAQS.slice(4),
    ],

    // Level/label: this is a day trek, not one of the 15 ranked peaks, so the Morning
    // Vietnam difficulty chart (see top of file) doesn't place it directly. Graded
    // level 2 — DRAFT, for Thế Anh to confirm.
    tripGrading: {
      level: 2,
      label: "Advanced",
      summary: "A full day on forest trail with a steady climb and rocky sections, but no overnight and no technical climbing. Right for reasonably fit walkers who want real forest rather than a short stroll.",
      criteria: [
        { id: "physical",   label: "Physical demand", score: 3, summary: "About 11km and 800m of total climbing across 5–6 hours of walking, on forest ridges and rocky slopes, with a lunch break at the rest hut." },
        { id: "altitude",   label: "Altitude & terrain", score: 2, summary: "The rest hut sits at around 2,200m — well below the range where altitude is a concern. No overnight at height, no technical climbing." },
        { id: "remoteness", label: "Remoteness", score: 2, summary: "A day inside the national park with a registered entry, a guide and porter throughout, and a vehicle waiting at the end of the trail." },
      ],
    },

    // Modelled on the Fansipan tours' safetyInfo, as instructed by Thế Anh (2026-10-12).
    safetyInfo: {
      medicalAccessTime: "~2–3 hours from the deepest point on the route to hospital-level care in Sa Pa.",
      guideRatio: "A lead guide travels with every group, and porter support scales up with group size — roughly one extra porter for every 2–4 additional guests.",
      commsNote: "Phone signal is unreliable inside the forest. Your guide carries the group's primary means of communication — let family know not to expect contact for most of the day.",
      insuranceNote: "Travel insurance is included for every guest, with coverage up to 100,000,000₫ per person per incident — including emergency evacuation costs.",
      rescueSteps: [
        { title: "On-site response", detail: "Your guide carries a first-aid kit and is trained in wilderness first response. Minor injuries and blisters are treated on the trail and the group's pace is adjusted immediately." },
        { title: "Assisted evacuation", detail: "If a guest can't continue but isn't in danger, the guide and porter organise a supported descent to the closest point a vehicle can reach." },
        { title: "Medical evacuation", detail: "For serious cases, the guide contacts local emergency support and coordinates transport to the nearest hospital-level facility in Sa Pa." },
      ],
    },

    packingList: [
      { icon: "shirt",         label: "Clothing",         items: ["Quick-dry hiking clothes (avoid cotton)", "Light waterproof rain jacket", "Hat and sunscreen"] },
      { icon: "shoe",          label: "Footwear",         items: ["Broken-in waterproof hiking boots with ankle support", "Spare socks"] },
      { icon: "first-aid-kit", label: "Health & comfort", items: ["Personal medication", "Blister plasters", "Insect repellent", "Refillable water bottle (water provided)"] },
      { icon: "id",            label: "Documents & extras", items: ["Original passport or national ID", "Small daypack", "Cash for tips (not included in tour price)"] },
    ],

    unlockChallenge: null,
  },

  // ── Ky Quan San 4D3N — from Hanoi (Bạch Mộc Lương Tử) ─────────────────────
  // Prices set (VND from Thế Anh; USD = VND / 26,100 rounded, same rate as Putaleng).
  {
    slug:        "ky-quan-san-4d3n",
    name:        "Ky Quan San 4D3N",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["4D3N"],
    price:       "From $201",
    priceUSD:    222,
    priceVND:    5800000,
    hidePrice:   true,
    seoTitle:       "Ky Quan San Tour from Hanoi: 4-Day Bach Moc Luong Tu Trek",
    seoDescription: "4 days from Hanoi to Ky Quan San (Bach Moc Luong Tu, 3,046m): sleeper bus, Sa Pa valley walk, two nights at Núi Muối hut. Guide, porter and meals included.",
    tagline:     "Four days from Hanoi to Vietnam's fourth-highest peak (Bạch Mộc Lương Tử, 3,046m) — Giáy villages near Sa Pa, two nights at the Núi Muối hut, and a Dao herbal bath to finish.",
    description: "Ky Quan San — known to trekkers as Bạch Mộc Lương Tử — is 3,046m on the Lào Cai–Lai Châu border and the fourth-highest peak in Vietnam. This four-day version starts easy: a premium sleeper bus from Hanoi to Sa Pa, and an afternoon walk through the villages of Y Linh Hồ, Lao Chải and Tả Van to meet Giáy culture. Day 2 is the climb from the Ky Quan San trailhead (1,136m), through cardamom and bamboo forest, to the Núi Muối hut at around 2,100m for sunset and a hot dinner. Day 3 is the summit: moss forest, bamboo forest and the exposed dinosaur-spine ridges up to the 3,046m marker, then back to the hut for a second night. Day 4 descends the same trail, finishing in Sa Pa with a traditional Dao herbal bath before the night bus home.",
    highlights: [
      "Ky Quan San 3,046m — Vietnam's fourth-highest peak, also known as Bạch Mộc Lương Tử",
      "Two nights at the Núi Muối hut (~2,100m) — sunset and sunrise above the cloud layer when the weather allows",
      "Hot dinner at the hut — hotpot and Western-style dishes",
      "Day 1 in Sa Pa's valleys — Y Linh Hồ, Lao Chải and Tả Van, with Giáy culture",
      "Dinosaur-spine ridges, moss forest and bamboo forest on summit day",
      "Dao herbal bath in Sa Pa to finish — recovery after the descent",
      "Personalised commemorative medal · Ky Quan San 3,046m",
    ],
    included: [
      "Welcome gift — Morning Vietnam signature pack",
      "Drinking water throughout the tour",
      "Rain poncho",
      "Travel insurance",
      "Personalised commemorative medal · Ky Quan San 3,046m",
      "Licensed trek guide + porter",
      "All transportation within itinerary (premium sleeper bus Hanoi ↔ Sa Pa · private car)",
      "1 night Sa Pa hotel (Day 1)",
      "2 nights Núi Muối mountain hut (~2,100m) — hut stay is free",
      "All meals in the itinerary",
      "Dao herbal bath in Sa Pa (Day 4)",
    ],
    hub:         "Hanoi",
    variants: [
      { slug: "ky-quan-san-trekking", label: "Only trekking" },
      { slug: "ky-quan-san-4d3n", label: "Extended tour" },
    ],
    upcomingDates: ["2026-11-20", "2026-11-26", "2026-12-03", "2026-12-10", "2026-12-17", "2026-12-29"],
    upcomingDateNotes: {"2026-12-29": "Celebrating the New Year in the mountain"},
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    image:       "/tours/ky-quan-san/9.webp",

    panoramicImage: "/tours/ky-quan-san/panorama.webp",

    gallery: [
      { src: "/tours/ky-quan-san/7.webp", alt: "Trekkers on a rocky ridge above a sea of clouds" },
      { src: "/tours/ky-quan-san/3.webp", alt: "Núi Muối hut in a golden valley under a blue sky" },
      { src: "/tours/ky-quan-san/9.webp", alt: "Trekking group at the Núi Muối hut and its reflection pond" },
      { src: "/tours/ky-quan-san/15.webp", alt: "Holding the setting sun above a sea of clouds" },
      { src: "/tours/ky-quan-san/4.webp", alt: "Trekkers resting among moss-covered trees above the clouds" },
      { src: "/tours/ky-quan-san/5.webp", alt: "Mossy, twisted trees against a deep blue sky" },
      { src: "/tours/ky-quan-san/16.webp", alt: "Scrambling along an exposed rock face near the summit" },
      { src: "/tours/ky-quan-san/17.webp", alt: "Trekker watching the sun above a cloud-filled valley" },
      { src: "/tours/ky-quan-san/12.webp", alt: "Trekker silhouetted on a rock at sunrise" },
      { src: "/tours/ky-quan-san/10.webp", alt: "Núi Muối hut and pond below the rocky ridge" },
      { src: "/tours/ky-quan-san/8.webp", alt: "Rime ice coating dwarf bamboo on a Ky Quan San ridge under a clear winter sky" },
      { src: "/tours/ky-quan-san/11.webp", alt: "Trekker sitting at a lookout as the sun rises over the clouds" },
      { src: "/tours/ky-quan-san/14.webp", alt: "Resting on the ridge at golden hour above the clouds" },
      { src: "/tours/ky-quan-san/13.webp", alt: "Sunrise glow over layered mountain ridges" },
      { src: "/tours/ky-quan-san/6.webp", alt: "Looking up through the moss forest canopy" },
      { src: "/tours/ky-quan-san/2.webp", alt: "Night sky and a headlamp beam beside the summit swing" },
      { src: "/tours/ky-quan-san/1.webp", alt: "Milky Way over the Ky Quan San summit marker" },
    ],

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "4d3n",
        label:    "4D3N from Hanoi",
        price:    222,
        priceVND: 5800000,
        tagline:  "Hanoi → Sa Pa · valley walk Day 1 → Núi Muối hut Day 2 → Ky Quan San summit 3,046m Day 3 → descent + Dao herbal bath → night bus Day 4.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Ky Quan San 4D3N. Can you tell me about prices and available dates?",
        paxTiers: [
          { min: 1, max: 3, price: 222, priceVND: 5800000, note: "This tour departs from a minimum of 4 guests. Booking as 1–3 — we'll confirm your date once the group reaches 4." },
          { min: 4, max: 5, price: 222, priceVND: 5800000 },
          { min: 6, max: 7, price: 214, priceVND: 5590000 },
          { min: 8, max: 9, price: 205, priceVND: 5350000 },
          { min: 10, max: 11, price: 203, priceVND: 5300000 },
          { min: 12, max: 12, price: 201, priceVND: 5250000 },
        ],
      },
    ],

    tripInfo: {
      "4d3n": [
        { icon: "map-pin",         label: "Pickup",        value: "Old Quarter, Hanoi · 06:30 premium sleeper bus · Day 1" },
        { icon: "users",           label: "Group size",    value: "Small group · departs from 4 guests" },
        { icon: "car",             label: "Transport",     value: "Premium sleeper bus (HN ↔ Sa Pa) · private car (4–16 seats)" },
        { icon: "tools-kitchen-2", label: "Meals",         value: "Day 1: lunch + dinner\nDay 2–4: full board" },
        { icon: "home",            label: "Accommodation", value: "Day 1: Sa Pa hotel · Day 2–3: Núi Muối mountain hut (~2,100m)" },
        { icon: "mountain",        label: "Summit",        value: "Ky Quan San 3,046m · 4th highest in Vietnam" },
        { icon: "trending-up",     label: "Trek",          value: "~28km over 3 trekking days\n1,136m → 3,046m" },
        { icon: "calendar-check",  label: "Duration",      value: "4 days 3 nights · departs Hanoi Day 1" },
        { icon: "id",              label: "Required",      value: "Original passport or national ID" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "Day 1 — Hanoi → Sa Pa → Y Linh Hồ · Lao Chải · Tả Van",
        accommodation: "Sa Pa hotel",
        meals: "Lunch + Dinner",
        narrative: "An easy first day to get your legs under you. The premium sleeper bus brings you to Sa Pa by early afternoon, with time to check in and eat lunch. In the afternoon, a gentle hike links the villages of Y Linh Hồ, Lao Chải and Tả Van — with a language guide and a taste of Giáy culture along the way. Back in Sa Pa for dinner, then the evening is yours: Sa Pa's old stone church and the central square are a short walk away.",
        slots: [
          "06:30  Premium sleeper bus departs · Old Quarter, Hanoi",
          "13:30  Hotel check-in · lunch · Sa Pa",
          "14:30  Light hike through Y Linh Hồ · Lao Chải · Tả Van · Giáy culture",
          "19:00  Back in Sa Pa · dinner · free evening in town (Stone Church, Sa Pa Square)",
          "22:00  Overnight · Sa Pa town centre hotel",
        ],
      },
      {
        day: 2,
        title: "Day 2 — Sa Pa → Ky Quan San village → Núi Muối hut (~2,100m)",
        stats: { hours: "6–7 hrs trekking", distanceKm: 9, up: 1100 },
        accommodation: "Núi Muối mountain hut, ~2,100m",
        meals: "Full board (B/L/D)",
        narrative: "After breakfast in Sa Pa, a private car takes you towards the Ky Quan San trailhead at about 1,136m. From there it is a steady climb: forest of cardamom and bamboo, streams, and a lunch stop beside the water. You reach the Núi Muối hut around 16:00 — in time for sunset around the Núi Muối ridge, then a hot dinner of hotpot and Western-style dishes and the first night on the mountain.",
        slots: [
          "06:30  Breakfast at hotel",
          "07:00  Transfer to Ky Quan San village · trailhead 1 (4–16 seat car)",
          "09:00  Trek begins · cardamom forest and bamboo forest",
          "12:00  Lunch in the forest, beside a stream",
          "16:00  Arrive at the Núi Muối hut (~2,100m)",
          "16:30  Sunset around the Núi Muối peak",
          "18:30  Dinner at the hut · hotpot and Western-style dishes",
          "21:00  Overnight at the hut",
        ],
      },
      {
        day: 3,
        title: "Day 3 — Núi Muối → Ky Quan San summit 3,046m → Núi Muối",
        stats: { hours: "8–9 hrs trekking", distanceKm: 10, up: 1250, down: 1250 },
        accommodation: "Núi Muối mountain hut, ~2,100m",
        meals: "Full board (B/L/D)",
        narrative: "An early start: sunrise check-in at Núi Muối at 05:30, then a quick breakfast of instant noodles and bread before setting off at 07:00. The trail runs through moss forest, bamboo forest and the exposed \"dinosaur-spine\" ridges before reaching the 3,046m summit marker at around 12:30. The way back to the hut is the same trail; you reach Núi Muối for dinner and a second night on the mountain.",
        slots: [
          "05:30  Sunrise check-in · Núi Muối",
          "06:00  Breakfast at the hut · instant noodles, bread",
          "07:00  Trek begins · moss forest, \"dinosaur-spine\" ridges, bamboo forest",
          "12:30  Summit · Ky Quan San 3,046m",
          "16:00  Descent · back to Núi Muối",
          "21:00  Dinner and overnight at the hut",
        ],
      },
      {
        day: 4,
        title: "Day 4 — Núi Muối → Sa Pa → Hanoi",
        stats: { hours: "6–7 hrs trekking", distanceKm: 9, up: 60, down: 1100 },
        accommodation: "Night bus",
        meals: "Full board (B/L/D)",
        narrative: "Breakfast at the hut, then the long walk down the same trail, with lunch on the way. By 14:00 you reach the foot of the mountain and drive back to Sa Pa, where a traditional Dao herbal bath is waiting around 16:30 — a soak the Dao use to ease tired muscles and speed up recovery. Dinner is a farewell meal at a local restaurant in the centre, a stroll through the night market, and the premium sleeper bus back to Hanoi at 23:00.",
        slots: [
          "06:30  Breakfast at the hut",
          "07:00  Descent begins",
          "12:00  Lunch on the way down",
          "14:00  Reach the foot of the mountain · transfer to Sa Pa",
          "16:30  Arrive Sa Pa · Dao herbal bath",
          "18:00  Farewell dinner · local restaurant in the town centre",
          "20:00  Night market stroll · rest",
          "23:00  Premium sleeper bus to Hanoi · end of tour",
        ],
      },
    ],

    elevationProfile: [
      // Day 1 valley figure (~1,000m) is approximate — not from the GPS recordings.
      { time: "06:30", label: "Depart Hanoi",             elevation: 20,   icon: "van",      highlight: false, day: 1 },
      { time: "13:30", label: "Sa Pa · lunch",            elevation: 1500, icon: "food",     highlight: false, day: 1 },
      { time: "14:30", label: "Lao Chải · Tả Van",        elevation: 1000, icon: "village",  highlight: false, day: 1 },
      { time: "22:00", label: "Sleep · Sa Pa",            elevation: 1500, icon: "resort",   highlight: false, day: 1 },

      { time: "07:00", label: "Transfer · trailhead",     elevation: 1136, icon: "van",      highlight: false, day: 2 },
      { time: "09:00", label: "Trek begins",              elevation: 1136, icon: "hike",     highlight: false, day: 2 },
      { time: "16:00", label: "Núi Muối hut",             elevation: 2100, icon: "resort",   highlight: true,  day: 2 },
      { time: "18:30", label: "Dinner · hut",             elevation: 2100, icon: "food",     highlight: false, day: 2 },

      { time: "05:30", label: "Sunrise · Núi Muối",       elevation: 2100, icon: "mountain", highlight: true,  day: 3 },
      { time: "07:00", label: "Trek to summit",           elevation: 2100, icon: "hike",     highlight: false, day: 3 },
      { time: "12:30", label: "Ky Quan San",              elevation: 3046, icon: "mountain", highlight: true,  day: 3 },
      { time: "16:00", label: "Back at Núi Muối",         elevation: 2100, icon: "resort",   highlight: false, day: 3 },

      { time: "07:00", label: "Descent begins",           elevation: 2100, icon: "hike",     highlight: false, day: 4 },
      { time: "14:00", label: "Foot of the mountain",     elevation: 1136, icon: "village",  highlight: false, day: 4 },
      { time: "16:30", label: "Dao herbal bath",          elevation: 1500, icon: "resort",   highlight: true,  day: 4 },
      { time: "23:00", label: "Night bus · Hanoi",        elevation: 1500, icon: "return",   highlight: false, day: 4 },
    ],
    elevationMax: 3200,

    ...KQS_COMMON,

    faqs: [
      ...KQS_FAQS,
      { q: "Is the sleeper bus included?", a: "Yes — on the 4D3N, the premium sleeper bus between Hanoi and Sa Pa (outbound on Day 1, return on Day 4) is included. If you are already in Sa Pa, take the Only Trekking version instead." },
      { q: "How many people are needed for the tour to run?", a: "Private groups of 4 to 12 can book their own date. If you are 1–3 people, you join one of our fixed departures (see the dates above), and we confirm the date once that departure reaches 4 guests." },
      ...DEFAULT_FAQS.slice(4),
    ],
  },

  // ── Ky Quan San — Only Trekking (3D2N from Sa Pa) ─────────────────────────
  // Prices set — see note on the 4D3N tour above. Price excludes the Hanoi sleeper bus.
  {
    slug:        "ky-quan-san-trekking",
    name:        "Ky Quan San - Trekking",
    region:      "north",
    tags:        ["hiking"],
    duration:    ["3D2N"],
    price:       "From $132",
    priceUSD:    161,
    priceVND:    4200000,
    hidePrice:   true,
    seoTitle:       "Ky Quan San Trek (Bach Moc Luong Tu): 3 Days from Sa Pa",
    seoDescription: "3-day Ky Quan San trek from Sa Pa to Vietnam's 4th-highest peak (3,046m): two nights at Núi Muối hut, guide, porter, meals, insurance and border registration.",
    tagline:     "Three days from Sa Pa to Vietnam's fourth-highest peak (Bạch Mộc Lương Tử, 3,046m) — two nights at the Núi Muối hut and a Dao herbal bath on the way home.",
    description: "The trekking-only version of Ky Quan San, for travellers already in Sa Pa. Known to trekkers as Bạch Mộc Lương Tử, the 3,046m peak on the Lào Cai–Lai Châu border is the fourth-highest in Vietnam. Day 1 climbs from the Ky Quan San trailhead (1,136m) through cardamom and bamboo forest to the Núi Muối hut at around 2,100m for sunset and a hot dinner. Day 2 is the summit: moss forest, bamboo forest and the exposed dinosaur-spine ridges up to the 3,046m marker, then back to the hut. Day 3 descends the same trail to Sa Pa, with a Dao herbal bath and dinner before an optional night bus to Hanoi (not included).",
    highlights: [
      "Ky Quan San 3,046m — Vietnam's fourth-highest peak, also known as Bạch Mộc Lương Tử",
      "Two nights at the Núi Muối hut (~2,100m) — sunset and sunrise above the cloud layer when the weather allows",
      "Hot dinner at the hut — hotpot and Western-style dishes",
      "Dinosaur-spine ridges, moss forest and bamboo forest on summit day",
      "Dao herbal bath in Sa Pa to finish — recovery after the descent",
      "For those already in Sa Pa — no sleeper bus included",
      "Personalised commemorative medal · Ky Quan San 3,046m",
    ],
    included: [
      "Welcome gift — Morning Vietnam signature pack",
      "Drinking water throughout the tour",
      "Rain poncho",
      "Travel insurance",
      "Personalised commemorative medal · Ky Quan San 3,046m",
      "Licensed trek guide + porter",
      "Transport: Sa Pa ↔ Ky Quan San village by private car",
      "2 nights Núi Muối mountain hut (~2,100m) — hut stay is free",
      "All meals in the itinerary",
      "Dao herbal bath in Sa Pa (Day 3)",
    ],
    hub:         "Sa Pa",
    variants: [
      { slug: "ky-quan-san-trekking", label: "Only trekking" },
      { slug: "ky-quan-san-4d3n", label: "Extended tour" },
    ],
    upcomingDates: ["2026-11-21", "2026-11-27", "2026-12-04", "2026-12-11", "2026-12-18", "2026-12-30"],
    upcomingDateNotes: {"2026-12-30": "Celebrating the New Year in the mountain"},
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    image:       "/tours/ky-quan-san/7.webp",
    imagePosition: "50% 92%", // card crop: keep the trekkers on the rock in view

    panoramicImage: "/tours/ky-quan-san/panorama.webp",

    gallery: [
      { src: "/tours/ky-quan-san/7.webp", alt: "Trekkers on a rocky ridge above a sea of clouds" },
      { src: "/tours/ky-quan-san/3.webp", alt: "Núi Muối hut in a golden valley under a blue sky" },
      { src: "/tours/ky-quan-san/9.webp", alt: "Trekking group at the Núi Muối hut and its reflection pond" },
      { src: "/tours/ky-quan-san/15.webp", alt: "Holding the setting sun above a sea of clouds" },
      { src: "/tours/ky-quan-san/4.webp", alt: "Trekkers resting among moss-covered trees above the clouds" },
      { src: "/tours/ky-quan-san/5.webp", alt: "Mossy, twisted trees against a deep blue sky" },
      { src: "/tours/ky-quan-san/16.webp", alt: "Scrambling along an exposed rock face near the summit" },
      { src: "/tours/ky-quan-san/17.webp", alt: "Trekker watching the sun above a cloud-filled valley" },
      { src: "/tours/ky-quan-san/12.webp", alt: "Trekker silhouetted on a rock at sunrise" },
      { src: "/tours/ky-quan-san/10.webp", alt: "Núi Muối hut and pond below the rocky ridge" },
      { src: "/tours/ky-quan-san/8.webp", alt: "Rime ice coating dwarf bamboo on a Ky Quan San ridge under a clear winter sky" },
      { src: "/tours/ky-quan-san/11.webp", alt: "Trekker sitting at a lookout as the sun rises over the clouds" },
      { src: "/tours/ky-quan-san/14.webp", alt: "Resting on the ridge at golden hour above the clouds" },
      { src: "/tours/ky-quan-san/13.webp", alt: "Sunrise glow over layered mountain ridges" },
      { src: "/tours/ky-quan-san/6.webp", alt: "Looking up through the moss forest canopy" },
      { src: "/tours/ky-quan-san/2.webp", alt: "Night sky and a headlamp beam beside the summit swing" },
      { src: "/tours/ky-quan-san/1.webp", alt: "Milky Way over the Ky Quan San summit marker" },
    ],

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "3d2n",
        label:    "3D2N from Sa Pa",
        price:    161,
        priceVND: 4200000,
        tagline:  "Sa Pa → Núi Muối hut Day 1 → Ky Quan San summit 3,046m Day 2 → descent + Dao herbal bath → Sa Pa Day 3.",
        ctaLabel: "I'm in →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to book Ky Quan San - Trekking (3D2N). Can you tell me about prices and available dates?",
        paxTiers: [
          { min: 1, max: 3, price: 161, priceVND: 4200000, note: "This tour departs from a minimum of 4 guests. Booking as 1–3 — we'll confirm your date once the group reaches 4." },
          { min: 4, max: 5, price: 161, priceVND: 4200000 },
          { min: 6, max: 7, price: 146, priceVND: 3800000 },
          { min: 8, max: 9, price: 134, priceVND: 3500000 },
          { min: 10, max: 11, price: 132, priceVND: 3450000 },
          { min: 12, max: 12, price: 132, priceVND: 3450000 },
        ],
      },
    ],

    tripInfo: {
      "3d2n": [
        { icon: "map-pin",         label: "Pickup",        value: "Sa Pa hotel or town centre · Day 1 morning" },
        { icon: "users",           label: "Group size",    value: "Small group · departs from 4 guests" },
        { icon: "car",             label: "Transport",     value: "Private car (4–16 seats)\nSleeper bus to Hanoi not included" },
        { icon: "tools-kitchen-2", label: "Meals",         value: "Full board, Day 1–3" },
        { icon: "home",            label: "Accommodation", value: "Day 1–2: Núi Muối mountain hut (~2,100m)" },
        { icon: "mountain",        label: "Summit",        value: "Ky Quan San 3,046m · 4th highest in Vietnam" },
        { icon: "trending-up",     label: "Trek",          value: "~28km over 3 trekking days\n1,136m → 3,046m" },
        { icon: "calendar-check",  label: "Duration",      value: "3 days 2 nights · starts Sa Pa morning" },
        { icon: "id",              label: "Required",      value: "Original passport or national ID" },
      ],
    },

    itinerary: [
      {
        day: 1,
        title: "Day 1 — Sa Pa → Ky Quan San village → Núi Muối hut (~2,100m)",
        stats: { hours: "6–7 hrs trekking", distanceKm: 9, up: 1100 },
        accommodation: "Núi Muối mountain hut, ~2,100m",
        meals: "Full board (B/L/D)",
        narrative: "After breakfast at your Sa Pa hotel, a private car takes you towards the Ky Quan San trailhead at about 1,136m. From there it is a steady climb: forest of cardamom and bamboo, streams, and a lunch stop beside the water. You reach the Núi Muối hut around 16:00 — in time for sunset around the Núi Muối ridge, then a hot dinner of hotpot and Western-style dishes and the first night on the mountain.",
        slots: [
          "06:30  Breakfast at hotel",
          "07:00  Transfer to Ky Quan San village · trailhead 1 (4–16 seat car)",
          "09:00  Trek begins · cardamom forest and bamboo forest",
          "12:00  Lunch in the forest, beside a stream",
          "16:00  Arrive at the Núi Muối hut (~2,100m)",
          "16:30  Sunset around the Núi Muối peak",
          "18:30  Dinner at the hut · hotpot and Western-style dishes",
          "21:00  Overnight at the hut",
        ],
      },
      {
        day: 2,
        title: "Day 2 — Núi Muối → Ky Quan San summit 3,046m → Núi Muối",
        stats: { hours: "8–9 hrs trekking", distanceKm: 10, up: 1250, down: 1250 },
        accommodation: "Núi Muối mountain hut, ~2,100m",
        meals: "Full board (B/L/D)",
        narrative: "An early start: sunrise check-in at Núi Muối at 05:30, then a quick breakfast of instant noodles and bread before setting off at 07:00. The trail runs through moss forest, bamboo forest and the exposed \"dinosaur-spine\" ridges before reaching the 3,046m summit marker at around 12:30. The way back to the hut is the same trail; you reach Núi Muối for dinner and a second night on the mountain.",
        slots: [
          "05:30  Sunrise check-in · Núi Muối",
          "06:00  Breakfast at the hut · instant noodles, bread",
          "07:00  Trek begins · moss forest, \"dinosaur-spine\" ridges, bamboo forest",
          "12:30  Summit · Ky Quan San 3,046m",
          "16:00  Descent · back to Núi Muối",
          "21:00  Dinner and overnight at the hut",
        ],
      },
      {
        day: 3,
        title: "Day 3 — Núi Muối → Sa Pa",
        stats: { hours: "6–7 hrs trekking", distanceKm: 9, up: 60, down: 1100 },
        accommodation: "Night bus (not included)",
        meals: "Full board (B/L/D)",
        narrative: "Breakfast at the hut, then the long walk down the same trail, with lunch on the way. By 14:00 you reach the foot of the mountain and drive back to Sa Pa, where a traditional Dao herbal bath is waiting around 16:30 — a soak the Dao use to ease tired muscles and speed up recovery. Dinner is a farewell meal at a local restaurant in the centre, then a stroll through the night market. If you are heading back to Hanoi, the sleeper bus leaves at 23:00 — it is not included in the tour price.",
        slots: [
          "06:30  Breakfast at the hut",
          "07:00  Descent begins",
          "12:00  Lunch on the way down",
          "14:00  Reach the foot of the mountain · transfer to Sa Pa",
          "16:30  Arrive Sa Pa · Dao herbal bath",
          "18:00  Farewell dinner · local restaurant in the town centre",
          "20:00  Night market stroll · rest",
          "23:00  Sleeper bus to Hanoi (not included) · end of tour",
        ],
      },
    ],

    elevationProfile: [
      { time: "07:00", label: "Transfer · trailhead",     elevation: 1136, icon: "van",      highlight: false, day: 1 },
      { time: "09:00", label: "Trek begins",              elevation: 1136, icon: "hike",     highlight: false, day: 1 },
      { time: "16:00", label: "Núi Muối hut",             elevation: 2100, icon: "resort",   highlight: true,  day: 1 },
      { time: "18:30", label: "Dinner · hut",             elevation: 2100, icon: "food",     highlight: false, day: 1 },

      { time: "05:30", label: "Sunrise · Núi Muối",       elevation: 2100, icon: "mountain", highlight: true,  day: 2 },
      { time: "07:00", label: "Trek to summit",           elevation: 2100, icon: "hike",     highlight: false, day: 2 },
      { time: "12:30", label: "Ky Quan San",              elevation: 3046, icon: "mountain", highlight: true,  day: 2 },
      { time: "16:00", label: "Back at Núi Muối",         elevation: 2100, icon: "resort",   highlight: false, day: 2 },

      { time: "07:00", label: "Descent begins",           elevation: 2100, icon: "hike",     highlight: false, day: 3 },
      { time: "14:00", label: "Foot of the mountain",     elevation: 1136, icon: "village",  highlight: false, day: 3 },
      { time: "16:30", label: "Dao herbal bath",          elevation: 1500, icon: "resort",   highlight: true,  day: 3 },
    ],
    elevationMax: 3200,

    ...KQS_COMMON,

    faqs: [
      ...KQS_FAQS,
      { q: "Can I get the sleeper bus back to Hanoi?", a: "The Only Trekking price does not include the sleeper bus to Hanoi. Buses leave Sa Pa in the late evening, so after the Dao herbal bath and dinner you can still take the 23:00 service — or stay another night in Sa Pa." },
      { q: "What makes this different from the Ky Quan San 4D3N?", a: "The 4D3N adds Day 1 in Sa Pa's valleys (Y Linh Hồ, Lao Chải, Tả Van and Giáy culture) and includes the Hanoi ↔ Sa Pa sleeper bus. The mountain trekking is identical. If you are already in Sa Pa, the Only Trekking version is the right choice." },
      { q: "How many people are needed for the tour to run?", a: "Private groups of 4 to 12 can book their own date. If you are 1–3 people, you join one of our fixed departures (see the dates above), and we confirm the date once that departure reaches 4 guests." },
      ...DEFAULT_FAQS.slice(4),
    ],
  },
  // ── Mai Châu to Hà Giang — 10-day cycle & trek (multi-activity hub) ───────
  // First tested with a real group 17–26 Oct 2026 (dates deliberately NOT on the site).
  // Price not set yet → "Enquire". No GPX / photos yet: privateRoute hides the route
  // map + elevation chart, image is a placeholder. Internal supplier names, trade
  // discounts and weekend surcharges are intentionally left out of the copy.
  // May later be split into two tours: Days 1–4 (cycling) and Days 5–10 (Hà Giang).
  {
    slug:        "mai-chau-ha-giang-10d9n",
    name:        "Mai Châu to Hà Giang: Cycle & Trek",
    region:      "north",
    tags:        ["multi-activity"],
    duration:    ["10D9N"],
    price:       "",
    priceUSD:    null,
    priceVND:    null,
    tagline:     "Ten days from Mai Châu's rice valleys to the Đồng Văn Karst Plateau — e-bikes through Pù Luông, treks through Hà Giang's villages, and the flag at Lũng Cú.",
    description: "A ten-day journey that changes how it moves every few days. You start in Mai Châu and Pù Luông on pedal-assist e-bikes, riding village lanes and rice-field roads between Thái stilt-house hamlets, with a support vehicle following the route. After a night in Hanoi you head north to Hà Giang for three trekking days — Tày, Dao, Màn, Lô Lô, H'Mông and Giáy villages, a 15–18km mountain day, and a climb to Tả Lủng, the highest and most striking peak around Đồng Văn. Then the plateau itself: the Lũng Cú flag tower, the Black Lô Lô village of Lô Lô Chải, the Mã Pí Lèng cliff trail and a boat on the Nho Quế river, before the long drive home from Du Già.",
    highlights: [
      "Three days on pedal-assist e-bikes through Mai Châu and Pù Luông — Thái villages, rice fields and river valleys, with a support vehicle on the route",
      "Three trekking days in Hà Giang — a 7–9km village trek, a 15–18km mountain day, and a climb to Tả Lủng (2,000m+), the highest peak around Đồng Văn",
      "The Đồng Văn Karst Plateau — Lũng Cú flag tower, Mã Pí Lèng cliff trail, a boat on the Nho Quế river and the Sà Phìn royal mansion",
      "Meet the people of the plateau — Dao in Nậm Đăm, Lô Lô at Lô Lô Chải, H'Mông and Giáy on the trail",
      "Folk music, dance and rice wine with a Thái family on night one",
      "Đồng Văn Sunday market on Day 9, if your departure date allows",
    ],
    included: [
      "9 nights' accommodation, with breakfast included where the stay provides it",
      "Pedal-assist e-bike for the cycling days (Days 1–4)",
      "Support vehicle following the cycling route",
      "Trek guide with the group on the trekking days",
      "Private vehicle for all transfers in the itinerary (Hanoi ↔ Mai Châu, Hanoi ↔ Hà Giang, Hà Giang transfers)",
      "Entrance to the Sà Phìn royal mansion (Dinh thự Vua Mèo)",
      "Boat trip on the Nho Quế river",
      "Travel insurance",
      "Not included: lunches and dinners · helmet (bring your own) · Lũng Cú flag tower ticket (about 30–40k VND per person) · optional cycling guide",
    ],
    hub:         "Hanoi",
    languages:   ["EN", "FR", "DE"],
    comingSoon:  false,
    image:       "/tours/mai-chau-ha-giang/gallery-1.webp",

    panoramicImage: "/tours/mai-chau-ha-giang/panorama.webp",

    gallery: [
      { src: "/tours/mai-chau-ha-giang/gallery-1.webp", alt: "A traveller sitting on a rock looking over a Hà Giang valley and its winding road" },
      { src: "/tours/mai-chau-ha-giang/gallery-7.webp", alt: "Two guests riding e-bikes on a village road in Pù Luông" },
      { src: "/tours/mai-chau-ha-giang/gallery-4.webp", alt: "Mai Châu valley seen from above, with rice fields and stilt-house villages" },
      { src: "/tours/mai-chau-ha-giang/gallery-8.webp", alt: "A guest cycling a quiet village lane through Mai Châu valley" },
      { src: "/tours/mai-chau-ha-giang/gallery-5.webp", alt: "Bamboo water wheels on a river with women gathering water" },
      { src: "/tours/mai-chau-ha-giang/gallery-9.webp", alt: "Trekkers with poles on a country road at Hạ Thành – Thôn Tha" },
      { src: "/tours/mai-chau-ha-giang/gallery-10.webp", alt: "Terraced fields and low cloud near Khuổi Mỹ" },
      { src: "/tours/mai-chau-ha-giang/gallery-11.webp", alt: "Trekkers climbing a stone-paved path above the Đồng Văn plateau" },
      { src: "/tours/mai-chau-ha-giang/gallery-12.webp", alt: "Lô Lô women in traditional costume walking through Lô Lô Chải" },
      { src: "/tours/mai-chau-ha-giang/gallery-3.webp", alt: "The turquoise Nho Quế river between steep mountain walls and a winding road" },
      { src: "/tours/mai-chau-ha-giang/gallery-13.webp", alt: "Group of trekkers on the Mã Pí Lèng trail" },
      { src: "/tours/mai-chau-ha-giang/gallery-14.webp", alt: "Guests on a boat on the Nho Quế river" },
      { src: "/tours/mai-chau-ha-giang/gallery-2.webp", alt: "A farmer and a water buffalo crossing a shallow river" },
      { src: "/tours/mai-chau-ha-giang/gallery-6.webp", alt: "Guests resting on a rock beside a village pond and a stilt house" },
    ],

    privateRoute: true,

    journeyParts: [
      { label: "Part 1 · Mai Châu and Pù Luông", from: 1, to: 4 },
      { label: "Part 2 · Hà Giang and Đồng Văn", from: 5, to: 10 },
    ],

    // Approximate elevations, rounded — NOT from GPS (no GPX for this route). Only Tả Lủng
    // (2,000m+) was given by Thế Anh; the rest are rough estimates to be verified.
    // No clock times on purpose: the schedule is a flexible timeline.
    elevationProfile: [
      { time: "", label: "Hanoi", elevation: 20, highlight: false, day: 1 },
      { time: "", label: "Thung · Khe", elevation: 800, highlight: false, day: 1 },
      { time: "", label: "Bản · Bước", elevation: 250, highlight: true, day: 1 },
      { time: "", label: "Bản · Đôn", elevation: 500, highlight: true, day: 2 },
      { time: "", label: "Bản · Hiêu", elevation: 600, highlight: true, day: 3 },
      { time: "", label: "Chiềng · Lau", elevation: 450, highlight: false, day: 3 },
      { time: "", label: "Cành · Nàng", elevation: 80, highlight: false, day: 4 },
      { time: "", label: "Hanoi", elevation: 20, highlight: false, day: 4 },
      { time: "", label: "Tuyên · Quang", elevation: 30, highlight: false, day: 5 },
      { time: "", label: "Thôn · Tha", elevation: 700, highlight: false, day: 5 },
      { time: "", label: "Lũng · Vài", elevation: 1100, highlight: true, day: 6 },
      { time: "", label: "Nậm · Đăm", elevation: 900, highlight: false, day: 6 },
      { time: "", label: "Sà · Phìn", elevation: 1100, highlight: false, day: 7 },
      { time: "", label: "Tả · Lủng", elevation: 2000, highlight: true, day: 7 },
      { time: "", label: "Đồng · Văn", elevation: 1050, highlight: false, day: 7 },
      { time: "", label: "Lô Lô · Chải", elevation: 1400, highlight: false, day: 8 },
      { time: "", label: "Lũng · Cú", elevation: 1500, highlight: true, day: 8 },
      { time: "", label: "Mã Pí · Lèng", elevation: 1200, highlight: true, day: 9 },
      { time: "", label: "Nho · Quế", elevation: 500, highlight: false, day: 9 },
      { time: "", label: "Du · Già", elevation: 600, highlight: false, day: 9 },
      { time: "", label: "Hanoi", elevation: 20, highlight: false, day: 10 },
    ],
    elevationMax: 2100,

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "10d9n",
        label:    "10D9N from Hanoi",
        price:    null,
        priceVND: null,
        tagline:  "Mai Châu & Pù Luông by e-bike (Days 1–4)\n→ Hà Giang treks (Days 5–7)\n→ Lũng Cú, Lô Lô Chải and Mã Pí Lèng (Days 8–9)\n→ Hanoi (Day 10).",
        ctaLabel: "Enquire →",
        ctaNote:  "",
        waText:   "Hi Morning Vietnam — I'd like to know more about the 10-day Mai Châu to Hà Giang cycle & trek. Can you tell me about prices and available dates?",
      },
    ],

    tripInfo: {
      "10d9n": [
        { icon: "map-pin",         label: "Pickup",        value: "Hanoi · pickup point confirmed on booking · Day 1" },
        { icon: "users",           label: "Group size",    value: "4 – 15 people · joined group" },
        { icon: "bike",            label: "Cycling",       value: "Days 1–4 · pedal-assist e-bike\nSupport vehicle follows the route" },
        { icon: "trending-up",     label: "Trekking",      value: "Day 5: 7–9km · Day 6: 15–18km\nDay 7: 3.5–4 hrs to Tả Lủng (2,000m+)\nTrek guide walks with the group" },
        { icon: "car",             label: "Transport",     value: "Private vehicle for transfers · Hanoi ↔ Mai Châu, Hanoi ↔ Hà Giang, Du Già → Hà Nội (~10 hrs with stops)" },
        { icon: "tools-kitchen-2", label: "Meals",         value: "Breakfast with accommodation where provided\nLunch and dinner at your own cost" },
        { icon: "home",            label: "Accommodation", value: "9 nights · stilt house, eco lodges, homestays and a hotel" },
        { icon: "calendar-check",  label: "Duration",      value: "10 days 9 nights · departs Hanoi Day 1" },
        { icon: "helmet",          label: "Bring",         value: "Your own cycling helmet" },
        { icon: "id",              label: "Required",      value: "Original passport or national ID" },
      ],
    },

    itinerary: [
      {
        day: 1,
        route: "Hanoi → Thung Khe → Mai Châu",
        modes: [{ type: "drive", label: "Drive" }, { type: "bike", label: "E-bike" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d1-1.webp", alt: "Hanoi Old Quarter street scene" },
          { src: "/tours/mai-chau-ha-giang/d1-2.webp", alt: "Aerial view of the Thung Khe pass road winding around a forested hill" },
          { src: "/tours/mai-chau-ha-giang/d1-3.webp", alt: "Cycling a quiet village lane in Mai Châu valley" },
          { src: "/tours/mai-chau-ha-giang/d1-4.webp", alt: "The group sharing dinner at a stilt-house homestay in Mai Châu" },
          { src: "/tours/mai-chau-ha-giang/d1-5.webp", alt: "A guest trying a traditional loom at the homestay" },
        ],
        title: "Day 1 — Hanoi → Thung Khe Pass → Mai Châu valley",
        accommodation: "Stilt-house stay, Bản Bước (Mai Châu)",
        meals: "Lunch & dinner at your own cost",
        narrative: "You leave Hanoi in the morning and climb to the Thung Khe Pass, the gateway to Mai Châu, for a first look over the valley. After lunch in the valley, you get on your e-bike for a gentle opening ride: Bản Lác and Pom Coọng, with their Thái stilt houses, then the village lanes of Nà Phòn and Cun Pheo, and on towards Bản Bước on a mix of village road, dirt track and short stretches of easy single track. The terrain is deliberately light — this is the warm-up. Dinner is in a stilt house, with folk music and dance, and rice wine shared with the family who live there.",
        slots: [
          "Morning  Depart Hanoi · stop at Thung Khe Pass",
          "Midday   Lunch in Mai Châu (own cost)",
          "Afternoon  E-bike: Bản Lác · Pom Coọng · Nà Phòn · Cun Pheo · Bản Bước",
          "Evening  Dinner in a stilt house · folk music, dance and rice wine",
        ],
      },
      {
        day: 2,
        route: "Bản Bước → Co Lương → Pù Luông",
        modes: [{ type: "bike", label: "E-bike" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d2-1.webp", alt: "A path winding through terraced rice fields near Pù Luông" },
          { src: "/tours/mai-chau-ha-giang/d2-2.webp", alt: "A farmer carrying rice stalks across a golden terraced field" },
          { src: "/tours/mai-chau-ha-giang/d2-3.webp", alt: "Group of cyclists riding e-bikes on a village road in Pù Luông" },
        ],
        title: "Day 2 — Bản Bước → Co Lương → Pù Luông",
        accommodation: "Eco lodge, Pù Luông",
        meals: "Breakfast included · lunch & dinner at your own cost",
        narrative: "After breakfast and check-out you ride out of Bản Bước along farm roads and village lanes — one of the quieter corners of the Mai Châu valley, where village life and farmland are still largely unspoilt. The road slowly turns to paved country road on the way to Co Lương, where you stop for lunch and a bike check. The afternoon takes you on towards Pù Luông through valleys and rice fields: gentle to moderate climbs on dirt and village roads. The support vehicle stays on the route with water and spare gear, so anyone who wants a rest on the climbs can take one. You finish around Bản Đôn and check in at the lodge.",
        slots: [
          "Morning  Breakfast and check-out · e-bike from Bản Bước through Mai Châu villages",
          "Midday   Lunch near Co Lương (own cost) · bike check",
          "Afternoon  E-bike Co Lương → Pù Luông · support vehicle on the route",
          "Evening  Check in around Bản Đôn · dinner (own cost)",
        ],
      },
      {
        day: 3,
        route: "Pù Luông loop · Bản Hiêu waterfall",
        modes: [{ type: "bike", label: "E-bike" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d3-1.webp", alt: "Misty limestone peaks above a Pù Luông village and paddy fields" },
          { src: "/tours/mai-chau-ha-giang/d3-2.webp", alt: "Bamboo water wheels on the river with a buffalo bathing" },
          { src: "/tours/mai-chau-ha-giang/d3-3.webp", alt: "Bedroom of an eco lodge in Pù Luông with forest views" },
        ],
        title: "Day 3 — Pù Luông: Bản Đôn → Bản Hiêu → Chiềng Lau loop",
        accommodation: "Eco lodge, Pù Luông",
        meals: "Breakfast included · lunch & dinner at your own cost",
        narrative: "A full day inside Pù Luông, on a loop that starts and ends at Bản Đôn. The morning goes deep into the valleys and villages, then on to Bản Hiêu, known for its waterfall and bamboo forest — you stop to spend time at the falls, with a few steeper stretches along the way. After lunch near Bản Hiêu you ride towards Chiềng Lau and Suối Chàm on small paths beside paddies and streams, gentler than the morning, before looping back to Bản Đôn.",
        slots: [
          "Morning  Breakfast · e-bike from Bản Đôn into the valleys and villages",
          "Midday   Bản Hiêu · waterfall and bamboo forest · lunch (own cost)",
          "Afternoon  Chiềng Lau · Suối Chàm · loop back to Bản Đôn",
          "Evening  Dinner and overnight in Pù Luông (own cost)",
        ],
      },
      {
        day: 4,
        route: "Pù Luông → Cành Nàng → Hanoi",
        modes: [{ type: "bike", label: "E-bike" }, { type: "drive", label: "Drive" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d4-1.webp", alt: "Group of cyclists riding e-bikes on a village road" },
          { src: "/tours/mai-chau-ha-giang/d4-2.webp", alt: "Aerial view of an eco lodge among the trees and terraces of Pù Luông" },
        ],
        title: "Day 4 — Pù Luông → Phố Đoàn → Cành Nàng → Hanoi",
        accommodation: "Hotel, Hanoi",
        meals: "Breakfast included · lunch & dinner at your own cost",
        narrative: "The last cycling day. You pack up after breakfast and ride from Bản Đôn out of the Pù Luông centre on village lanes and country roads towards Phố Đoàn, then through the villages, rice fields and small roads of the lower Pù Luông, with lunch at Phố Đoàn. The afternoon continues towards Cành Nàng, across the La Hán bridge over the Mã River; the final stretch mixes dirt, village road and tarmac, with the terrain easing as you leave the mountains. The ride ends at Cành Nàng, where the support vehicle collects the group, picks up your bags at the lodge and drives you back to Hanoi for the night.",
        slots: [
          "Morning  Breakfast · e-bike from Bản Đôn towards Phố Đoàn",
          "Midday   Lunch at Phố Đoàn (own cost)",
          "Afternoon  E-bike to Cành Nàng · La Hán bridge over the Mã River · ride ends",
          "Evening  Pick up bags at the lodge · drive to Hanoi · hotel (dinner at your own cost)",
        ],
      },
      {
        day: 5,
        route: "Hanoi → Hạ Thành → Thôn Tha",
        modes: [{ type: "drive", label: "Drive" }, { type: "trek", label: "Trek 7–9km" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d5-1.webp", alt: "Trekkers with poles on a country road at Hạ Thành – Thôn Tha" },
          { src: "/tours/mai-chau-ha-giang/d5-2.webp", alt: "Thatched house and paddy in the village of Thôn Tha" },
          { src: "/tours/mai-chau-ha-giang/d5-3.webp", alt: "The Nho Quế river winding through a deep green valley in Hà Giang" },
        ],
        title: "Day 5 — Hanoi → Hà Giang · Hạ Thành – Thôn Tha trek (7–9km)",
        accommodation: "Tày homestay, Thôn Tha",
        meals: "Breakfast included (Hanoi stay) · lunch & dinner at your own cost",
        narrative: "A travel day with a trek attached. You drive north from Hanoi, with lunch at Tuyên Quang, and go straight into the first trek: a 7–9km walk on the Hạ Thành – Thôn Tha route. The night is in a Tày family's homestay in Thôn Tha, with dinner at the house. Leaving Hanoi early is what keeps the walk in daylight.",
        slots: [
          "Morning  Drive Hanoi → Hà Giang",
          "Midday   Lunch in Tuyên Quang (own cost)",
          "Afternoon  Trek Hạ Thành – Thôn Tha · 7–9km",
          "Evening  Dinner and overnight in a Tày homestay (own cost)",
        ],
      },
      {
        day: 6,
        route: "Thôn Tha → Lũng Vài → Khuổi Mỹ → Nậm Đăm",
        modes: [{ type: "trek", label: "Trek 15–18km" }, { type: "drive", label: "Drive" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d6-1.webp", alt: "Terraced fields and low cloud near Khuổi Mỹ" },
          { src: "/tours/mai-chau-ha-giang/d6-2.webp", alt: "Dao villagers resting under a mossy thatched roof" },
          { src: "/tours/mai-chau-ha-giang/d6-3.webp", alt: "A trekker on a mountain path between villages" },
        ],
        title: "Day 6 — Thôn Tha → Lũng Vài → Khuổi Mỹ (15–18km) → Nậm Đăm",
        accommodation: "Dao homestay, Nậm Đăm",
        meals: "Breakfast included · picnic lunch and dinner at your own cost",
        narrative: "The big walking day: 15–18km. After breakfast you set out from Thôn Tha and climb over the hills to Lũng Vài, through bamboo forest and terraced fields, meeting Dao and Màn families on the way. Lunch is a picnic in the open. In the afternoon you continue to Khuổi Mỹ, a hamlet tucked under the Tây Côn Lĩnh range in stark, open country, then return to Thôn Tha and drive on to Nậm Đăm for the night in a Dao family's homestay.",
        slots: [
          "Morning  Breakfast · trek from Thôn Tha over the hills to Lũng Vài · Dao and Màn villages",
          "Midday   Picnic lunch in the open (own cost)",
          "Afternoon  Trek to Khuổi Mỹ under the Tây Côn Lĩnh range · return to Thôn Tha · drive to Nậm Đăm",
          "Evening  Dinner and overnight in a Dao homestay (own cost)",
        ],
      },
      {
        day: 7,
        route: "Quản Bạ → Sà Phìn → Đồng Văn → Tả Lủng",
        modes: [{ type: "drive", label: "Drive" }, { type: "trek", label: "Trek 3.5–4 hrs" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d7-1.webp", alt: "Group at the Heaven's Gate viewpoint in Quản Bạ, with winding road below" },
          { src: "/tours/mai-chau-ha-giang/d7-2.webp", alt: "Aerial view of the Sà Phìn royal mansion (Dinh thự Vua Mèo)" },
          { src: "/tours/mai-chau-ha-giang/d7-3.webp", alt: "Trekkers climbing a stone-paved path above the Đồng Văn plateau" },
        ],
        title: "Day 7 — Quản Bạ → Sà Phìn → Đồng Văn · Tả Lủng trek",
        accommodation: "Stone-house stay, Đồng Văn old quarter",
        meals: "Breakfast included · lunch & dinner at your own cost",
        narrative: "You drive up through the Cổng Trời (Heaven's Gate) viewpoint at Quản Bạ and stop at the Sà Phìn royal mansion, built for the H'Mông \"king\" family, before reaching Đồng Văn town for lunch. The afternoon is a 3.5–4 hour trek up Tả Lủng, the highest and most striking peak around Đồng Văn, at over 2,000m. The route passes quiet H'Mông, Lô Lô and Giáy villages and ends with a panorama of the whole Đồng Văn Karst Plateau Geopark. You are up high around sunset, so expect to finish as the light goes. Night in the old quarter of Đồng Văn.",
        slots: [
          "Morning  Breakfast · drive via Cổng Trời Quản Bạ · Sà Phìn royal mansion",
          "Midday   Arrive Đồng Văn · lunch (own cost)",
          "Afternoon  Trek up Tả Lủng (2,000m+) · 3.5–4 hrs · H'Mông, Lô Lô and Giáy villages · sunset over the plateau",
          "Evening  Dinner and overnight in Đồng Văn old quarter (own cost)",
        ],
      },
      {
        day: 8,
        route: "Lô Lô Chải → Lũng Cú flag tower",
        modes: [{ type: "drive", label: "Drive" }, { type: "trek", label: "Light walk" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d8-1.webp", alt: "Guests with a Lô Lô woman in traditional dress at Lô Lô Chải" },
          { src: "/tours/mai-chau-ha-giang/d8-2.webp", alt: "Lô Lô women in traditional costume walking through the village" },
          { src: "/tours/mai-chau-ha-giang/d8-3.webp", alt: "Lô Lô Chải village below the mountains" },
        ],
        title: "Day 8 — Đồng Văn → Lô Lô Chải → Lũng Cú flag tower → Đồng Văn",
        accommodation: "Stone-house stay, Đồng Văn old quarter",
        meals: "Breakfast included · lunch & dinner at your own cost",
        narrative: "A lighter, more cultural day. You drive north towards Lũng Cú to Lô Lô Chải, the Black Lô Lô cultural village at the foot of the Dragon Mountain. You walk around the village — stone lanes, mud-walled houses, maize fields — and spend time with the community: how they live, how their houses are built, their costumes and crafts. The Lũng Cú flag tower is only about 1km from the village; in the afternoon you climb it, at the northern tip of Vietnam. (The flag tower ticket — about 30–40k VND per person — is not in the tour price.) Then back to Đồng Văn for dinner and the second night.",
        slots: [
          "Morning  Breakfast · drive to Lô Lô Chải · light walk through the village · time with the Lô Lô community",
          "Midday   Lunch (own cost)",
          "Afternoon  Lũng Cú flag tower (ticket not included) · return to Đồng Văn",
          "Evening  Dinner and overnight in Đồng Văn (own cost)",
        ],
      },
      {
        day: 9,
        route: "Mã Pí Lèng → Nho Quế river → Du Già",
        modes: [{ type: "trek", label: "Cliff trail" }, { type: "boat", label: "Boat" }, { type: "drive", label: "Drive" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d9-1.webp", alt: "Mã Pí Lèng pass winding across the green mountainside" },
          { src: "/tours/mai-chau-ha-giang/d9-2.webp", alt: "Trekkers on the Mã Pí Lèng trail" },
          { src: "/tours/mai-chau-ha-giang/d9-3.webp", alt: "Trekkers walking a cliffside path lined with wildflowers" },
          { src: "/tours/mai-chau-ha-giang/d9-4.webp", alt: "Guests on a boat on the Nho Quế river" },
          { src: "/tours/mai-chau-ha-giang/d9-5.webp", alt: "The turquoise Nho Quế river between the canyon walls" },
          { src: "/tours/mai-chau-ha-giang/d9-6.webp", alt: "Guests sharing dinner at the Du Già homestay" },
        ],
        title: "Day 9 — Đồng Văn → Mã Pí Lèng → Nho Quế river → Du Già",
        accommodation: "Eco lodge, Du Già",
        meals: "Breakfast included · lunch & dinner at your own cost",
        narrative: "If your departure puts Day 9 on a Sunday, the morning can start at Đồng Văn's weekly market, if timing allows. You then drive along Highway 4C towards Mèo Vạc and set off on foot on the Mã Pí Lèng cliff trail — a walking path along the rock face with views down into the Nho Quế gorge. After lunch you go down to the Tu Sản canyon and take a boat ride on the Nho Quế river between the canyon walls. The day ends at a lodge in Du Già, with dinner and the last night of the trip.",
        slots: [
          "Morning  Breakfast · (Sunday market in Đồng Văn, if possible) · drive on Highway 4C · Mã Pí Lèng cliff trail",
          "Midday   Lunch (own cost)",
          "Afternoon  Tu Sản canyon · boat trip on the Nho Quế river · drive to Du Già",
          "Evening  Dinner and overnight in Du Già (own cost)",
        ],
      },
      {
        day: 10,
        route: "Du Già → Hanoi",
        modes: [{ type: "drive", label: "Drive · ~10 hrs with stops" }],
        images: [
          { src: "/tours/mai-chau-ha-giang/d10-1.webp", alt: "Mist and limestone peaks along the road in Hà Giang" },
          { src: "/tours/mai-chau-ha-giang/d10-2.webp", alt: "Hanoi Old Quarter street scene" },
        ],
        title: "Day 10 — Du Già → Hanoi",
        accommodation: "—",
        meals: "Breakfast included · lunch & dinner at your own cost",
        narrative: "Breakfast at the lodge, then the road home. The drive from Du Già back to Hanoi is about 9 hours, which becomes roughly 10 with lunch and rest stops along the way, so plan on arriving in the evening. Keep your flight or onward trip for Day 11.",
        slots: [
          "Morning  Breakfast · depart Du Già",
          "Midday   Lunch on the road (own cost)",
          "Evening  Arrive Hanoi · end of tour (about 10 hrs including stops)",
        ],
      },
    ],

    pitch: {
      headline: "Three kinds of tired, ten days, one long way north.",
      bullets: [
        "Start on pedal-assist e-bikes through Mai Châu and Pù Luông — Thái villages, rice fields and waterfalls at a pace where you can actually stop and look",
        "Switch to your feet in Hà Giang: village treks, a 15–18km mountain day and a climb to Tả Lủng, at over 2,000m the highest and most striking peak around Đồng Văn",
        "Finish on the Đồng Văn Karst Plateau — Lô Lô Chải, the Lũng Cú flag tower, the Mã Pí Lèng cliff trail and a boat on the Nho Quế river",
      ],
      closingLine: "Ten days. Three ways to move. One plateau at the end of it.",
    },

    storytelling: {
      headline: "From the valleys to the rock plateau.",
      paragraphs: [
        "This route moves with the landscape. Mai Châu and Pù Luông are low, green and farmed — rice terraces, Thái stilt houses, village lanes — so you ride them, on pedal-assist bikes that take the edge off the climbs without taking the ride away.",
        "Hà Giang is steeper and emptier, so you walk it. Over three days you pass through Tày, Dao, Màn, Lô Lô, H'Mông and Giáy villages — each with its own house style, dress and language — on trails that are walking paths first and tourist routes a long way second.",
        "Then the plateau. The Đồng Văn Karst Plateau is a UNESCO Global Geopark: grey limestone, small terraced fields wedged between rocks, and passes like Mã Pí Lèng above the Nho Quế gorge. You end up at the flag tower in Lũng Cú, near the northern tip of the country, a short walk from the Black Lô Lô village of Lô Lô Chải.",
        "It is a long trip, and the order matters. Each stretch tires you in a different way, and each ends with a different kind of evening — a stilt-house dinner, a Dao family's table, a night in a stone house in Đồng Văn.",
      ],
      pullImage: "/tours/mai-chau-ha-giang/storytelling.webp",
    },

    // DRAFT — our estimate for the northern mountains; please confirm.
    seasonality: {
      intro: "Autumn is the sweet spot for this route: dry, clear days, golden rice in Mai Châu and Pù Luông, and flowers on the Hà Giang plateau. Spring is the second-best window. Summer is hot and wet, and winter is cold and often misty on the plateau.",
      months: [
        { name: "Jan", level: "good" }, { name: "Feb", level: "good" }, { name: "Mar", level: "best" },
        { name: "Apr", level: "best" }, { name: "May", level: "good" }, { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  }, { name: "Aug", level: "wet"  }, { name: "Sep", level: "good" },
        { name: "Oct", level: "best" }, { name: "Nov", level: "best" }, { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Autumn (Oct – Nov)", desc: "Clear air and cool mornings. Rice harvest colours in the valleys, and the plateau at its best for walking and views. This is the season the route was first run." },
        { title: "Spring (Mar – Apr)", desc: "Mild temperatures and fresh green fields. Good visibility most days, with the occasional haze on the plateau." },
        { title: "Winter (Dec – Feb)", desc: "Cold and often misty in Hà Giang, especially at altitude — pack warm layers. Cycling days are cool but comfortable." },
        { title: "Summer (Jun – Aug)", desc: "Hot, humid and wet. Trails get slippery and rain interrupts the riding. Not our recommended window." },
      ],
    },

    tripGrading: {
      level: 3,
      label: "Challenging",
      summary: "Ten days of steady effort, not one big summit. E-bikes take the sting out of the cycling, but Days 5–7 put three treks back to back — including a 15–18km day — and the transfers are long. Right for active travellers in good shape, including fit older walkers.",
      criteria: [
        { id: "physical",   label: "Physical demand", score: 3, summary: "Three cycling days on pedal-assist bikes, then treks of 7–9km, 15–18km and 3.5–4 hours up Tả Lủng on consecutive days, plus a cliff-side trail at Mã Pí Lèng. Stamina over the whole trip matters more than any single day." },
        { id: "altitude",   label: "Altitude & terrain", score: 2, summary: "The highest point, Tả Lủng, is a little over 2,000m — no altitude concerns. Terrain is a mix of village road, dirt track, rocky trail and a narrow cliff path." },
        { id: "remoteness", label: "Remoteness", score: 2, summary: "Mostly small towns and villages along the way, but long drives between regions — about 10 hours from Du Già back to Hanoi on the final day." },
      ],
    },

    packingList: [
      { icon: "shirt",         label: "Clothing",           items: ["Quick-dry hiking and cycling clothes (avoid cotton)", "Padded cycling shorts if you like them", "Warm layer for the plateau in the evenings", "Light rain jacket"] },
      { icon: "shoe",          label: "Footwear",           items: ["Broken-in hiking shoes or light boots with good grip", "Spare socks", "Sandals for the homestays"] },
      { icon: "helmet",        label: "Cycling",            items: ["Your own helmet (not provided)", "Cycling gloves", "Sunglasses"] },
      { icon: "first-aid-kit", label: "Health & comfort",   items: ["Personal medication", "Blister plasters", "Sunscreen and a hat", "Insect repellent", "Trekking poles (optional)"] },
      { icon: "id",            label: "Documents & extras", items: ["Original passport or national ID", "Cash for lunches, dinners and the Lũng Cú flag tower ticket", "Power bank"] },
    ],

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host meets you with a Morning Vietnam pack before the journey north. It's built for a long trip with several different kinds of days.",
    },

    unlockChallenge: DEFAULT_UNLOCK_CHALLENGE,

    faqs: [
      { q: "Do I need to be very fit?", a: "Good general fitness. The cycling is on pedal-assist e-bikes, so it is not a race, but the trip puts three trekking days back to back — 7–9km, then 15–18km, then a 3.5–4 hour climb up Tả Lủng. Older travellers in good shape have completed the route. If you can walk a full day on uneven trails, you can do it." },
      { q: "Are meals included?", a: "Breakfast is included with accommodation where the stay provides it. Lunches and dinners are not included — the schedule leaves time for you to eat, and your host will help you choose where. Budget for them separately." },
      { q: "What is included in the price?", a: "Accommodation for 9 nights, the pedal-assist e-bike for the cycling days, a support vehicle on the route, a trek guide on the trekking days, private-vehicle transfers, entrance to the Sà Phìn royal mansion, the Nho Quế boat trip and travel insurance. Not included: lunches and dinners, a helmet, the Lũng Cú flag tower ticket (about 30–40k VND per person) and the optional cycling guide." },
      { q: "Do I need to bring a helmet?", a: "Yes. We provide the e-bike, but not a helmet — please bring your own. Gloves are also a good idea." },
      { q: "Is there a guide on the trekking days?", a: "Yes. A trek guide walks with the group on the trekking days in Hà Giang (Days 5–7) and on the Mã Pí Lèng trail on Day 9." },
      { q: "Is there a guide cycling with the group?", a: "Not by default: the cycling days are self-guided, with a support vehicle following the route with water and spare gear. A cycling guide is available as an optional add-on — ask us when you enquire." },
      { q: "What if I can't keep up on a cycling day?", a: "The support vehicle stays on the route, so anyone who needs a rest or doesn't want to ride a steep section can ride in the vehicle for a while and get back on the bike later." },
      { q: "Is the Lũng Cú flag tower included?", a: "The visit is in the itinerary on Day 8, but the entrance ticket (about 30–40k VND per person) is paid separately at the site." },
      { q: "Will I see the Đồng Văn Sunday market?", a: "The market runs on Sundays. If Day 9 of your departure falls on a Sunday, we can start Day 9 at the market, subject to timing. It depends on your dates, so it is not guaranteed." },
      { q: "How long is the drive home?", a: "Day 10 is about 9 hours from Du Già to Hanoi, or roughly 10 hours including lunch and rest stops. Please don't book a flight out of Hanoi that evening." },
      { q: "How big are the groups?", a: "4 to 15 people in a joined group. The tour runs from 4 guests." },
      { q: "Can I do only part of the route?", a: "We plan to offer the cycling days (1–4) and the Hà Giang days (5–10) as separate tours. Ask us if that is what you are after." },
      ...DEFAULT_FAQS.slice(4),
    ],
  },

  // ── Vietnam Heritage & Premium — 21-day private grand journey (Grand Journeys hub) ──
  // Generalised from a bespoke 20-day premium itinerary for one private couple. Private
  // departures only; price is NOT public ("Enquire to customise"). Hotels are described by
  // tier only (5-star / boutique) — no hotel, partner or restaurant names. Restaurants are
  // recommendations, never included. No Unlock Challenge. Photos pending: placeholders.
  // DRAFT items to confirm: seasonality, Sa Pa → Hanoi duration, Ninh Bình extra-day options,
  // Châu Đốc days (18–19) follow Thế Anh's route; Núi Sam stay is a boutique resort (name omitted).
  {
    slug:        "vietnam-heritage-luxury-21d20n",
    name:        "Vietnam Heritage & Premium: Deep Culture Journey",
    region:      "central",
    tags:        ["grand-journey"],
    duration:    ["21D20N"],
    price:       "",
    priceUSD:    null,
    priceVND:    null,
    tagline:     "Twenty-one days from the Hải Vân Pass to the Mekong and the island of Phú Quốc — a private, premium journey through Vietnam's imperial, mountain, bay and river worlds.",
    description: "A private three-week journey from central to southern Vietnam, designed around your pace. You start on the coast at Da Nang, Hội An and Mỹ Sơn, cross the Hải Vân Pass to the imperial city of Huế, then fly north to Hanoi, Sa Pa's mountains, the limestone landscape of Ninh Bình and an overnight cruise on Lan Hạ Bay. In the south you cover Saigon, the Củ Chi Tunnels, the Mekong Delta's floating market, Trà Sư forest and Châu Đốc, where Cham and Khmer communities live side by side, and finish with a few days on Phú Quốc. Everything is arranged for you: five-star and boutique stays, all transport including domestic flights, and a private vehicle throughout.",
    highlights: [
      "Private departure only: your own vehicle, your own pace, a route shaped with a trip designer before you travel",
      "Five-star and boutique stays throughout, with an overnight luxury cruise on Lan Hạ Bay",
      "Imperial Huế, Hội An and Mỹ Sơn, then Hanoi, Sa Pa and Ninh Bình in the north",
      "The Mekong Delta in depth: Cái Răng floating market, Trà Sư cajuput forest, and Châu Đốc's Cham villages, mosque and Khmer pagodas",
      "Domestic flights, transfers, hotel bookings and travel insurance all arranged by Morning Vietnam",
      "Finish with beaches, pearls and sunsets on Phú Quốc",
    ],
    included: [
      "20 nights in 5-star and boutique accommodation, booked by Morning Vietnam, with breakfast",
      "A 21-day private itinerary, adjustable before you travel",
      "Private vehicle with driver for all transfers and sightseeing",
      "Domestic flights listed in the itinerary (Huế–Hanoi, Hải Phòng–Saigon, Phú Quốc–Saigon)",
      "Overnight luxury cruise on Lan Hạ Bay with all meals on board",
      "Local host and, where the programme needs one, a specialist guide",
      "Entrance fees for the sites in the itinerary, boat trips and listed experiences",
      "Travel insurance",
      "Meals marked included in the itinerary; other meals are recommended, not included",
      "Not included: international flights · visas · tips · personal expenses · optional extras such as the Red Dao herbal bath and the Long Biên night market tour",
    ],
    hub:         "Da Nang",
    languages:   ["EN"],
    comingSoon:  false,
    image:       "/tours/vietnam-heritage-luxury/cover.webp",

    panoramicImage: "/tours/vietnam-heritage-luxury/panorama.jpg",

    gallery: [
      { src: "/tours/vietnam-heritage-luxury/gallery-1.webp", alt: "The brick towers of the Mỹ Sơn Cham sanctuary below a green mountain" },
      { src: "/tours/vietnam-heritage-luxury/gallery-2.webp", alt: "Yellow merchant houses along the river in Hội An Ancient Town" },
      { src: "/tours/vietnam-heritage-luxury/gallery-3.webp", alt: "The Golden Bridge held in giant stone hands at Bà Nà Hills" },
      { src: "/tours/vietnam-heritage-luxury/gallery-4.webp", alt: "The Hải Vân Pass road curving above the sea" },
      { src: "/tours/vietnam-heritage-luxury/gallery-5.webp", alt: "The gilded interior of Khải Định Tomb in Huế" },
      { src: "/tours/vietnam-heritage-luxury/gallery-6.webp", alt: "Trấn Quốc Pagoda on its island in West Lake, Hanoi" },
      { src: "/tours/vietnam-heritage-luxury/gallery-7.webp", alt: "The summit area of Fansipan above a sea of clouds" },
      { src: "/tours/vietnam-heritage-luxury/gallery-8.webp", alt: "A water pavilion and rowing boats at Tràng An" },
      { src: "/tours/vietnam-heritage-luxury/gallery-9.webp", alt: "A cruise ship among the green islands of Lan Hạ Bay" },
      { src: "/tours/vietnam-heritage-luxury/gallery-10.webp", alt: "Boats trading at the Cái Răng floating market" },
      { src: "/tours/vietnam-heritage-luxury/gallery-11.webp", alt: "A visitor walking towards a white mosque in a Cham village near Châu Đốc" },
      { src: "/tours/vietnam-heritage-luxury/gallery-12.webp", alt: "Aerial view of Khem Beach and its turquoise water on Phú Quốc" },
      { src: "/tours/vietnam-heritage-luxury/gallery-13.webp", alt: "Aerial view of Thiên Mụ Pagoda and its grounds beside a lake in Huế" },
      { src: "/tours/vietnam-heritage-luxury/gallery-14.webp", alt: "A bridge crossing a turquoise lagoon below forested mountains on the central coast" },
      { src: "/tours/vietnam-heritage-luxury/gallery-15.webp", alt: "Golden terraced rice fields in the northern mountains, with light breaking through the clouds" },
      { src: "/tours/vietnam-heritage-luxury/gallery-16.webp", alt: "Two young girls in colourful ethnic clothing laughing together in Đồng Văn" },
      { src: "/tours/vietnam-heritage-luxury/gallery-17.webp", alt: "A cable car crossing the sea towards small islands off Phú Quốc" },
      { src: "/tours/vietnam-heritage-luxury/gallery-18.webp", alt: "The Khuê Văn Các pavilion in the Temple of Literature, lit up at night" },
      { src: "/tours/vietnam-heritage-luxury/gallery-19.webp", alt: "A visitor in a conical hat on a viewing platform above green rice fields in An Giang" },
      { src: "/tours/vietnam-heritage-luxury/gallery-20.webp", alt: "An infinity pool at the edge of green rice fields, with mountains on the horizon" },
      { src: "/tours/vietnam-heritage-luxury/gallery-21.webp", alt: "A visitor in a conical hat walking down stone and tile steps between red-roofed buildings" },
    ],

    privateRoute: true,
    hideSeasonality: true,

    journeyParts: [
      { label: "Part 1 · Central coast: Da Nang, Hội An and Huế", from: 1, to: 5 },
      { label: "Part 2 · The north: Hanoi, Sa Pa, Ninh Bình and Hạ Long", from: 6, to: 14 },
      { label: "Part 3 · Saigon, the Mekong Delta and Châu Đốc", from: 15, to: 18 },
      { label: "Part 4 · Phú Quốc", from: 19, to: 21 },
    ],

    selectorMode: 'vehicle-only',
    durationOptions: [
      {
        id:       "21d20n",
        label:    "21D20N private journey",
        price:    null,
        priceVND: null,
        tagline:  "Da Nang, Hội An and Huế (Days 1–5)\n→ Hanoi, Sa Pa, Ninh Bình and Lan Hạ Bay (Days 6–14)\n→ Saigon, the Mekong Delta and Châu Đốc (Days 15–18)\n→ Phú Quốc (Days 19–21).",
        ctaLabel: "Enquire to customise →",
        ctaNote:  "Private departures only · Priced to your dates and hotel level",
        waText:   "Hi Morning Vietnam — I'd like to know more about the 21-day Vietnam Heritage & Premium private journey. Can you help me customise it and share a price?",
      },
    ],

    tripInfo: {
      "21d20n": [
        { icon: "map-pin",         label: "Start / end",   value: "Arrive Da Nang · Day 1\nDepart from Saigon · Day 21" },
        { icon: "users",           label: "Group size",    value: "Private · your own party only" },
        { icon: "car",             label: "Transport",     value: "Private vehicle with driver\nDomestic flights: Huế–Hanoi, Hải Phòng–Saigon, Phú Quốc–Saigon" },
        { icon: "home",            label: "Accommodation", value: "20 nights · 5-star hotels and resorts, boutique stays, one luxury cruise cabin\nAll booked by Morning Vietnam" },
        { icon: "tools-kitchen-2", label: "Meals",         value: "Breakfast daily\nSome lunches, dinners and all cruise meals included, as marked\nRestaurants are recommendations, not included" },
        { icon: "calendar-check",  label: "Duration",      value: "21 days 20 nights" },
        { icon: "trending-up",     label: "Pace",          value: "Relaxed to moderate · mostly sightseeing and short walks\nSeveral long drives, flagged in the itinerary" },
        { icon: "id",              label: "Required",      value: "Passport valid for 6+ months · visa as needed for your nationality" },
      ],
    },

    itinerary: [
      {
        day: 1,
        route: "Da Nang arrival · Non Nuoc Beach · Dragon Bridge",
        modes: [{ type: "drive", label: "Private transfer" }, { type: "walk", label: "Beach and riverside walk" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d1-1.webp", alt: "The Dragon Bridge over the Han River at sunset" },
          { src: "/tours/vietnam-heritage-luxury/d1-2.webp", alt: "Non Nước Beach in Da Nang, with white sand and palm trees along the shore" },
        ],
        title: "Day 1 — Da Nang arrival · Non Nuoc Beach · Dragon Bridge",
        accommodation: "5-star beach resort, Da Nang",
        meals: "No meals included (arrival day)",
        narrative: "Your host meets you at Da Nang airport with a fast-track welcome and drives you to your beach resort. After a late lunch and a rest, you wander along Non Nuoc Beach in the late afternoon. Dinner is a traditional Vietnamese meal at a restaurant we recommend, followed by a gentle evening walk by the Han River and the Dragon Bridge.",
        slots: [
          "Late morning  Airport welcome with fast-track service",
          "Afternoon  Resort check-in and rest · Non Nuoc Beach",
          "Evening  Dinner (recommended restaurant) · Dragon Bridge walk",
        ],
      },
      {
        day: 2,
        route: "Mỹ Sơn · Bay Mau coconut forest · Hội An Ancient Town",
        modes: [{ type: "drive", label: "Private vehicle" }, { type: "boat", label: "Basket boat" }, { type: "walk", label: "Old town walk" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d2-1.webp", alt: "The brick towers of the Mỹ Sơn Cham sanctuary below a green mountain" },
          { src: "/tours/vietnam-heritage-luxury/d2-2.webp", alt: "A visitor between two ancient Cham brick towers at Mỹ Sơn" },
          { src: "/tours/vietnam-heritage-luxury/d2-3.webp", alt: "Guests in bamboo basket boats on the Bay Mau coconut forest waterway" },
          { src: "/tours/vietnam-heritage-luxury/d2-4.webp", alt: "Basket boats winding through the Bay Mau water-coconut palms" },
          { src: "/tours/vietnam-heritage-luxury/d2-5.webp", alt: "Yellow merchant houses along the river in Hội An Ancient Town" },
          { src: "/tours/vietnam-heritage-luxury/d2-6.webp", alt: "A performance of the \"Teh Dar\" show in Hội An, with performers around bamboo poles" },
        ],
        title: "Day 2 — Mỹ Sơn · Bay Mau coconut forest · Hội An Ancient Town",
        accommodation: "5-star beach resort, Da Nang",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "The morning belongs to Mỹ Sơn, the ancient Cham sanctuary in the hills, the first thread of the Cham story you will pick up again in the Mekong. Then a bamboo basket boat through the Bay Mau coconut forest, before the afternoon in Hội An: the Japanese Covered Bridge, the Tân Ký heritage house, bespoke tailoring if you want a piece made, and local art coffee. The evening ends with the \"Teh Dar\" theatre show.",
        slots: [
          "Morning  Mỹ Sơn Sanctuary",
          "Late morning  Bay Mau coconut forest · basket boat",
          "Afternoon  Hội An Ancient Town · Japanese Covered Bridge · Tân Ký House",
          "Evening  \"Teh Dar\" show · dinner (recommended restaurant)",
        ],
      },
      {
        day: 3,
        route: "Bà Nà Hills · Linh Ứng Pagoda · Marble Mountains",
        modes: [{ type: "drive", label: "Private vehicle" }, { type: "walk", label: "Cable car and gardens" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d3-1.webp", alt: "The Golden Bridge held in giant stone hands at Bà Nà Hills" },
          { src: "/tours/vietnam-heritage-luxury/d3-2.webp", alt: "Cable car gondolas rising through the forest towards Bà Nà Hills" },
          { src: "/tours/vietnam-heritage-luxury/d3-3.webp", alt: "The Lady Buddha statue at Linh Ứng Pagoda, with the coast beyond" },
          { src: "/tours/vietnam-heritage-luxury/d3-4.webp", alt: "Sunlight falling into a cave temple in the Marble Mountains" },
        ],
        title: "Day 3 — Bà Nà Hills · Linh Ứng Pagoda · Marble Mountains",
        accommodation: "5-star beach resort, Da Nang",
        meals: "Breakfast and lunch included",
        narrative: "Up the cable car to Bà Nà Hills: the Golden Bridge, the flower gardens of Le Jardin d'Amour, the French Village and the summit, with lunch included on the mountain. After the descent you visit Linh Ứng Pagoda and its giant Guanyin statue, then the caves and pagodas of the Marble Mountains. Dinner at a recommended restaurant.",
        slots: [
          "Morning  Bà Nà Hills cable car · Golden Bridge · gardens",
          "Midday  Lunch on the mountain (included)",
          "Afternoon  Linh Ứng Pagoda · Marble Mountains",
          "Evening  Dinner (recommended restaurant)",
        ],
      },
      {
        day: 4,
        route: "Da Nang → Huế via the Hải Vân Pass",
        modes: [{ type: "drive", label: "Scenic drive, 2.5–3 hrs" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d4-1.webp", alt: "The Hải Vân Pass road curving above the sea" },
          { src: "/tours/vietnam-heritage-luxury/d4-2.webp", alt: "Guests and their host in front of the Imperial City gate in Huế" },
          { src: "/tours/vietnam-heritage-luxury/d4-3.webp", alt: "Schoolgirls in white áo dài cycling past the steps of Thiên Mụ Pagoda" },
          { src: "/tours/vietnam-heritage-luxury/d4-4.webp", alt: "Khải Định Tomb's ornate yellow and red pavilions in Huế" },
          { src: "/tours/vietnam-heritage-luxury/d4-5.webp", alt: "A traditional dragon boat on the Perfume River in the evening" },
          { src: "/tours/vietnam-heritage-luxury/d4-6.webp", alt: "Guests dining on a traditional cruise on the Perfume River" },
        ],
        title: "Day 4 — Da Nang → Huế via the Hải Vân Pass",
        accommodation: "5-star riverside hotel, Huế",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "The road to Huế takes at least two and a half hours, so we make it part of the day: a morning drive over the Hải Vân Pass with stops for the view and at Lăng Cô, then lunch on arrival. In the afternoon you walk through the Imperial City, the old citadel of the Nguyễn emperors, and visit Thiên Mụ Pagoda by the Perfume River.",
        slots: [
          "Morning  Drive over the Hải Vân Pass · Lăng Cô stop",
          "Midday  Arrive in Huế · lunch (recommended restaurant)",
          "Afternoon  Imperial City · Thiên Mụ Pagoda",
          "Evening  Dinner and evening by the Perfume River",
        ],
      },
      {
        day: 5,
        route: "Huế royal tombs · Vọng Cảnh Hill sunset",
        modes: [{ type: "drive", label: "Private vehicle" }, { type: "walk", label: "Tomb complexes" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d5-1.webp", alt: "The gilded interior of Khải Định Tomb" },
          { src: "/tours/vietnam-heritage-luxury/d5-2.webp", alt: "A visitor in a conical hat standing between the stone pillars of Khải Định Tomb" },
          { src: "/tours/vietnam-heritage-luxury/d5-3.webp", alt: "Aerial view of the terraced courtyards of Khải Định Tomb among pine forest" },
          { src: "/tours/vietnam-heritage-luxury/d5-4.webp", alt: "A stone path crossing a lake towards the pavilion of Minh Mạng Tomb" },
          { src: "/tours/vietnam-heritage-luxury/d5-5.webp", alt: "Guests on a curved walkway in a pine forest at sunset" },
          { src: "/tours/vietnam-heritage-luxury/d5-6.webp", alt: "A table of Huế street-food dishes" },
        ],
        title: "Day 5 — Huế royal tombs · Vọng Cảnh Hill sunset",
        accommodation: "5-star riverside hotel, Huế",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "Two royal tombs in one morning: Khải Định, ornate and a little eccentric, and Minh Mạng, calmer and set among lakes and trees. After lunch you visit a contemporary art space, then rest at the hotel. At the end of the day you watch the sun set over the Perfume River from Vọng Cảnh Hill, and have a Huế-style dinner.",
        slots: [
          "Morning  Khải Định Tomb · Minh Mạng Tomb",
          "Midday  Lunch (recommended restaurant)",
          "Afternoon  Contemporary art space · rest",
          "Evening  Vọng Cảnh Hill sunset · Huế-style dinner",
        ],
      },
      {
        day: 6,
        route: "Huế → Hanoi · Temple of Literature",
        modes: [{ type: "drive", label: "Airport transfer" }, { type: "fly", label: "Flight Huế–Hanoi" }, { type: "drive", label: "City transfer" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d6-1.webp", alt: "The Hanoi Flag Tower against a blue sky" },
          { src: "/tours/vietnam-heritage-luxury/d6-2.webp", alt: "The gate of the Temple of Literature in Hanoi" },
          { src: "/tours/vietnam-heritage-luxury/d6-3.webp", alt: "Guests riding an open army jeep through Hanoi, with the Mausoleum behind" },
          { src: "/tours/vietnam-heritage-luxury/d6-4.webp", alt: "A shared table of chả cá, Hanoi's turmeric and dill fish dish" },
        ],
        title: "Day 6 — Huế → Hanoi · Temple of Literature",
        accommodation: "5-star hotel, Hanoi",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "An early start for the flight from Huế to Hanoi. After lunch and hotel check-in you visit the Temple of Literature, Vietnam's first university. Dinner is the city's traditional chả cá at a recommended restaurant, and the evening ends with an open-air night jeep tour of Hanoi.",
        slots: [
          "Early morning  Check-out · transfer to Phú Bài Airport",
          "Morning  Flight to Hanoi · lunch (recommended restaurant)",
          "Afternoon  Hotel check-in · Temple of Literature",
          "Evening  Chả cá dinner · Hanoi night jeep tour",
        ],
      },
      {
        day: 7,
        route: "Hanoi: Mausoleum, Bát Tràng pottery village, West Lake",
        modes: [{ type: "drive", label: "Private vehicle" }, { type: "walk", label: "Sites and village walk" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d7-1.webp", alt: "The Hồ Chí Minh Mausoleum under red flags" },
          { src: "/tours/vietnam-heritage-luxury/d7-2.webp", alt: "A spread of steamed rice rolls and dipping broth" },
          { src: "/tours/vietnam-heritage-luxury/d7-3.webp", alt: "The curved wooden interior of the Bát Tràng ceramics museum" },
          { src: "/tours/vietnam-heritage-luxury/d7-4.webp", alt: "Visitors looking at hand-painted ceramics in Bát Tràng" },
          { src: "/tours/vietnam-heritage-luxury/d7-5.webp", alt: "Guests with a Bát Tràng host over tea" },
          { src: "/tours/vietnam-heritage-luxury/d7-6.webp", alt: "Trấn Quốc Pagoda on its island in West Lake" },
        ],
        title: "Day 7 — Hanoi: Mausoleum, Bát Tràng pottery village, West Lake",
        accommodation: "5-star hotel, Hanoi",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "A morning at the Hồ Chí Minh Mausoleum, Museum and Stilt House, then out to Bát Tràng, the pottery village on the Red River: lunch on steamed rice rolls, a museum visit, a hands-on pottery session and a ride through the village by electric cart. You end the day at Trấn Quốc Pagoda on West Lake, for the sunset and the famous lakeside ice cream.",
        slots: [
          "Morning  Hồ Chí Minh Mausoleum · Museum · Stilt House",
          "Midday  Bát Tràng · steamed rice roll lunch",
          "Afternoon  Pottery museum and workshop · electric cart",
          "Evening  Trấn Quốc Pagoda · West Lake sunset · dinner (recommended restaurant)",
        ],
      },
      {
        day: 8,
        route: "Hanoi → Sa Pa",
        modes: [{ type: "drive", label: "Drive via Lào Cai" }, { type: "walk", label: "Sa Pa night walk" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d8-1.webp", alt: "A cook ladling broth into bowls of Hanoi beef pho" },
          { src: "/tours/vietnam-heritage-luxury/d8-2.webp", alt: "Sa Pa town among low clouds" },
          { src: "/tours/vietnam-heritage-luxury/d8-3.webp", alt: "Terraced fields and mountains around Sa Pa in soft light" },
        ],
        title: "Day 8 — Hanoi → Sa Pa",
        accommodation: "Mountain resort, Sa Pa",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "Out of Hanoi for the mountains: breakfast of Hanoi beef pho, then the drive to Lào Cai and up to Sa Pa, with lunch at a recommended restaurant on the way. After check-in and a few hours of rest, you have dinner of Northwest specialities and finish with an evening stroll through town and past the Stone Church.",
        slots: [
          "Morning  Beef pho breakfast · drive to Lào Cai",
          "Midday  Lunch (recommended restaurant) · drive up to Sa Pa",
          "Afternoon  Resort check-in and rest",
          "Evening  Dinner (recommended restaurant) · Sa Pa Stone Church walk",
        ],
      },
      {
        day: 9,
        route: "Fansipan cable car · optional Red Dao herbal bath",
        modes: [{ type: "drive", label: "Private vehicle" }, { type: "walk", label: "Cable car and summit area" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d9-1.webp", alt: "A Fansipan cable car crossing the misty mountains" },
          { src: "/tours/vietnam-heritage-luxury/d9-2.webp", alt: "The summit station of Fansipan with a funicular and golden sunset light" },
          { src: "/tours/vietnam-heritage-luxury/d9-3.webp", alt: "The summit area of Fansipan above a sea of clouds" },
          { src: "/tours/vietnam-heritage-luxury/d9-4.webp", alt: "A guest in a wooden Red Dao herbal bath overlooking a valley" },
        ],
        title: "Day 9 — Fansipan cable car · optional Red Dao herbal bath",
        accommodation: "Mountain resort, Sa Pa",
        meals: "Breakfast and lunch included",
        narrative: "The cable car lifts you to the summit area of Fansipan, the \"Roof of Indochina\" at 3,143m, with a buffet lunch included. Back at the resort you rest in the afternoon. In the late afternoon, you can add a Red Dao herbal bath at the spa. It is optional: the hot water and increased circulation make it unsuitable for older guests, anyone with high blood pressure or heart conditions, or anyone who is pregnant.",
        slots: [
          "Morning  Fansipan cable car",
          "Midday  Buffet lunch (included)",
          "Afternoon  Rest · optional Red Dao herbal bath (extra)",
          "Evening  Dinner in Sa Pa town (recommended restaurant)",
        ],
      },
      {
        day: 10,
        route: "Sa Pa → Hanoi · optional Long Biên night market tour",
        modes: [{ type: "drive", label: "Drive, about 5–6 hrs" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d10-1.webp", alt: "Hanoi's Old Quarter at dusk" },
          { src: "/tours/vietnam-heritage-luxury/d10-2.webp", alt: "Traders and motorbikes at Long Biên market at night" },
        ],
        title: "Day 10 — Sa Pa → Hanoi · optional Long Biên night market tour",
        accommodation: "5-star hotel, Hanoi",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "A day to come down from the mountains. After breakfast you drive back to Hanoi, about five to six hours with stops, and sleep in the capital so tomorrow's drive to Ninh Bình is short. In the evening you can add an optional night tour of Long Biên market, Hanoi's wholesale fruit and vegetable market, which comes alive after dark. Or keep the evening free for the Old Quarter, a quiet dinner and an early night.",
        slots: [
          "Morning  Check-out · drive to Hanoi",
          "Afternoon  Arrive in Hanoi · lunch on the way (own cost)",
          "Evening  Optional Long Biên night market tour (extra) · or free evening · dinner (recommended restaurant)",
        ],
      },
      {
        day: 11,
        route: "Hanoi → Hà Nam → Ninh Bình · Hang Múa · Hoa Lư Old Town",
        modes: [{ type: "drive", label: "Private vehicle" }, { type: "walk", label: "Hang Múa climb and old town" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d11-1.webp", alt: "A monk in a saffron robe walking up to a pagoda in Hà Nam" },
          { src: "/tours/vietnam-heritage-luxury/d11-2.webp", alt: "A raked-sand garden with stepping stones at a temple" },
          { src: "/tours/vietnam-heritage-luxury/d11-3.webp", alt: "Stone steps climbing the Hang Múa ridge above the Ninh Bình plain" },
          { src: "/tours/vietnam-heritage-luxury/d11-4.webp", alt: "A traveller resting on a wall at Hang Múa, looking over the limestone peaks" },
        ],
        title: "Day 11 — Hanoi → Hà Nam → Ninh Bình · Hang Múa · Hoa Lư Old Town",
        accommodation: "Boutique resort, Ninh Bình",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "You leave Hanoi for Ninh Bình, stopping in Hà Nam for Phủ Lý steamed rice rolls and a visit to Địa Tạng Phi Lai Tự Pagoda. In Ninh Bình you check in at a boutique resort. In the afternoon you climb to the Hang Múa viewpoint for a first look over the limestone peaks and the Ngô Đồng river. In the evening you walk through Hoa Lư Old Town, set where Vietnam's 10th-century capital once stood.",
        slots: [
          "Morning  Drive to Hà Nam · Phủ Lý steamed rice rolls",
          "Midday  Địa Tạng Phi Lai Tự Pagoda",
          "Afternoon  Check in in Ninh Bình · Hang Múa viewpoint",
          "Evening  Hoa Lư Old Town · dinner (recommended restaurant, local goat specialities)",
        ],
      },
      {
        day: 12,
        route: "Tràng An · Bái Đính, Tam Cốc – Bích Động or Cúc Phương",
        modes: [{ type: "boat", label: "Rowing boat" }, { type: "walk", label: "Pagoda, boat or forest walk" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d12-1.webp", alt: "Rowing boats on the Tràng An river between limestone cliffs" },
          { src: "/tours/vietnam-heritage-luxury/d12-2.webp", alt: "A water pavilion and rowing boats at Tràng An" },
          { src: "/tours/vietnam-heritage-luxury/d12-3.webp", alt: "Boats on a river through golden rice fields at Tam Cốc" },
          { src: "/tours/vietnam-heritage-luxury/d12-4.webp", alt: "Hikers on a forest trail in Cúc Phương National Park" },
        ],
        title: "Day 12 — Tràng An · Bái Đính, Tam Cốc – Bích Động or Cúc Phương",
        accommodation: "Boutique resort, Ninh Bình",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "An entire day for the limestone landscape of Ninh Bình. The morning is the Tràng An boat ride through caves and rice-paddy waterways. In the afternoon you choose one of three: Bái Đính, Vietnam's largest pagoda complex; the Tam Cốc – Bích Động boat ride through paddies and caves; or Cúc Phương, a walk in one of the country's oldest forests. Your trip designer helps you pick the one that fits you best.",
        slots: [
          "Morning  Tràng An boat ride",
          "Midday  Lunch (recommended restaurant)",
          "Afternoon  Your choice: Bái Đính pagoda · Tam Cốc – Bích Động · Cúc Phương forest",
          "Evening  Dinner (recommended restaurant)",
        ],
      },
      {
        day: 13,
        route: "Ninh Bình → Hạ Long · overnight luxury cruise on Lan Hạ Bay",
        modes: [{ type: "drive", label: "Drive to Tuần Châu" }, { type: "boat", label: "Speedboat and luxury cruise" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d13-1.webp", alt: "A cruise ship among the green islands of Lan Hạ Bay" },
          { src: "/tours/vietnam-heritage-luxury/d13-2.webp", alt: "Rowing boats passing through a limestone arch on the bay" },
          { src: "/tours/vietnam-heritage-luxury/d13-3.webp", alt: "A family on a cruise sundeck at sunset on Lan Hạ Bay" },
        ],
        title: "Day 13 — Ninh Bình → Hạ Long · overnight luxury cruise on Lan Hạ Bay",
        accommodation: "Luxury cruise, Lan Hạ Bay",
        meals: "All meals on board included",
        narrative: "A morning drive takes you to Tuần Châu Harbour, where a speedboat brings you to your cruise. Lunch is served as you sail through Lan Hạ Bay. In the afternoon you explore the Dark and Bright Cave by bamboo boat, swim in clear water, then join a sunset party on the sundeck, a traditional Vietnamese cooking class and a dinner on board. After dinner you can try night squid fishing, or just stargaze from the bar.",
        slots: [
          "Morning  Drive to Tuần Châu Harbour · speedboat to cruise",
          "Midday  Lunch on board (included)",
          "Afternoon  Dark and Bright Cave by bamboo boat · swimming",
          "Evening  Sunset party · cooking class · dinner (included) · night squid fishing",
        ],
      },
      {
        day: 14,
        route: "Lan Hạ Bay → Hải Phòng → fly to Saigon",
        modes: [{ type: "boat", label: "Cruise" }, { type: "drive", label: "Drive to Hải Phòng" }, { type: "fly", label: "Flight Hải Phòng–Saigon" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d14-1.webp", alt: "Guests practising tai chi on the sundeck of a cruise" },
          { src: "/tours/vietnam-heritage-luxury/d14-2.webp", alt: "Kayaks on emerald water beneath limestone cliffs near Trà Báu" },
          { src: "/tours/vietnam-heritage-luxury/d14-3.webp", alt: "Saigon's skyline and river lit up at night" },
        ],
        title: "Day 14 — Lan Hạ Bay → Hải Phòng → fly to Saigon",
        accommodation: "5-star hotel, Saigon",
        meals: "Breakfast and brunch on board included",
        narrative: "A tai chi session on the sundeck, a light breakfast and a swim in the emerald water at Trà Báu before you pack. After a farewell brunch on board, you disembark and drive to Hải Phòng for a seafood lunch at a recommended restaurant. Then you fly to Saigon, check in at your hotel and have a Cantonese dinner.",
        slots: [
          "Morning  Tai chi · breakfast · Trà Báu swim",
          "Late morning  Brunch on board (included) · disembark",
          "Afternoon  Drive to Hải Phòng · seafood lunch · flight to Saigon",
          "Evening  Hotel check-in · dinner (recommended restaurant)",
        ],
      },
      {
        day: 15,
        route: "Saigon: colonial centre and Chợ Lớn",
        modes: [{ type: "drive", label: "Private vehicle" }, { type: "walk", label: "City walking" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d15-1.webp", alt: "Notre-Dame Cathedral in Saigon, with birds in the sky" },
          { src: "/tours/vietnam-heritage-luxury/d15-2.webp", alt: "The yellow facade of Saigon Central Post Office" },
          { src: "/tours/vietnam-heritage-luxury/d15-3.webp", alt: "Visitors at the entrance of a temple in Chợ Lớn, decorated with red lanterns" },
          { src: "/tours/vietnam-heritage-luxury/d15-4.webp", alt: "Dancers in a traditional performance on a lit stage" },
        ],
        title: "Day 15 — Saigon: colonial centre and Chợ Lớn",
        accommodation: "5-star hotel, Saigon",
        meals: "Breakfast and dinner with culture show included",
        narrative: "A walk through French colonial Saigon: Notre-Dame Cathedral, the Central Post Office and the Saigon Opera House, then Bến Thành Market. After lunch and a rest, you head to Chợ Lớn, the old Chinatown: Thiên Hậu Pagoda, Nghĩa An Assembly Hall and Lương Nhữ Học Lantern Street. The day ends with a traditional culture show and dinner, included.",
        slots: [
          "Morning  Notre-Dame Cathedral · Central Post Office · Bến Thành Market",
          "Midday  Lunch (recommended restaurant) · rest",
          "Afternoon  Chợ Lớn · Thiên Hậu Pagoda · Nghĩa An Assembly Hall · Lantern Street",
          "Evening  Culture show and dinner (included)",
        ],
      },
      {
        day: 16,
        route: "Saigon River speedboat → Củ Chi Tunnels → Cần Thơ",
        modes: [{ type: "boat", label: "Speedboat on the Saigon River" }, { type: "drive", label: "Drive to Cần Thơ, about 3.5 hrs" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d16-1.webp", alt: "A speedboat on a river lined with palms" },
          { src: "/tours/vietnam-heritage-luxury/d16-2.webp", alt: "Guests in life jackets on a speedboat on the Saigon River" },
          { src: "/tours/vietnam-heritage-luxury/d16-3.webp", alt: "A group in front of a wartime aircraft at the Củ Chi Tunnels" },
          { src: "/tours/vietnam-heritage-luxury/d16-4.webp", alt: "A couple beside a tank under a thatched roof at Củ Chi" },
          { src: "/tours/vietnam-heritage-luxury/d16-5.webp", alt: "Vietnamese dishes served at a Cần Thơ restaurant" },
        ],
        title: "Day 16 — Saigon River speedboat → Củ Chi Tunnels → Cần Thơ",
        accommodation: "5-star hotel, Cần Thơ",
        meals: "Breakfast and lunch included",
        narrative: "You leave Saigon by speedboat on the river for the Củ Chi Tunnels: a short film, then the tunnels, bunkers and exhibitions. Lunch is by the river, included. Then back to Saigon by boat, check-out, and the drive south to Cần Thơ in the Mekong Delta, where you check in and have dinner at a recommended restaurant.",
        slots: [
          "Morning  Speedboat to Củ Chi · tunnels and exhibitions",
          "Midday  Riverside lunch (included)",
          "Afternoon  Boat back to Saigon · drive to Cần Thơ",
          "Evening  Hotel check-in · dinner (recommended restaurant)",
        ],
      },
      {
        day: 17,
        route: "Cần Thơ → Cái Răng floating market → Bình Thủy → Trà Sư → Núi Sam",
        modes: [{ type: "boat", label: "Boat on the Cái Răng market" }, { type: "boat", label: "Rowing boat in Trà Sư" }, { type: "drive", label: "Drive to Châu Đốc" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d17-1.webp", alt: "Boats trading at the Cái Răng floating market" },
          { src: "/tours/vietnam-heritage-luxury/d17-2.webp", alt: "A woman cooking noodles on a boat at Cái Răng floating market" },
          { src: "/tours/vietnam-heritage-luxury/d17-3.webp", alt: "A yellow colonial-style ancestral house in Cần Thơ" },
          { src: "/tours/vietnam-heritage-luxury/d17-4.webp", alt: "Rowing boats on a narrow canal in Trà Sư cajuput forest" },
          { src: "/tours/vietnam-heritage-luxury/d17-5.webp", alt: "Storks and cormorants among the trees in Trà Sư" },
        ],
        title: "Day 17 — Cần Thơ → Cái Răng floating market → Bình Thủy → Trà Sư → Núi Sam",
        accommodation: "Boutique resort, Núi Sam (Châu Đốc)",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "An early start from Cần Thơ for the Cái Răng floating market, with breakfast on a boat among the trading boats. You then visit Bình Thủy, a classic Mekong ancestral house, before a lunch at a local restaurant. In the afternoon you drive to Trà Sư cajuput forest and take a rowing boat under the flooded green canopy. The day ends at your resort at the foot of Núi Sam, in Châu Đốc.",
        slots: [
          "Early morning  Cái Răng floating market · breakfast on the boat",
          "Morning  Bình Thủy ancestral house",
          "Midday  Lunch at a local restaurant (own cost)",
          "Afternoon  Drive to An Giang · Trà Sư cajuput forest by rowing boat",
          "Evening  Check in at Núi Sam · dinner (recommended restaurant)",
        ],
      },
      {
        day: 18,
        route: "Châu Đốc: Cham villages, mosque, Khmer pagodas, palmyra sunset",
        modes: [{ type: "drive", label: "Private vehicle" }, { type: "walk", label: "Village and stilt-house walk" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d18-1.webp", alt: "A market street in a Cham village with women in headscarves" },
          { src: "/tours/vietnam-heritage-luxury/d18-2.webp", alt: "A visitor walking towards a white mosque with a cemetery beside it" },
          { src: "/tours/vietnam-heritage-luxury/d18-3.webp", alt: "Aerial view of a Khmer pagoda complex with golden roofs in An Giang" },
          { src: "/tours/vietnam-heritage-luxury/d18-4.webp", alt: "Children walking beside palmyra palms and green fields" },
        ],
        title: "Day 18 — Châu Đốc: Cham villages, mosque, Khmer pagodas, palmyra sunset",
        accommodation: "Boutique resort, Núi Sam (Châu Đốc)",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "A day for the two minority cultures of An Giang. In the morning you return to the centre of Châu Đốc and visit the Cham villages of Châu Phong and Đa Phước. Your guide takes you deep into the stilt-house quarter, where marks on the house posts show the water level of each flood season. You then visit the Jamiul Azhar Mosque. After lunch you turn to the Khmer side, with the Tà Pạ and Kon Kas pagodas, and finish at the palmyra palm fields of Vĩnh Trung for the sunset. Then back to Núi Sam for the night.",
        slots: [
          "Morning  Châu Đốc · Cham villages of Châu Phong and Đa Phước · stilt houses and flood-level marks",
          "Late morning  Jamiul Azhar Mosque",
          "Midday  Lunch (recommended restaurant)",
          "Afternoon  Tà Pạ and Kon Kas pagodas",
          "Evening  Sunset at the palmyra fields of Vĩnh Trung · back to Núi Sam · dinner (recommended restaurant)",
        ],
      },
      {
        day: 19,
        route: "Núi Sam → Hà Tiên → Phú Quốc by high-speed ferry",
        modes: [{ type: "drive", label: "Drive to Hà Tiên" }, { type: "boat", label: "High-speed ferry" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d19-1.webp", alt: "A high-speed ferry crossing blue water to Phú Quốc" },
          { src: "/tours/vietnam-heritage-luxury/d19-2.webp", alt: "A seaside promenade on Phú Quốc at sunset" },
          { src: "/tours/vietnam-heritage-luxury/d19-3.webp", alt: "Fireworks over a waterfront on Phú Quốc at night" },
        ],
        title: "Day 19 — Núi Sam → Hà Tiên → Phú Quốc by high-speed ferry",
        accommodation: "5-star beach resort, Phú Quốc",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "After breakfast and check-out at Núi Sam you drive to Hà Tiên pier and take the high-speed ferry to Phú Quốc Island. After a late lunch at the resort, a nap and some beach time, you watch the sunset at Sunset Town, have dinner at a seaside restaurant, and finish with a night show.",
        slots: [
          "Morning  Check-out · drive to Hà Tiên pier",
          "Midday  High-speed ferry to Phú Quốc · late lunch",
          "Afternoon  Resort check-in and rest",
          "Evening  Sunset Town · dinner (recommended restaurant) · night show",
        ],
      },
      {
        day: 20,
        route: "Phú Quốc: pearls, history and the beach",
        modes: [{ type: "drive", label: "Private vehicle" }, { type: "walk", label: "Beach and sites" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d20-1.webp", alt: "A guarded path between barbed-wire fences at the Phú Quốc Prison" },
          { src: "/tours/vietnam-heritage-luxury/d20-2.webp", alt: "Freshly harvested pearls of different colours on a tray" },
          { src: "/tours/vietnam-heritage-luxury/d20-3.webp", alt: "Aerial view of Khem Beach and its turquoise water" },
        ],
        title: "Day 20 — Phú Quốc: pearls, history and the beach",
        accommodation: "5-star beach resort, Phú Quốc",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "A relaxed island day. In the morning you visit the Ngọc Hiền pearl farm to see how pearls are cultured, then try the island's signature stirred noodles for lunch. After a rest, you visit the Phú Quốc Prison, a historic site, and swim at the white sands of Khem Beach. Dinner is on the beach.",
        slots: [
          "Morning  Ngọc Hiền pearl farm",
          "Midday  Local noodles lunch · rest at the resort",
          "Afternoon  Phú Quốc Prison · Khem Beach",
          "Evening  Beachfront dinner (recommended restaurant)",
        ],
      },
      {
        day: 21,
        route: "Phú Quốc → Saigon · departure",
        modes: [{ type: "fly", label: "Flight Phú Quốc–Saigon" }],
        images: [
          { src: "/tours/vietnam-heritage-luxury/d21-1.webp", alt: "The terminal of Tân Sơn Nhất International Airport" },
        ],
        title: "Day 21 — Phú Quốc → Saigon · departure",
        accommodation: "—",
        meals: "Breakfast included · other meals at your own cost",
        narrative: "Breakfast at the resort, check-out and a transfer to Phú Quốc Airport for the flight to Saigon, where you connect to your onward flight home. International flights are not included in the tour price.",
        slots: [
          "Morning  Breakfast · check-out · airport transfer",
          "Midday  Flight to Saigon",
          "Afternoon  Onward international flight (not included)",
        ],
      },
    ],

    pitch: {
      headline: "One country, top to bottom, at your own pace.",
      bullets: [
        "Three regions in one trip: the imperial and coastal centre, the mountains and bays of the north, and the rivers and islands of the south",
        "Designed around you: swap, add or drop days with a trip designer before you travel, and keep the rest",
        "No logistics to manage: hotels, flights, transfers and boat trips are all arranged and booked by us",
      ],
      closingLine: "Twenty-one days. One private journey. Vietnam, from end to end.",
    },

    storytelling: {
      headline: "Three Vietnams, one slow journey.",
      paragraphs: [
        "The north is where Vietnam remembers itself. Hanoi and the Red River plain hold the oldest layers of the country: the Temple of Literature and its scholar-officials, the ceramic kilns of Bát Tràng, the 10th-century capital at Hoa Lư among the limestone towers of Ninh Bình. Here the culture is the village, the ancestral altar and the craft passed from one generation to the next. It is not a backdrop to photograph. Further up, in the mountains around Sa Pa, a second north begins: Red Dao and H'Mông communities whose clothing, medicine and farming follow the terraces they live on. We keep the north slow on purpose. You handle the clay at Bát Tràng, you eat where Hanoi eats, and you meet the mountain people in a place where they live, not where a coach park happens to be.",
        "The centre is a coast of crossings, and the Hải Vân Pass is where it is easiest to feel that. For centuries it sat between two worlds: Đại Việt to the north, and Champa, a Hindu-influenced kingdom of brick towers and sea trade, to the south. At Mỹ Sơn you read what that older kingdom left behind. Hội An was a trading port where Japanese, Chinese and Vietnamese merchants shared one street, and Huế was the seat of the last imperial dynasty, whose tombs, rituals and cuisine still set a different tone from the rest of the country. This part of the journey is about layers rather than landmarks: courtly Huế beside the market-and-lantern world of Hội An, beside a Cham past most itineraries pass over.",
        "The south is Vietnam at its most mixed and its most generous. Saigon is shaped by French boulevards and by Chợ Lớn, the old Chinese quarter with its assembly halls and temples. Beyond it the Mekong Delta is a country of water, where markets float, houses stand on stilts and a day starts before dawn. The delta is also where several peoples share the same land. Around Châu Đốc, Cham families, most of them Muslim, live in stilt houses whose posts are marked with each year's flood. A short drive away, Khmer communities gather at their pagodas and watch the sun set over palmyra palms. This is the culture we most want you to see in the south: not one tradition, but several living side by side. The trip ends on Phú Quốc, the island at the far corner of the country, where you finally slow down.",
      ],
      pullImage: "/tours/vietnam-heritage-luxury/storytelling.webp",
    },

    // DRAFT — our estimate for a north-to-south route; please confirm.
    seasonality: {
      intro: "A trip this long crosses several climates, so no month is perfect everywhere. Late autumn to spring is the most balanced window; the rest of the year works with a tweaked route.",
      months: [
        { name: "Jan", level: "good" }, { name: "Feb", level: "good" }, { name: "Mar", level: "best" },
        { name: "Apr", level: "best" }, { name: "May", level: "good" }, { name: "Jun", level: "wet"  },
        { name: "Jul", level: "wet"  }, { name: "Aug", level: "wet"  }, { name: "Sep", level: "good" },
        { name: "Oct", level: "good" }, { name: "Nov", level: "good" }, { name: "Dec", level: "good" },
      ],
      notes: [
        { title: "Spring (Mar – Apr)", desc: "Warm, mostly dry, good visibility on the coast and in the north. The most reliable overall window." },
        { title: "Autumn (Sep – Nov)", desc: "Mountains and bays are clear in the north, but the central coast can see storms and heavy rain in October and November. We reorder days when that matters." },
        { title: "Winter (Dec – Feb)", desc: "Cool and sometimes grey in Hanoi, Sa Pa and Ninh Bình; warm and dry in the south and on Phú Quốc." },
        { title: "Summer (Jun – Aug)", desc: "Hot and humid, with typhoon risk on the coast and in Hạ Long. The Mekong is at its greenest. We plan around the weather and suggest alternatives when needed." },
      ],
    },

    welcomePack: {
      ...DEFAULT_WELCOME_PACK,
      intro: "Your host meets you at Da Nang with a Morning Vietnam pack, chosen for a long trip across several climates.",
      items: DEFAULT_WELCOME_PACK.items.filter((i) => !i.name.startsWith("Brocade")),
    },

    unlockChallenge: null,

    faqs: [
      { q: "Is this a private tour?", a: "Yes, private only. The vehicle, host and itinerary are yours alone, and we adjust the plan to your pace and interests before you travel." },
      { q: "How much does it cost?", a: "The price depends on your dates, party size and hotel level, so we do not publish it. Tell us who is travelling and when, and we will send a tailored quote." },
      { q: "Can the itinerary be customised?", a: "Yes. Days can be swapped, extended or removed. The itinerary shown is a starting point, not a fixed route." },
      { q: "Who books the hotels and flights?", a: "We do. Morning Vietnam books all hotels and the domestic flights in the itinerary, so you have a single point of contact for the whole trip." },
      { q: "What level of hotels?", a: "A mix of 5-star hotels and resorts and boutique stays, plus a luxury cruise cabin on Lan Hạ Bay. We confirm the exact properties with you when you book." },
      { q: "Are meals included?", a: "Breakfast is included every day, along with the lunches and dinners marked in the itinerary and all meals on the cruise. For other meals we recommend restaurants, but they are not included in the price." },
      { q: "What is the Red Dao herbal bath, and is it for everyone?", a: "It is an optional spa experience in Sa Pa. The water is hot and the bath boosts circulation, so we do not recommend it for older guests, anyone with high blood pressure or heart conditions, or pregnant guests. If you are unsure, ask your doctor first." },
      { q: "Is it suitable for older travellers?", a: "Yes. The programme is mostly sightseeing with short walks, in a private vehicle. Several days involve long drives, which we flag in the itinerary." },
      { q: "Are international flights included?", a: "No. You arrive in Da Nang and depart from Saigon (Ho Chi Minh City). We are happy to advise on routing." },
      { q: "Is travel insurance included?", a: "Yes. Travel insurance is included in every Morning Vietnam tour." },
      { q: "When do I pay?", a: "Enquire first. We confirm the plan and the quote, then agree the payment schedule with you." },
    ],
  },

];

export function getTourBySlug(slug: string) {
  return tours.find((t) => t.slug === slug);
}
