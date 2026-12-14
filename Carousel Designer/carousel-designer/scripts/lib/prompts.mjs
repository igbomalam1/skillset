// How the art is asked for: three art styles, each made to be recoloured or
// re-inked to the brand afterwards, so one drawing fits any brand.

export const STYLES = {
  // White matte clay: tinted to the brand colour by a gradient map (art.mjs).
  clay: (subject) => `A single 3D object: ${subject}. Style: soft matte clay 3D render, entirely pure white clay (monochrome white, no other colours anywhere), smooth rounded chunky toy-like proportions, simple shapes with few details, soft studio lighting from the top left, gentle ambient occlusion, soft shading on the object itself. Centred, three-quarter view, the object fills about 70% of the frame. Transparent background (PNG with alpha). No floor, no cast shadow, no backdrop, no text, no letters, no numbers, no logos. Square image.`,
  // A photo cut out with scissors, white sticker edge: keeps its own colours.
  cutout: (subject) => `A single object: ${subject}. Style: a paper cut-out collage element, as if cut from a magazine photo with scissors, with a thick white paper border around the silhouette like a sticker, slight paper texture, a realistic photographic object inside the border. Centred, the object fills about 70% of the frame. Transparent background (PNG with alpha) outside the white border. No text, no letters, no numbers, no logos. Square image.`,
  // Black ink engraving: white becomes see-through, black becomes the brand's ink.
  ink: (subject) => `A single object: ${subject}. Style: fine black ink engraving illustration, like a 19th-century etching or woodcut in a vintage encyclopedia, cross-hatching for shading, pure black lines only, no colour, no grey wash. Centred, the object fills about 70% of the frame. Transparent background (PNG with alpha). No text, no letters, no numbers, no frame or border. Square image.`,
};

/** The look decides the art style. */
export const LOOK_STYLE = { bold: "clay", studio: "clay", midnight: "clay", scrapbook: "cutout", editorial: "ink", note: "ink", pop: "cutout" };

/**
 * The art library: objects that carry most messages in most businesses.
 * keywords drive library.mjs match; subject is what gets drawn.
 */
export const OBJECTS = [
  ["phone", "a modern smartphone, standing slightly tilted, blank screen", "app mobile phone screen download social sms"],
  ["laptop", "an open laptop", "saas software website online work remote code computer dashboard"],
  ["rocket", "a small rocket ship", "launch growth fast start new release scale startup"],
  ["bulb", "a light bulb", "idea tip insight learn hack secret creative"],
  ["megaphone", "a megaphone", "announce marketing ads promote voice audience reach launch"],
  ["magnet", "a horseshoe magnet", "attract leads clients audience inbound followers"],
  ["target", "a dartboard target with one dart in the bullseye", "goal aim focus niche accuracy conversion strategy"],
  ["clock", "a classic twin-bell alarm clock", "time save hours productivity deadline routine morning"],
  ["calendar", "a desk calendar with one day circled (no numbers)", "schedule plan booking appointment week habit consistency"],
  ["envelope", "a closed paper envelope with a heart-shaped seal", "email newsletter inbox message mail outreach"],
  ["chat", "two overlapping plain speech bubbles (solid colours, nothing printed inside them)", "dm comment reply conversation chat support community"],
  ["heart", "a puffy heart", "love like care health wellness fans customers"],
  ["star", "a puffy five-pointed star", "review rating best favourite quality testimonial"],
  ["trophy", "a trophy cup", "win success result award achievement best"],
  ["gift", "a gift box with a ribbon bow", "free bonus offer gift giveaway discount"],
  ["bag", "a shopping bag with handles", "shop ecommerce store buy product sale retail"],
  ["cart", "a shopping cart", "checkout cart ecommerce abandoned buy order"],
  ["lock", "a closed padlock", "security privacy safe protect password trust"],
  ["key", "an old-fashioned key", "unlock access secret solution key answer"],
  ["search", "a magnifying glass", "seo search find research discover audit analyse"],
  ["book", "an open book", "guide course learn education ebook story read"],
  ["pencil", "a pencil", "write copy content create design draft"],
  ["coffee", "a cup of coffee", "coffee cafe morning routine break energy"],
  ["sprout", "a small sprout growing in a pot", "grow organic plant sustainable start beginner health"],
  ["badge", "a rosette award badge with ribbons (no text)", "certified approved quality expert trust guarantee"],
  ["cone", "a traffic cone", "mistake warning avoid stop problem caution"],
  ["hourglass", "an hourglass", "wait time limited deadline urgency patience"],
  ["puzzle", "two plain solid-colour puzzle pieces fitting together (no picture printed on them)", "solution fit integration problem partner match"],
  ["gear", "a gear cog", "automation system process settings workflow engineering"],
  ["dumbbell", "a dumbbell", "fitness gym workout strength coach training"],
  ["camera", "a vintage camera", "photo content creator video instagram film"],
  ["plane", "a paper plane", "send share deliver travel freedom outreach"],
  ["coins", "a neat stack of coins", "money save revenue price cost profit finance"],
  ["wallet", "a leather wallet", "pay spend budget money personal finance"],
  ["chart", "a bar chart with bars rising to the right", "growth data analytics results metrics stats revenue"],
  ["piggy", "a piggy bank", "save savings budget money kids finance"],
  ["card", "a credit card (blank, no numbers)", "payment checkout subscription billing fintech"],
  ["house", "a small house", "home real estate property mortgage rent family"],
  ["crown", "a crown", "premium vip best leader luxury king"],
  ["pin", "a map location pin", "local location place map travel store near"],
  ["flame", "a flame", "hot trending viral fire energy burn"],
  ["bolt", "a bold zigzag lightning bolt shape, solid and clearly outlined", "fast power energy quick instant electric"],
  ["diamond", "a cut diamond gem", "premium value luxury quality rare"],
  ["bell", "a bell", "notification alert reminder news ring"],
  ["mic", "a studio microphone", "podcast voice speak audio interview talk"],
  ["compass", "a compass", "direction strategy guide navigate plan"],
  ["flag", "a flag on a pole", "milestone goal finish start mission"],
  ["ladder", "a wooden ladder standing upright", "career climb steps progress level up"],
  ["candle", "a candle in a glass jar, lit, with a small flame", "candle home scent cosy relax gift self-care wellness"],
  ["jar", "a glass jar with a lid", "jar food honey jam skincare cream beauty pantry product"],
  ["bottle", "a small glass bottle with a dropper cap", "bottle serum skincare beauty oil drink wine perfume"],
  ["parcel", "a cardboard parcel box tied with string", "shipping delivery order parcel box ecommerce unboxing"],
  ["shirt", "a folded t-shirt", "fashion clothing apparel merch shirt style"],
  ["receipt", "a long paper receipt curling at the end", "invoice receipt bill payment accounting freelance paid"],
  ["document", "a sheet of paper with a folded corner and a paperclip", "document contract pdf proposal guide report file checklist"],
];
