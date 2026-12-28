import { siteConfig } from "@/config/site";

export const CONTRACT_VERSION = "2026-12-v12";

/** Values the team sets per business when it creates a contract link. */
export interface ContractTerms {
  commissionPercent: number;
  /** Free-text commission (e.g. a fixed monthly amount). When set it replaces the percentage. */
  commissionText?: string;
  vat: "without" | "with";
  paymentDays: number;
  reportPeriod: "monthly" | "biweekly";
  noticeDays: number;
  term: string;
  exposure: string;
  courtCity: string;
}

/** Details the business fills in on the contract page (Appendix A). */
export interface ContractFields {
  legalName: string;
  companyId: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  places: string;
  offer: string;
  specialBenefit: string;
  validityFrom: string;
  validityTo: string;
  validity: string;
  restrictions: string;
  redemption: string;
}

export const FIELD_LABELS: Record<keyof ContractFields, string> = {
  legalName: "שם עסק / מותג",
  companyId: "שם משפטי ומספר ח.פ. / ע.מ.",
  contactName: "איש קשר",
  contactPhone: "טלפון",
  contactEmail: "מייל",
  places: "כתובת אתר או סניפים למימוש",
  offer: "הקופון הראשון שלך, שיעמוד לשלושת החודשים של ההסכם (למשל: 20% הנחה על ...)",
  specialBenefit: "ההטבה המיוחדת החודשית, אם כבר ידועה (לא חובה, אפשר להשלים בהמשך)",
  validityFrom: "תוקף הקופון: מתאריך",
  validityTo: "תוקף הקופון: עד תאריך",
  validity: "תוקף ההטבה (מתאריך עד תאריך)",
  restrictions: "על אילו פריטים חל הקופון, ומה לא כלול (אם על הכול, לכתוב: על כל המוצרים)",
  redemption: "איפה ואיך מממשים: באתר, בחנויות או בשניהם (ואם בחנויות, באילו), וקוד או קישור",
};

/** What the business fills in today. Older signed contracts also hold the legacy keys. */
export const FORM_KEYS: (keyof ContractFields)[] = [
  "legalName",
  "companyId",
  "contactName",
  "contactPhone",
  "contactEmail",
  "offer",
  "restrictions",
  "redemption",
  "validityFrom",
  "validityTo",
  "specialBenefit",
];

export const OPTIONAL_KEYS: (keyof ContractFields)[] = ["specialBenefit"];
export const REQUIRED_KEYS = FORM_KEYS.filter((k) => !OPTIONAL_KEYS.includes(k));

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(v: string): boolean {
  return ISO_DATE.test(v) && !Number.isNaN(Date.parse(v));
}

/** 2027-03-31 -> 31.03.2027. Anything else is returned as is. */
export function formatDate(v: string): string {
  return ISO_DATE.test(v) ? v.split("-").reverse().join(".") : v;
}

export function fieldDisplay(key: keyof ContractFields, value: string): string {
  return key === "validityFrom" || key === "validityTo" ? formatDate(value) : value;
}

export function parseTerms(value: unknown): ContractTerms | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const commissionPercent = Number(v.commissionPercent);
  const paymentDays = Number(v.paymentDays);
  const noticeDays = Number(v.noticeDays);
  const commissionText = String(v.commissionText ?? "").trim().slice(0, 400);
  const percentOk = Number.isFinite(commissionPercent) && commissionPercent > 0 && commissionPercent <= 100;
  if (!percentOk && !commissionText) return null;
  if (!Number.isInteger(paymentDays) || paymentDays < 0 || paymentDays > 180) return null;
  if (!Number.isInteger(noticeDays) || noticeDays < 0 || noticeDays > 180) return null;
  return {
    commissionPercent: percentOk ? commissionPercent : 0,
    ...(commissionText ? { commissionText } : {}),
    vat: v.vat === "with" ? "with" : "without",
    paymentDays,
    reportPeriod: v.reportPeriod === "biweekly" ? "biweekly" : "monthly",
    noticeDays,
    term: String(v.term ?? "").slice(0, 200),
    exposure: String(v.exposure ?? "").slice(0, 300),
    courtCity: String(v.courtCity ?? "").slice(0, 60),
  };
}

