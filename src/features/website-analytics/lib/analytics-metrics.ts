import {
  acquisitionChannels,
  syntheticTrafficDays,
  visitorLocations,
  websitePages,
  type AcquisitionChannel,
  type TrafficDay,
} from "../data/traffic-fixtures.ts";

export type AnalyticsPeriod = 7 | 30 | 60;

export type AnalyticsSummary = {
  activeUserDays: number;
  sessions: number;
  pageViews: number;
  engagedSessions: number;
  engagementRate: number;
};

export type AnalyticsReport = {
  period: AnalyticsPeriod;
  days: readonly TrafficDay[];
  previousDays: readonly TrafficDay[] | null;
  summary: AnalyticsSummary;
  previousSummary: AnalyticsSummary | null;
  channels: Array<{ channel: AcquisitionChannel; sessions: number; share: number }>;
  locations: Array<{ name: string; region: string; activeUserDays: number; share: number }>;
  pages: Array<{ title: string; path: string; pageViews: number; share: number }>;
};

function total(days: readonly TrafficDay[], field: "activeUsers" | "sessions" | "pageViews" | "engagedSessions") {
  return days.reduce((sum, day) => sum + day[field], 0);
}

export function summarizeTraffic(days: readonly TrafficDay[]): AnalyticsSummary {
  const activeUserDays = total(days, "activeUsers");
  const sessions = total(days, "sessions");
  const pageViews = total(days, "pageViews");
  const engagedSessions = total(days, "engagedSessions");

  return {
    activeUserDays,
    sessions,
    pageViews,
    engagedSessions,
    engagementRate: sessions === 0 ? 0 : (engagedSessions / sessions) * 100,
  };
}

export function buildAnalyticsReport(period: AnalyticsPeriod): AnalyticsReport {
  const currentStart = syntheticTrafficDays.length - period;
  const days = syntheticTrafficDays.slice(currentStart);
  const previousStart = currentStart - period;
  const previousDays = previousStart >= 0 ? syntheticTrafficDays.slice(previousStart, currentStart) : null;
  const summary = summarizeTraffic(days);

  const channelTotals = Object.fromEntries(acquisitionChannels.map((channel) => [channel, 0])) as Record<AcquisitionChannel, number>;
  const locationTotals = new Map<string, number>();
  visitorLocations.forEach((location) => {
    locationTotals.set(`${location.name}|${location.region}`, 0);
  });
  const pageTotals = new Map<string, number>();
  websitePages.forEach((page) => {
    pageTotals.set(page.path, 0);
  });

  days.forEach((day) => {
    acquisitionChannels.forEach((channel) => {
      channelTotals[channel] += day.channels[channel];
    });
    day.locations.forEach((location) => {
      const key = `${location.name}|${location.region}`;
      locationTotals.set(key, (locationTotals.get(key) ?? 0) + location.activeUsers);
    });
    day.pages.forEach((page) => {
      pageTotals.set(page.path, (pageTotals.get(page.path) ?? 0) + page.pageViews);
    });
  });

  return {
    period,
    days,
    previousDays,
    summary,
    previousSummary: previousDays ? summarizeTraffic(previousDays) : null,
    channels: acquisitionChannels
      .map((channel) => ({
        channel,
        sessions: channelTotals[channel],
        share: summary.sessions === 0 ? 0 : (channelTotals[channel] / summary.sessions) * 100,
      }))
      .sort((left, right) => right.sessions - left.sessions),
    locations: visitorLocations
      .map((location) => {
        const activeUserDays = locationTotals.get(`${location.name}|${location.region}`) ?? 0;
        return {
          ...location,
          activeUserDays,
          share: summary.activeUserDays === 0 ? 0 : (activeUserDays / summary.activeUserDays) * 100,
        };
      })
      .sort((left, right) => right.activeUserDays - left.activeUserDays),
    pages: websitePages
      .map((page) => {
        const pageViews = pageTotals.get(page.path) ?? 0;
        return {
          ...page,
          pageViews,
          share: summary.pageViews === 0 ? 0 : (pageViews / summary.pageViews) * 100,
        };
      })
      .sort((left, right) => right.pageViews - left.pageViews),
  };
}

export function percentageChange(current: number, previous: number) {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function formatCount(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
}

export function formatDate(value: string, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

