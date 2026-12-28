export interface RouteMeta {
  path: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  changefreq: string;
  priority: string;
}

export const SITE_ROUTES: RouteMeta[] = [
  {
    path: "/",
    titleEn: "Dar Almas Jewellery — Natural, Lab-Grown & Custom-Shaped Diamonds | Dubai",
    titleAr: "دار الماس للمجوهرات — ألماس طبيعي ومختبري وأشكال مخصصة | دبي",
    descriptionEn:
      "Supplying natural diamonds, lab-grown diamonds, and custom-shaped diamond enquiries. Manufacturing and stock in India with personal collection and payment at Mariyam Building, Dubai.",
    descriptionAr:
      "توريد الألماس الطبيعي والألماس المصنوع في المختبر وطلبات الأشكال المخصصة. التصنيع والمخزون في الهند، والاستلام والدفع في مبنى مريم، دبي.",
    changefreq: "weekly",
    priority: "1.0",
  },
  {
    path: "/natural-diamonds",
    titleEn: "Natural Diamonds — Dar Almas Jewellery | Dubai Enquiries",
    titleAr: "الألماس الطبيعي — دار الماس للمجوهرات | دبي",
    descriptionEn:
      "Enquire about natural diamonds across standard shapes, carat weights, colour and clarity grades, fancy colours, and certified or non-certified options. Collect in Dubai.",
    descriptionAr:
      "استفسر عن الألماس الطبيعي بمختلف الأشكال والأوزان ودرجات اللون والنقاء وخيارات الألماس المعتمد وغير المعتمد. الاستلام في دبي.",
    changefreq: "weekly",
    priority: "0.9",
  },
  {
    path: "/lab-grown-diamonds",
    titleEn: "Lab-Grown Diamonds (CVD & HPHT) — Dar Almas Jewellery | Dubai",
    titleAr: "الألماس المختبري (CVD و HPHT) — دار الماس للمجوهرات | دبي",
    descriptionEn:
      "Explore lab-grown diamond enquiry options including CVD and HPHT stones across shapes, sizes, colours, clarities, and certified or non-certified preferences.",
    descriptionAr:
      "استفسر عن الألماس المصنوع في المختبر بما في ذلك خيارات CVD و HPHT لمختلف الأشكال والأحجام والألوان ودرجات النقاء.",
    changefreq: "weekly",
    priority: "0.9",
  },
  {
    path: "/find-a-diamond",
    titleEn: "Find a Diamond — Submit Your Requirements | Dar Almas Jewellery",
    titleAr: "ابحث عن ألماسة — أرسل متطلباتك | دار الماس للمجوهرات",
    descriptionEn:
      "Use our guided diamond enquiry tool to share your preferred type, shape, carat, colour, clarity, certification preference, quantity, and budget for personal follow-up.",
    descriptionAr:
      "استخدم أداة الاستفسار عن الألماس لتحديد النوع والشكل والقيراط واللون والنقاء وتفضيل الشهادة والكمية والميزانية للمتابعة الشخصية.",
    changefreq: "weekly",
    priority: "1.0",
  },
  {
    path: "/custom-shape-diamonds",
    titleEn: "Custom Shape Diamonds — A Diamond Shape of Your Own | Dar Almas",
    titleAr: "ألماس بأشكال مخصصة — شكل ألماسة خاص بك | دار الماس",
    descriptionEn:
      "Share sketches, drawings, or reference images for custom-shaped diamond concepts including animals, initials, logos, and original symbols. Feasibility reviewed personally.",
    descriptionAr:
      "شارك رسوماتك أو صورك المرجعية لتصاميم الألماس المخصصة مثل الحيوانات والأحرف والشعارات والرموز الأصلية. تتم مراجعة إمكانية التنفيذ شخصياً.",
    changefreq: "monthly",
    priority: "0.85",
  },
  {
    path: "/custom-jewellery",
    titleEn: "Custom Jewellery Enquiries — Dar Almas Jewellery | Dubai",
    titleAr: "استفسارات المجوهرات المخصصة — دار الماس للمجوهرات | دبي",
    descriptionEn:
      "Discuss custom-made rings, pendants, earrings, bracelets, and necklaces paired with your preferred natural or lab-grown diamonds.",
    descriptionAr:
      "ناقش تصاميم الخواتم والقلادات والأقراط والأساور والعقود المخصصة مع اختيارك من الألماس الطبيعي أو المختبري.",
    changefreq: "monthly",
    priority: "0.7",
  },
  {
    path: "/about",
    titleEn: "About Dar Almas Jewellery — India Manufacturing, Dubai Collection",
    titleAr: "عن دار الماس للمجوهرات — التصنيع في الهند والاستلام في دبي",
    descriptionEn:
      "Learn how Dar Almas Jewellery operates: diamond manufacturing and stock in India paired with personal consultation, collection, and payment at Mariyam Building, Dubai.",
    descriptionAr:
      "تعرّف على آلية عمل دار الماس للمجوهرات: التصنيع والمخزون في الهند، والاستشارة الشخصية والاستلام والدفع في مبنى مريم، دبي.",
    changefreq: "monthly",
    priority: "0.7",
  },
  {
    path: "/contact",
    titleEn: "Contact & Dubai Collection Office — Dar Almas Jewellery",
    titleAr: "اتصل بنا ومكتب الاستلام في دبي — دار الماس للمجوهرات",
    descriptionEn:
      "Contact Dar Almas Jewellery via WhatsApp or enquiry form. Free office collection at Mariyam Building, Dubai is preferred; paid address delivery may be arranged.",
    descriptionAr:
      "تواصل مع دار الماس للمجوهرات عبر واتساب أو نموذج الاستفسار. الاستلام المجاني من مكتب مبنى مريم في دبي هو الخيار المفضل.",
    changefreq: "monthly",
    priority: "0.8",
  },
  {
    path: "/faq",
    titleEn: "Frequently Asked Questions — Dar Almas Jewellery",
    titleAr: "الأسئلة الشائعة — دار الماس للمجوهرات",
    descriptionEn:
      "Clear answers about natural and lab-grown diamonds, certification options, custom-shaped diamonds, enquiries, India manufacturing, and Dubai collection.",
    descriptionAr:
      "إجابات واضحة حول الألماس الطبيعي والمختبري وخيارات الشهادات والأشكال المخصصة وطريقة الاستفسار والاستلام في دبي.",
    changefreq: "monthly",
    priority: "0.75",
  },
  {
    path: "/privacy-policy",
    titleEn: "Privacy Policy — Dar Almas Jewellery",
    titleAr: "سياسة الخصوصية — دار الماس للمجوهرات",
    descriptionEn:
      "How Dar Almas Jewellery handles enquiry details, contact information, and uploaded reference images submitted through this website.",
    descriptionAr:
      "كيف تتعامل دار الماس للمجوهرات مع بيانات الاستفسار ومعلومات التواصل والصور المرجعية المرفوعة عبر الموقع.",
    changefreq: "yearly",
    priority: "0.3",
  },
  {
    path: "/terms",
    titleEn: "Terms, Enquiry & Collection Information — Dar Almas Jewellery",
    titleAr: "الشروط ومعلومات الاستفسار والاستلام — دار الماس للمجوهرات",
    descriptionEn:
      "Important terms explaining the enquiry-based process, illustrative photography, feasibility review for custom shapes, and Dubai office collection.",
    descriptionAr:
      "شروط مهمة توضح آلية الاستفسار والصور التوضيحية ومراجعة إمكانية تنفيذ الأشكال المخصصة والاستلام من مكتب دبي.",
    changefreq: "yearly",
    priority: "0.3",
  },
];

