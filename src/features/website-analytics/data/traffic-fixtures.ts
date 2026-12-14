export const acquisitionChannels = ["Organic search", "Direct", "Email", "Referrals", "Partner mentions"] as const;
export type AcquisitionChannel = (typeof acquisitionChannels)[number];

export const visitorLocations = [
  { name: "Northport", region: "Alder Coast" },
  { name: "Larkspur", region: "West Reach" },
  { name: "Meridian Bay", region: "South District" },
  { name: "Pinehaven", region: "North District" },
  { name: "Stonebridge", region: "East Reach" },
] as const;

export const websitePages = [
  { title: "Studio home", path: "/" },
  { title: "Field guides", path: "/field-guides" },
  { title: "Quiet systems", path: "/journal/quiet-systems" },
  { title: "Operations toolkit", path: "/studio/operations-toolkit" },
  { title: "About the studio", path: "/about" },
  { title: "Start a project", path: "/contact" },
] as const;

export type TrafficDay = {
  date: string;
  activeUsers: number;
  sessions: number;
  pageViews: number;
  engagedSessions: number;
  channels: Record<AcquisitionChannel, number>;
  locations: Array<{ name: string; region: string; activeUsers: number }>;
  pages: Array<{ title: string; path: string; pageViews: number }>;
};

function allocate(total: number, weights: readonly number[]) {
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  const allocations = weights.map((weight) => Math.floor((total * weight) / weightTotal));
  let remainder = total - allocations.reduce((sum, value) => sum + value, 0);
  let cursor = 0;

  while (remainder > 0) {
    allocations[cursor % allocations.length] += 1;
    cursor += 1;
    remainder -= 1;
  }

  return allocations;
}

function fixtureDate(index: number) {
  const start = Date.UTC(2026, 7, 30);
  return new Date(start + index * 86_400_000).toISOString().slice(0, 10);
}

function createTrafficDay(index: number): TrafficDay {
  const weekday = index % 7;
  const weekdayFactor = [0.76, 1.04, 1.09, 1.12, 1.16, 1.02, 0.82][weekday];
  const baseline = 158 + index * 1.15 + ((index * 17) % 29) - 10;
  const activeUsers = Math.round(baseline * weekdayFactor);
  const sessions = activeUsers + Math.round(activeUsers * (0.34 + (index % 4) * 0.018));
  const pageViews = sessions * 2 + ((index * 19) % 83);
  const engagementRate = 0.57 + (index % 6) * 0.014 + (weekday === 3 ? 0.018 : 0);
  const engagedSessions = Math.min(sessions, Math.round(sessions * engagementRate));

  const channelValues = allocate(sessions, [
    0.37 + (index % 5) * 0.004,
    0.3 - (index % 3) * 0.003,
    0.14 + (index % 4) * 0.002,
    0.11,
    0.08,
  ]);
  const locationValues = allocate(activeUsers, [0.34, 0.23 + (index % 4) * 0.003, 0.18, 0.15, 0.1]);
  const pageValues = allocate(pageViews, [0.3, 0.2, 0.16 + (index % 3) * 0.003, 0.14, 0.11, 0.09]);

  return {
    date: fixtureDate(index),
    activeUsers,
    sessions,
    pageViews,
    engagedSessions,
    channels: Object.fromEntries(acquisitionChannels.map((channel, channelIndex) => [channel, channelValues[channelIndex]])) as Record<AcquisitionChannel, number>,
    locations: visitorLocations.map((location, locationIndex) => ({ ...location, activeUsers: locationValues[locationIndex] })),
    pages: websitePages.map((page, pageIndex) => ({ ...page, pageViews: pageValues[pageIndex] })),
  };
}

export const syntheticTrafficDays: readonly TrafficDay[] = Array.from({ length: 60 }, (_, index) => createTrafficDay(index));

