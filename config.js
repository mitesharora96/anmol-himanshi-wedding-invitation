/* ==========================================================================
   config.js — EVERYTHING you need to edit lives in this one object.
   Names, date, venue, text, colours and media paths.
   All text is shown as plain text (never as HTML).

   THIS FILE CURRENTLY HOLDS CLEARLY LABELLED SAMPLE DATA (isDemo: true).
   Replace the sample values with your own, then set isDemo to false.
   ========================================================================== */
window.INVITE_CONFIG = {

  /* Shows a small "sample data" label on the cover and last page. Set to false for real use. */
  isDemo: false,

  /* "wedding" or "birthday". Chooses the opening lines (see labels.hero). */
  eventType: "wedding",

  /* Language code for dates/numbers (e.g. "en", "hi", "ar") and text direction ("ltr" or "rtl"). */
  lang: "en",
  direction: "ltr",

  /* One or two names. Two names are joined by `nameJoiner`. */
  names: ["Anmol", "Himanshi"],
  nameJoiner: "&",

  /* ---------------------------------------------------------------- EVENT */
  event: {
    /* Local calendar date and start time AT THE VENUE (24-hour "HH:MM"). */
    date: "2027-01-26",
    time: "19:00",
    /* IANA time zone of the venue, e.g. "Asia/Kolkata", "Europe/London", "America/New_York".
       The countdown on the last page is computed from this, wherever the guest is. */
    timeZone: "Asia/Kolkata",
    /* Length of the event in minutes. After it ends the countdown shows a thank-you line. */
    durationMinutes: 240
  },

  /* ---------------------------------------------------------------- VENUE */
  venue: {
    name: "Brightland Resort & Spa",
    address: "Kates Point Road, Mahabaleshwar",
    /* BEST: paste the share link of the exact place from Google Maps (Share > Copy link).
       "Get directions" opens this link as-is. */
    mapUrl: "https://maps.app.goo.gl/aYaGc9R2fCNZA5At9?g_st=iw",
    /* Optional exact coordinates, used only when mapUrl is empty, e.g. lat: 19.0760, lng: 72.8777.
       Leave as null to fall back to a search on the name + address. */
    lat: null,
    lng: null
  },

  /* ---------------------------------------------------------------- MEDIA */
  media: {
    /* The couple on the stage. "" = the built-in illustrated couple.
       Or point to your own transparent PNG/WebP image, or a looping .mp4/.webm with a transparent
       or dark background, e.g. "assets/couple.png". */
    couple: "assets/couple.png",
    /* Page 2 "Meet the Bride & Groom": your own photograph, shown as it is (not edited). */
    couplePhoto: "assets/couple-photo.jpeg",
    /* Background music. "" = the built-in soft instrumental that is generated live in the browser
       (original, so it carries no copyright). Or point to your own licensed file, e.g. "assets/music.mp3". */
    
    music: "assets/Mast-Magan-Instrumental-Tone-Ringtone.mp3",
    /* Loudness 0 to 1. */
    musicVolume: 0.5
  },

  /* ------------------------------------------------------------ LETTER (page 2) */
  letter: {
    greeting: "Dear family and friends,",
    paragraphs: [
      "With full hearts, we invite you to share in the beginning of our life together.",
      "Your company, your blessings and your laughter are what will make the evening truly ours. We would be so happy to have you beside us."
    ],
    /* The names are added automatically after this line. */
    signoff: "With love"
  },

  /* --------------------------------------------------------- SCHEDULE (page 4)
     Entries missing a time or a title are skipped. They appear one by one, top to bottom. */
  schedule: [
    { time: "25th Jan, 2027 1:30 PM",  title: "Shaadi Ki Mauj",  description: "A lively concert filled with Sindhi Mauj" },
    { time: "25th Jan, 2027 6:30 PM",  title: "Shaam Shandar",  description: "Sangeet and Ring Ceremony" },
    { time: "26th Jan, 2027 12:30 PM",  title: "Mukut Bandhan & Baraat",   description: "" },
    { time: "26th Jan, 2027 5:00 PM", title: "The Sunset Vows", description: "Sundowner Wedding & Pheras" }
  ],

  /* --------------------------------------------------------- CLOSING (page 6) */
  closing: {
    heading: "Until then",
    text: "We cannot wait to celebrate with you.",
    signoff: "With love"
  },

  /* Calendar card: first day of the week. 0 = Sunday, 1 = Monday. */
  calendar: { weekStart: 0 },

  /* --------------------------------------------------------------- COLOURS
     Ruby theme only. deep / velvet are the curtain and page colours.
     ruby = glow and highlights, gold = fine lines and sparkles, ivory = text, paper = letter and calendar. */
  colors: {
    deep: "#260407",
    velvet: "#3A0805",
    ruby: "#8f1426",
    gold: "#d9b47c",
    ivory: "#f7eee6",
    ivoryMuted: "#e3cfc4",
    paper: "#f7eee6",
    ink: "#2b0b12",
    inkMuted: "#6b4a50",
    paperAccent: "#8f1426"
  },

  /* ---------------------------------------------------------------- TEXT
     Every visible label. Translate these for another language. */
  labels: {
    pageTitle: "Invitation",
    hero: {
      wedding:  { eyebrow: "Together with their families", invite: "invite you to celebrate their wedding" },
      birthday: { eyebrow: "Please join us to celebrate",  invite: "" }
    },
    demoBadge: "",
    openInvitation: "Tap to open",
    scroll: "Scroll",
    scrollAria: "Scroll to the next page",
    curtainsAria: "Closed stage curtains",
    coupleAlt: "A couple in a dance pose, lit by a ruby spotlight",
    letterEnvelopeAria: "A letter coming out of an envelope",
    meetHeading: "Meet the Bride & Groom",
    meetPhotoAlt: "The bride and groom",
    dateEyebrow: "Save the date",
    calendarAria: "Calendar for {month}",
    eventDay: "The day of the celebration",
    scheduleEyebrow: "The day, hour by hour",
    scheduleHeading: "Schedule",
    venueEyebrow: "Where",
    venueHeading: "Venue",
    getDirections: "Get directions",
    countdownDays: "days",
    countdownHours: "hours",
    countdownMinutes: "minutes",
    countdownToday: "Today is the day. The celebration is happening now.",
    countdownPast: "Thank you for celebrating with us.",
    music: "Music",
    musicError: "Music could not be played on this device."
  }
};