export function findRouteMeta(pathname: string): RouteMeta | null {
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return SITE_ROUTES.find((r) => r.path === normalized) ?? null;
}

export function buildSitemapXml(siteUrl: string): string {
  const base = siteUrl.replace(/\/+$/, "");
  const entries = SITE_ROUTES.map(
    (route) => `  <url>
    <loc>${escapeXml(`${base}${route.path}`)}</loc>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`,
  ).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
}

export function buildRobotsTxt(siteUrl: string): string {
  const base = siteUrl.replace(/\/+$/, "");
  return `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${base}/sitemap.xml
`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildStructuredDataJson(siteUrl: string, route: RouteMeta): string {
  const base = siteUrl.replace(/\/+$/, "");
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Dar Almas Jewellery",
    url: base,
    description:
      "Diamond supplier offering natural diamonds, lab-grown diamonds, custom-shaped diamond enquiries, and custom jewellery. Manufacturing and stock in India; customer collection and payment office at Mariyam Building, Dubai.",
    location: {
      "@type": "Place",
      name: "Mariyam Building, Dubai",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Mariyam Building",
        addressLocality: "Dubai",
        addressCountry: "AE",
      },
    },
  };

  if (route.path === "/") {
    return JSON.stringify(org).replace(/</g, "\\u003c");
  }

  const page = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: route.titleEn,
    description: route.descriptionEn,
    url: `${base}${route.path}`,
    isPartOf: {
      "@type": "WebSite",
      name: "Dar Almas Jewellery",
      url: base,
    },
  };

  return JSON.stringify([org, page]).replace(/</g, "\\u003c");
}
