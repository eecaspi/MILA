/**
 * Central site settings. Every page, the header, footer and metadata read from
 * this object, so brand and copy changes happen here.
 */
export const siteConfig = {
  brand: {
    /** Official brand name — always shown in Hebrew. */
    name: "ליקי",
    /** Latin name for places that need it (URLs, app stores, English contexts). */
    nameEn: "Liky",
    /** Official slogan — must be written exactly like this. */
    slogan: "יש לי קישור בשבילך.",
    tagline: "ההטבות, המבצעים וההמלצות הכי שוות – במקום אחד, במיוחד בשבילך.",
    description:
      "ליקי – החברה שתמיד יודעת איפה יש משהו שווה: מבצעים, הטבות, עסקים מומלצים וקהילה בוואטסאפ.",
  },
  locale: {
    lang: "he",
    dir: "rtl",
    currency: "ILS",
    region: "IL",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    email: "liky.club@gmail.com",
  },
  /**
   * Details the legal pages (/terms, /privacy, /accessibility) read.
   * TEMPORARY placeholders until the operator's real details are known: set them here
   * and every page updates. While `draft` is true each legal page shows a "טיוטה" notice.
   */
  legal: {
    draft: false as boolean,
    operatorName: "אסתר תחיה סוכנות ודיגיטל בע״מ",
    /** Company registration number (ח.פ.). */
    companyId: "516941044",
    contactEmail: "liky.club@gmail.com",
    /** Postal address of the database holder; shown in the privacy policy only when set. */
    address: "שבט דן 12" as string | null,
    /** Where Supabase and Vercel store the data (e.g. "Frankfurt, Germany"); shown only when set. */
    dataRegion: null as string | null,
    /** Bump when terms/privacy text changes materially; stored with each sign-up consent. */
    termsVersion: "2026-12-06",
    lastUpdated: "6 בדצמבר 2026",
    accessibilityCoordinator: "אסתי כספי",
    accessibilityPhone: "058-4949596",
  },
  /**
   * Search-engine visibility. Keep false during early access: Google and others are told not to
   * list the site. Set to true on launch day (robots.txt, the sitemap and the page tags all follow).
   */
  searchIndexing: false as boolean,
  nav: [
    { href: "/", label: "ראשי" },
    { href: "/deals", label: "ליקי מצאה לך" },
    { href: "/businesses", label: "העסקים שלנו" },
    { href: "/favorites", label: "המועדפים שלי" },
    { href: "/about", label: "קצת עלינו" },
  ],
  community: {
    /**
     * WhatsApp community/group invite link. Leave null until the groups are open:
     * the site then shows a "coming soon" state instead of a dead link.
     */
    whatsappUrl: "https://chat.whatsapp.com/BBFGt3YP5BN0qYzwjfP72p" as string | null,
  },
  features: {
    /**
     * Whether the site is open to the public. While false, only signed-in admins see
     * the site; everyone else gets the "coming soon" page (a few pages stay open: login,
     * business contracts, legal pages). Set to true at launch.
     */
    publicSite: false as boolean,
    /**
     * Showcase stage: offers show their benefit (e.g. "20% הנחה") but never the
     * coupon code. Codes stay in the database for later and are stripped from
     * page data while this is false.
     */
    showCouponCodes: false as boolean,
    /**
     * Public member sign-up. Off while the club is being built: visitors see
     * "מועדון הלקוחות · בעבודה" and only the team signs in (accounts are created
     * by an admin). The sign-up action refuses on the server while this is false.
     */
    memberSignup: false as boolean,
    /**
     * Personal one-day coupon codes: a signed-in member can claim a code on an offer
     * (max 3 live codes, each valid 24 hours). The public codes above stay hidden.
     */
    personalCodes: true as boolean,
    /** Flip on as they are built. */
    communityRecommendations: false,
    affiliateProgram: false,
    /**
     * Whether points are actually earned is NOT set here: it is the
     * rewards_program switch in the database, controlled from /admin/rewards.
     */
    rewardsMarketplace: false,
    membershipTiers: false,
    challenges: false,
    /** The ליקי AI character. Until true, a branded placeholder is shown. */
    aiCharacter: false,
    /** Raffles, prize wheels, surprise draws. Must stay false until legal review. */
    gamesOfChance: false,
  },
} as const;

export type SiteConfig = typeof siteConfig;