export interface ContractSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

/** The contract text. One template for everyone; only the values above change. */
export function contractSections(t: ContractTerms): ContractSection[] {
  const { operatorName, companyId } = siteConfig.legal;
  const vat = "לא כולל מע״מ";
  return [
    {
      title: "1. הצדדים והרקע",
      paragraphs: [
        `הסכם זה נערך בין ${operatorName} (ח.פ. ${companyId}), המפעילה את פלטפורמת "ליקי" (להלן: "ליקי"), לבין בית העסק שפרטיו בנספח א' (להלן: "בית העסק"). ההסכם הוא מול החברה בלבד, ולא מול בעלי המניות, השותפים או מי מטעמה כאנשים פרטיים.`,
        "ליקי מפעילה פלטפורמה דיגיטלית שמציגה לצרכניות הטבות וקופונים של עסקים, ומפיצה אותם באתר ובערוצי התקשורת שלה. בית העסק מעוניין להציג בפלטפורמה הטבה ללקוחות, ולשלם לליקי עמלה על מכירות שמקורן בה. פרטי בית העסק, ההטבה והעמלה נקבעים בנספח א', והוא חלק בלתי נפרד מההסכם.",
      ],
    },
    {
      title: "2. הגדרות",
      bullets: [
        "ההטבה: הנחה, מבצע או הטבה אחרת שבית העסק מציע לחברי המועדון דרך ליקי, כפי שמפורט בנספח א'.",
        "הקופון: הקוד, הקישור או האמצעי האחר שבאמצעותו לקוחה מממשת את ההטבה אצל בית העסק.",
        "מכירה מיוחסת: עסקה שבה הלקוחה השתמשה בקופון שהופק דרך ליקי, כמוגדר בסעיף 7.",
        "עמלה: האחוז מערך המכירה המיוחסת ששולם לליקי, כמפורט בסעיף 5.",
      ],
    },
    {
      title: "3. ההטבה והקופון",
      bullets: [
        "ההטבה נקבעת לכל בית עסק בנפרד: היקף ההטבה (שיעור או סכום), תוקפה ופרטיה נקבעים בנספח א' ומחייבים את בית העסק.",
        `כל שינוי בהטבה, בין אם הגדלה או הקטנה של היקפה ובין אם שינוי בתוקפה, ייעשה בכתב ובהסכמת שני הצדדים, בית העסק וליקי. ליקי לא תעלה לפלטפורמה הטבה ששונתה, ובית העסק לא יחיל שינוי בהטבה שפורסמה, בלי אישור הצד השני. לאחר אישור, השינוי יעלה לפלטפורמה בתוך ${t.noticeDays} ימי עסקים. הטבה שהוצגה ללקוחה לפני השינוי תכובד עד תוקפה.`,
        "ההטבה אמיתית ובתוקף לאורך כל התקופה שבה היא מפורסמת.",
      ],
    },
    {
      title: "4. הטבה מיוחדת חודשית",
      paragraphs: [
        "בנוסף להטבה השוטפת, בית העסק מתחייב להציע ללקוחות ליקי הטבה מיוחדת אחת בכל חודש קלנדרי, הטבה משמעותית ומיוחדת יותר מההטבה השוטפת, למשל הנחה משמעותית למשך שלושה ימים.",
      ],
      bullets: [
        "פרטי ההטבה המיוחדת (שיעור, מוצרים, ימים ותנאים) ייקבעו על ידי בית העסק ויועברו לליקי מראש, בכתב, כדי שתוכל לפרסם אותה בזמן. אפשר לפרט אותה כבר בנספח א', ואם הפרטים עדיין לא ידועים, ניתן להשלימם בהמשך.",
        "ליקי תפרסם את ההטבה המיוחדת באתר ובערוצי התקשורת שלה, ותוכל להציג אותה בצורה בולטת.",
        "ההטבה המיוחדת היא הטבה לכל דבר: סעיף 5 (עמלה ותשלום) וסעיף 6 (אחריות בית העסק לקופון) חלים עליה במלואם.",
      ],
    },
    {
      title: "5. דיווח, עמלה ותשלום",
      paragraphs: [
        "עד ליום ה־5 בכל חודש, יעביר בית העסק לליקי דוח מלא ומפורט של המכירות המיוחסות לליקי בחודש הקודם, שעל בסיסן מחושבת העמלה. אם היום החמישי בחודש חל ביום מנוחה או חג, הדוח יועבר ביום העסקים הבא. ליקי תבדוק את הדוח מול הנתונים והמידע שבידה, ותוכל לבקש מבית העסק הבהרות או אסמכתאות. לאחר קבלת דוח מלא ובדיקתו, תשלח ליקי לבית העסק, בתוך חמישה ימי עסקים, דרישת תשלום בגין העמלה המגיעה לה. בית העסק יעביר את התשלום עד ליום האחרון של אותו חודש קלנדרי שבו נשלחה דרישת התשלום.",
      ],
      bullets: [
        t.commissionText
          ? `בית העסק ישלם לליקי עמלה כמפורט להלן: ${t.commissionText}`
          : `בית העסק ישלם לליקי עמלה בשיעור ${t.commissionPercent}% מערך כל מכירה מיוחסת, ${vat}.`,
        t.commissionText
          ? "אין דמי הצטרפות או דמי ניהול מעבר לעמלה שנקבעה בהסכם זה."
          : "אין דמי הצטרפות, דמי ניהול או תשלום על פרסום מראש. התשלום חל רק על מכירות מיוחסות.",
        ...(t.commissionText
          ? []
          : ["העמלה מחושבת לפי מכירות ששולמו בפועל, ולא על עסקאות שבוטלו או שהוחזרו במלואן. בהחזר חלקי תקוזז העמלה בהתאם."]),
        "התשלום ייעשה בהעברה בנקאית לחשבון שיודיע לו ליקי בכתב. אופן ומועד הוצאת המסמך החשבונאי (דרישת תשלום או המסמך המתאים לפי דין) עשויים להשתנות לפי סוג העסקה.",
        "בעיכוב בתשלום יתווספו ריבית והפרשי הצמדה כדין.",
        "העמלה נקבעת לבית העסק בנפרד, ושינוי בו ייעשה בכתב ובהסכמת שני הצדדים בלבד.",
      ],
    },
    {
      title: "6. אחריות בית העסק לקופון",
      paragraphs: [
        "האחריות על הקופון ועל ההטבה היא על בית העסק בלבד. ליקי היא פלטפורמת פרסום והפצה בלבד, ואינה צד לעסקה בין בית העסק לבין הלקוחה.",
      ],
      bullets: [
        "בית העסק יכבד את הקופון בהתאם לתנאי ההטבה שסוכמו ויוודא שפרטיו, תוקפו וזמינות ההטבה מעודכנים. במקרה של שינוי בהטבה, בית העסק יעדכן את ליקי בהקדם כדי שניתן יהיה לעדכן את הפרסום. הטיפול במימוש הקופון ייעשה מול בית העסק.",
        "בית העסק האחראי היחיד למוצרים ולשירותים, לאיכותם, לאספקה, למחירים, לחשבוניות, להחזרות ולזיכויים, לאחריות ולשירות לאחר המכירה, ולכל עניין הנוגע להסדרים שבינו לבין לקוחותיו.",
        "בית העסק בעל הזכויות במותג ובמוצרים, וההטבה אינה פוגעת בזכויות של אדם אחר או בדין.",
        "בית העסק ישא בכל ההוצאות והנזקים הנובעים מהקופון ומההטבה, וישפה את ליקי ומי מטעמה בגין כל תביעה, הוצאה או נזק שייגרמו להם בקשר לכך, כולל שכר טרחה סביר.",
      ],
    },
    {
      title: "7. שיוך מכירות, דיווח ובקרה",
      bullets: [
        "מכירה תיוחס לליקי כשהלקוחה השתמשה בקופון שהופק דרך ליקי: קוד קופון, קישור ייחודי או אמצעי אחר שסוכם.",
        `בית העסק ימסור לליקי דוח מכירות מיוחסות אמין ומלא בכל חודש, ויאפשר לליקי לבדוק את נתוני המכירות הרלוונטיים לקופונים, בהודעה מראש ובאופן הנדרש לאימות הדיווח בלבד.`,
      ],
    },
    {
      title: "8. חשיפה והפצה",
      bullets: [
        t.exposure
          ? `רמת החשיפה שסוכמה: ${t.exposure}.`
          : "ליקי תציג את בית העסק וההטבה בפלטפורמה ותפיץ אותם בערוציה, לפי רמת החשיפה שנקבעה.",
        "החשיפה הבסיסית במסגרת ההתקשרות כוללת הצגת בית העסק וההטבה באתר ליקי ובקהילת הוואטסאפ של ליקי. ליקי תפעל במאמצים סבירים להרחבת החשיפה לבית העסק, בין היתר באמצעות פרסומים בערוצים ובקבוצות רלוונטיים והבלטת בית העסק באתר, במטרה להגיע לקהל רחב ככל האפשר.",
        "ליקי תקבע ותנהל את אופן ההבלטה והמיקום של בית העסק באתר, לרבות באנרים, חלונות קופצים, מיקום ברשימת העסקים או בעמודים מרכזיים. מיקומים ואמצעי הבלטה אלה עשויים להשתנות מעת לעת לפי שיקול דעתה של ליקי.",
        "היקף החשיפה, המיקומים ותדירות הפרסום נקבעים לפי אטרקטיביות ההטבה, הרלוונטיות לקהל ושיקולי המערכת, וליקי אינה מתחייבת למספר חשיפות, למספר קליקים או למכירות.",
        "ליקי רשאית לערוך ולקצר את ניסוח הפרסום בשמירה על המשמעות, ולהוריד תכנים שאינם מתאימים לערכי הקהל שלה, בתיאום עם בית העסק ובאישורו מראש.",
      ],
    },
    {
      title: "9. תקופה והפסקה",
      bullets: [
        t.term
          ? `ההסכם חל מיום החתימה עד ${t.term}.`
          : `ההסכם חל מיום החתימה למשך שלושה חודשים, ויתחדש אוטומטית לתקופות נוספות של שלושה חודשים כל אחת, באותם תנאים, אלא אם אחד הצדדים הודיע בכתב ${t.noticeDays} ימים לפחות לפני תום התקופה על אי חידוש. שיעור העמלה נשאר זהה בתקופות החידוש, אלא אם שני הצדדים הסכימו בכתב על שינוי.`,
        "הטבה שמתפרסמת בפלטפורמה לא תהיה בתוקף מעבר לסיום ההסכם, אלא אם ההסכם חודש. הטבה חדשה במהלך ההסכם נקבעת לפי סעיף 3, ולא מחייבת חתימה מחדש על ההסכם כולו.",
        `כל צד רשאי להפסיק את השיתוף בהודעה בכתב של ${t.noticeDays} ימים מראש.`,
        "הפסקה אינה מבטלת חיובים שנוצרו עד מועדה: מכירות שאויחסו לליקי לפני ההפסקה יישארו ברשות עמלה, וקופונים שהופקו וטרם פג תוקפם יכובדו.",
        "ליקי רשאית להשעות או להסיר את בית העסק או את ההטבה מהפלטפורמה אם ההטבה לא כובדה או התקבלו תלונות מהותיות בנוגע למימושה. ככל הניתן, ליקי תעדכן את בית העסק מראש ותאפשר לו להשיב או לתקן את המצב. במקרה דחוף שבו נדרש טיפול מיידי, ליקי תהיה רשאית להשעות או להסיר את ההטבה באופן מיידי, ותעדכן את בית העסק בהקדם.",
      ],
    },
    {
      title: "10. קניין רוחני, תמונות ושימוש בחומרים",
      bullets: [
        "צילומי בית העסק וההטבה מוצגים באתר ובערוצי ליקי. בית העסק יספק לליקי תמונות לשימוש, או יאשר בכתב לליקי ליטול תמונות מאתר בית העסק ומהרשתות שלו לצורך זה.",
        "התמונות שבית העסק מספק ללא דמויות: ללא אנשים, ללא דוגמנים וללא דמויות מצוירות של אנשים. ליקי רשאית שלא לפרסם תמונה שיש בה דמות, או להסיר אותה, ובמקרה כזה בית העסק יספק תמונה חלופית.",
        "בית העסק מעניק לליקי רישיון לא בלעדי להשתמש בשמו, בלוגו, בתמונות ובתיאורי המוצרים שמסר, לצורך פרסום ההטבה בלבד, ומצהיר שבידיו הזכויות לכך.",
        "הזכויות בפלטפורמה, בדמות ובעיצוב של ליקי ובתכנים שיצרה נשארות בבעלות ליקי.",
      ],
    },
    {
      title: "11. סודיות ופרטיות",
      bullets: [
        "כל צד ישמור על סודיות המידע העסקי שנחשף אליו מהצד השני (כגון נתוני מכירות ושיעורי עמלה), וישתמש בו רק לצורך ההסכם.",
        "ליקי לא תמסור לבית העסק פרטים אישיים של חברי המועדון, אלא אם הדבר נדרש למימוש הקופון ובכפוף למדיניות הפרטיות שלה.",
        "בית העסק ישתמש בנתוני לקוחות רק לצורך מימוש הקופון, בהתאם לדין.",
      ],
    },
    {
      title: "12. הגבלת אחריות ליקי ושונות",
      bullets: [
        "ליקי אינה מבטיחה מועד מכירות, הכנסה או תוצאה עסקית, ואינה אחראית לנזק הנובע מהפלטפורמה, מהשבתה או מתקלה טכנית, אלא בהיקף שהדין אוסר להגביל.",
        "ההסכם אינו מקנה לבית העסק בלעדיות, ואין בו משום יחסי שירות, שותפות או העסקה בין הצדדים.",
        "ההסכם והנספח משקללים את כל הסכמות הצדדים, ושינוי בהם ייעשה בכתב ובחתימת שני הצדדים בלבד.",
        `ההסכם חל עליו הדין הישראלי. בית המשפט המוסמך ב${t.courtCity || "[עיר]"} יהיה בלעדי לדון בכל מחלוקת הנובעת מההסכם.`,
      ],
    },
  ];
}

/** Plain text of the whole agreement as signed: hashed with the signature. */
export function contractPlainText(t: ContractTerms, fields: ContractFields): string {
  const lines: string[] = [];
  for (const s of contractSections(t)) {
    lines.push(s.title);
    for (const p of s.paragraphs ?? []) lines.push(p);
    for (const b of s.bullets ?? []) lines.push(`- ${b}`);
  }
  lines.push("נספח א'");
  for (const key of FIELD_KEYS) {
    if (fields[key]) lines.push(`${FIELD_LABELS[key]}: ${fieldDisplay(key, fields[key])}`);
  }
  lines.push(t.commissionText ? `עמלה: ${t.commissionText}` : `עמלה: ${t.commissionPercent}%`);
  return lines.join("\n");
}

export const FIELD_KEYS = Object.keys(FIELD_LABELS) as (keyof ContractFields)[];

export function readFields(source: (key: string) => string): ContractFields {
  const out = {} as ContractFields;
  for (const key of FIELD_KEYS) out[key] = source(key).trim().slice(0, 400);
  return out;
}

export function parseFields(value: unknown): ContractFields | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  return readFields((key) => String(v[key] ?? ""));
}
