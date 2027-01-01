import { PRODUCTION_ORIGIN } from "../utils.js";

export default function registerLpps(app, { db }) {
  const publicEvents = db.prepare(`
    SELECT COALESCE(lpps_id, id) AS publisherUniqueId, name,
      event_date || 'T' || start_time || ':00' AS startDate,
      event_date || 'T' || end_time || ':00' AS endDate
    FROM events
    WHERE gallery_visible = 1
    ORDER BY event_date, start_time, id
  `);

  app.get("/lpps.json", (req, res) => {
    const events = publicEvents.all().map((event) => ({
      apiVersion: 2,
      apiType: "Event",
      ...event,
      url: PRODUCTION_ORIGIN,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: 1, // In person
      sleeping: 1, // Day event
      agePolicy: 4, // 16+
      foodPolicy: 10, // Bring your own; snacks provided
      description:
        "Bring your PC and join us in Highworth for a day of games and good company. " +
        "Come solo or bring your squad. Our community votes on what we play, from old favourites to the occasional wildcard. " +
        "Entry is free for ages 16+. No booking needed, just turn up. Places are first come, first served.",
    }));

    res.json({
      $schema: "https://raw.githubusercontent.com/jamesread/lan-party-publishing-standard/main/lan-party-publishing-standard-v2.schema",
      organisation: {
        apiVersion: 2,
        apiType: "Organisation",
        publisherUniqueId: "gamers-unite-lan",
        name: "Gamers Unite! LAN",
        websiteUrl: PRODUCTION_ORIGIN,
        discordInviteUrl: "https://discord.gg/2akPpZD73v",
        image: `${PRODUCTION_ORIGIN}/assets/Logo.png`,
        venues: [
          {
            apiVersion: 2,
            apiType: "Venue",
            publisherUniqueId: "highworth-community-centre",
            name: "Highworth Community Centre",
            countryCode: "GB",
            gpsLatitude: 51.6366653,
            gpsLongitude: -1.7053387,
            events,
          },
        ],
      },
    });
  });
}
