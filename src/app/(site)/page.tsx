import Link from "next/link";
import {
  BlogSlider,
  CounterGrid,
  SdgGrid,
  VideoSection,
  type BlogCardData,
} from "@/components/home-client";
import { ButtonLink, ChevronRight, QuoteIcon, SectionTitle } from "@/components/ui";
import { formatDate, opt } from "@/lib/img";
import { getStories } from "@/lib/queries";
import { getSettings } from "@/lib/admin/settings";
import { getSiteContent } from "@/lib/site-content";
import { CtaBand } from "@/components/site-blocks";

export const dynamic = "force-dynamic";

/**
 * The homepage. Every string, image, list and toggle below comes from
 * `getSiteContent()` — the defaults are the copy the site shipped with, and
 * anything edited under admin → Site Content is merged on top. Sections can be
 * switched off individually, either in Site Content or in Settings → Homepage.
 */
export default async function HomePage() {
  const [stories, config, content] = await Promise.all([getStories(12), getSettings(), getSiteContent()]);
  const legacyShow = (key: string) => {
    const value = (config.homepage as unknown as Record<string, boolean>)[key];
    return value === undefined ? true : Boolean(value);
  };
  const hero = content.home.hero;

  const posts: BlogCardData[] = stories.map((s) => ({
    slug: s.slug,
    title: s.title,
    image: s.imageUrl,
    region: s.country,
    date: formatDate(s.publishedAt),
  }));

  if (!hero.enabled || !legacyShow("hero")) {
    return (
      <div className="grid min-h-[50vh] place-items-center bg-green-900 text-center text-white">
        <div>
          <h1 className="text-3xl font-semibold">{content.identity.siteName}</h1>
          <p className="mt-3 text-white/80">{hero.subtitle || content.identity.tagline}</p>
          <Link href="/admin" className="mt-6 inline-flex rounded-full bg-red-600 px-6 py-3 text-sm font-semibold">
            Admin control centre
          </Link>
        </div>
      </div>
    );
  }

  const presence = content.home.presence;
  const work = content.home.work;
  const about = content.home.about;
  const vision = content.home.vision;
  const impact = content.home.impact;
  const director = content.home.director;
  const videos = content.home.videos;
  const sdgs = content.home.sdgs;
  const partners = content.home.partners;
  const blogs = content.home.blogs;

  return (
    <div>
      {/* ------------------------------------------------------------- Hero */}
      <section className="relative flex h-screen min-h-[560px] items-center overflow-hidden bg-green-900">
        {hero.videoUrl ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2 object-cover"
          >
            <source src={hero.videoUrl} type="video/mp4" />
          </video>
        ) : hero.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" src={opt(hero.imageUrl, 1920)} className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
        <div className="absolute inset-0 flex items-end bg-hero-gradient pb-10 lg:pb-[134px]">
          <div className="mx-[15px] flex w-full flex-col justify-center gap-[10px] text-white sm:mx-[30px] md:mx-[45px] md:gap-5 lg:mx-[90px]">
            <h1
              data-aos="fade-up"
              className="max-w-[470px] text-[36px] font-semibold leading-[44px] sm:max-w-[500px] md:max-w-[600px] md:text-[40px] md:leading-[52px] lg:max-w-[745px] lg:text-[70px] lg:leading-[78px]"
            >
              {hero.title}
            </h1>
            {hero.subtitle ? (
              <p
                data-aos="fade-up"
                className="max-w-[470px] pr-24 text-[22px] font-medium leading-[32px] sm:max-w-[500px] sm:pr-0 lg:max-w-[585px]"
              >
                {hero.subtitle}
              </p>
            ) : null}
          </div>
        </div>
        {hero.donateLabel ? (
          <Link
            href={hero.donateHref || "/donation"}
            aria-label={hero.donateLabel}
            className="absolute bottom-10 right-0 z-10 flex h-12 items-center justify-end gap-2 overflow-clip rounded-l-[40px] bg-red-500 px-4 text-sm font-semibold leading-6 text-white transition-colors duration-300 hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-16 md:p-5 md:text-base lg:bottom-[134px]"
          >
            {hero.donateLabel}
          </Link>
        ) : null}
      </section>

      {/* -------------------------------------------------- Global presence */}
      {presence.enabled && legacyShow("globalPresence") ? (
        <section className="my-[50px] md:my-[100px]">
          <div className="site-container">
            <SectionTitle className="mb-5 text-center md:mb-[50px]">{presence.title}</SectionTitle>
            <div className="mx-auto flex w-full max-w-[970px] flex-col items-center lg:flex-row lg:gap-20">
              <div
                data-aos="fade-up"
                className="mb-5 flex w-full flex-wrap items-center justify-center gap-[10px] rounded-[8px] border border-gray-50 bg-surface p-[10px] sm:mb-10 lg:-mt-20 lg:mb-0 lg:max-w-[180px] lg:flex-col lg:border-none lg:bg-transparent lg:p-0"
              >
                {presence.countries
                  .filter((country) => country.enabled)
                  .map((country) => (
                    <Link
                      key={country.name}
                      href={country.href || "/global-presence"}
                      className="flex items-center justify-center gap-1 rounded-[4px] bg-white p-2 shadow-lg transition-all duration-300 hover:shadow-xl lg:w-full lg:justify-start"
                    >
                      {country.flag ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          alt={country.name}
                          width={15}
                          height={15}
                          src={opt(country.flag, 256)}
                          className="h-[15px] w-[15px] object-contain"
                        />
                      ) : null}
                      <p className="text-xs font-semibold leading-[18px] text-gray-600">{country.name}</p>
                    </Link>
                  ))}
              </div>
              <div className="flex w-full flex-col items-center">
                {presence.mapImage ? (
                  <div data-aos="fade-up" className="relative z-40 w-full max-w-[690px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt="World map highlighting the countries where SAF works"
                      width={691}
                      height={483}
                      loading="lazy"
                      src={presence.mapImage}
                      className="h-auto w-full max-w-[690px]"
                    />
                  </div>
                ) : null}
                <div
                  data-aos="fade-up"
                  className="mt-5 flex w-full max-w-[400px] items-center justify-center gap-3 rounded-[10px] border border-gray-50 bg-surface p-2 sm:mt-[50px]"
                >
                  <div className="flex items-center justify-center gap-1">
                    <div className="h-[18px] w-[18px] shrink-0 rounded-full border-[2px] border-gray-50 bg-green-600" />
                    <p className="w-fit text-xs font-normal leading-[18px] text-gray-600">{presence.currentLabel}</p>
                  </div>
                  <div className="h-4 w-0.5 rounded-full bg-gray-50" />
                  <div className="flex items-center justify-center gap-1">
                    <div className="h-[18px] w-[18px] shrink-0 rounded-full border-[2px] border-gray-50 bg-green-400" />
                    <p className="w-fit text-xs font-normal leading-[18px] text-gray-600">{presence.previousLabel}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* --------------------------------------------------------- Our work */}
      {work.enabled && legacyShow("ourWork") ? (
        <section className="relative">
          <div className="relative bg-[#1A5245]/95 py-[50px] md:py-[100px]">
            <div className="site-container">
              <div className="w-full">
                <SectionTitle light className="text-center">
                  {work.title}
                </SectionTitle>
                <div className="grid w-full grid-cols-1 gap-5 pt-10 sm:grid-cols-2 xl:grid-cols-3 xl:pt-[50px]">
                  {work.cards
                    .filter((card) => card.enabled)
                    .map((card) => (
                      <Link
                        key={card.title}
                        href={card.href || "/thematic-areas"}
                        data-aos="fade-up"
                        className="group relative block h-[380px] cursor-pointer overflow-hidden rounded-[8px] shadow-xl shadow-gray-800/30 transition-all duration-300 hover:shadow-2xl"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt={card.title}
                          loading="lazy"
                          src={opt(card.image, 828)}
                          className="absolute inset-0 h-full w-full rounded-[8px] object-cover object-center transition-all duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 z-10 flex h-full w-full flex-col justify-end bg-gradient-to-t from-black to-transparent">
                          <div className="flex w-full flex-col p-[30px] px-5 text-white transition-all duration-1000 lg:translate-y-full lg:px-[30px] lg:group-hover:translate-y-0">
                            <h3 className="line-clamp-1 text-xl font-semibold leading-[32px] transition-all duration-1000 lg:mb-[10px] lg:-translate-y-[96px] lg:text-2xl lg:leading-[36px] lg:group-hover:translate-y-0">
                              {card.title}
                            </h3>
                            <p className="mb-[24px] hidden text-base font-normal leading-[26px] lg:block">{card.text}</p>
                            <span className="hidden w-fit flex-row items-center gap-2 border-b-2 border-b-white stroke-white pb-[10px] text-base font-semibold leading-[24px] text-white lg:flex">
                              <span>{work.learnMoreLabel}</span>
                              <ChevronRight />
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            </div>
          </div>
          {work.backgroundImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt=""
              loading="lazy"
              src={opt(work.backgroundImage, 1920)}
              className="absolute inset-0 -z-10 h-full w-full object-cover object-bottom"
            />
          ) : null}
        </section>
      ) : null}

      {/* -------------------------------------------------------- About SAF */}
      {about.enabled && legacyShow("about") ? (
        <section className="my-10 md:my-[100px]">
          <div className="site-container">
            <SectionTitle className="mb-5 border-b border-gray-50 pb-6 md:mb-[30px]">{about.title}</SectionTitle>
            <p
              data-aos="fade-up"
              className="mb-[30px] whitespace-pre-line text-lg font-medium leading-[28px] text-gray-800 sm:text-justify md:mb-10 md:text-[22px] md:leading-[32px]"
            >
              {about.text}
            </p>
            {about.buttonLabel ? (
              <div data-aos="fade-up">
                <ButtonLink href={about.buttonHref || "/about-us/who-we-are"}>{about.buttonLabel}</ButtonLink>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------ Vision / mission / values */}
      {vision.enabled && legacyShow("visionMission") ? (
        <section className="my-10 h-full md:my-[100px]">
          <div className="site-container" data-aos="fade-up">
            <div className="flex h-full w-full flex-col gap-[30px] rounded-[16px] bg-surface p-[10px] sm:p-5 md:gap-10 md:p-[40px] xl:flex-row-reverse xl:items-center xl:gap-[60px] xl:pl-[30px]">
              {vision.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt="Mission vision banner"
                  loading="lazy"
                  src={opt(vision.image, 1200)}
                  className="aspect-[31/24] h-full w-full rounded-[14px] object-cover xl:aspect-[587/550] xl:max-w-[587px] xl:rounded-none xl:rounded-r-[16px]"
                />
              ) : null}
              <div className="flex w-full flex-col gap-[10px] md:gap-5 lg:flex-row xl:flex-col xl:gap-[10px]">
                {vision.cards
                  .filter((card) => card.enabled)
                  .map((card) => (
                    <div
                      key={card.title}
                      data-aos="fade-up"
                      className="flex flex-col gap-[30px] overflow-hidden rounded-[8px] border border-gray-50 bg-white p-5 lg:w-1/3 xl:w-full xl:flex-row xl:p-[30px]"
                    >
                      <div className="flex w-full flex-col">
                        <h2 className="mb-[10px] text-[22px] font-semibold capitalize leading-[28px] text-red-600 xl:text-[28px] xl:leading-[38px]">
                          {card.title}
                        </h2>
                        <p className="text-lg font-normal leading-[28px] text-gray-600">{card.text}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------- Our impact */}
      {impact.enabled && legacyShow("impact") && impact.counters.some((c) => c.enabled) ? (
        <section className="my-10 md:my-[100px]">
          <div className="site-container">
            <SectionTitle className="mb-10 text-center md:mb-20">{impact.title}</SectionTitle>
            <CounterGrid items={impact.counters.filter((c) => c.enabled)} />
          </div>
        </section>
      ) : null}

      {/* ----------------------------------------------------- Director note */}
      {director.enabled && legacyShow("directorQuote") ? (
        <section className="bg-surface py-[50px] md:py-20">
          <div className="site-container">
            <div className="mx-auto flex w-full flex-col items-center gap-[30px] md:flex-row md:justify-center md:gap-[60px] xl:items-start">
              {director.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  data-aos="fade-up"
                  alt={director.name}
                  loading="lazy"
                  src={opt(director.image, 640)}
                  className="aspect-square h-[200px] w-[200px] shrink-0 rounded-full object-cover xl:h-[260px] xl:w-[260px]"
                />
              ) : null}
              <div data-aos="fade-up" className="flex w-full max-w-[812px] flex-col">
                <QuoteIcon className="mb-3 h-12 w-12" />
                <p className="whitespace-pre-line pb-[30px] text-lg font-normal italic leading-[28px] text-gray-800 lg:text-[22px] lg:leading-[32px]">
                  {director.quote}
                </p>
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-xl font-semibold leading-[32px] text-gray-400 lg:text-2xl lg:leading-[36px]">
                    {director.name}
                  </h3>
                  <p className="text-sm font-normal leading-[22px] text-gray-400">{director.role}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------------ Videos */}
      {videos.enabled && legacyShow("videos") && videos.items.some((v) => v.enabled) ? (
        <section className="my-[50px] md:py-[100px]">
          <div className="site-container">
            <SectionTitle className="text-center">{videos.title}</SectionTitle>
            <VideoSection videos={videos.items.filter((v) => v.enabled)} />
          </div>
        </section>
      ) : null}

      {/* -------------------------------------------------------------- SDGs */}
      {sdgs.enabled && legacyShow("sdgs") && sdgs.items.some((s) => s.enabled) ? (
        <section className="bg-surface py-[50px] md:py-[100px]">
          <div className="site-container lg:px-[95px]">
            <SectionTitle className="text-center normal-case">{sdgs.title}</SectionTitle>
            <SdgGrid items={sdgs.items.filter((s) => s.enabled)} />
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------- Partners */}
      {partners.enabled && legacyShow("partners") && partners.items.some((p) => p.enabled) ? (
        <section className="my-[50px] md:my-[100px]">
          <div className="site-container lg:px-[95px]">
            <SectionTitle className="text-center">{partners.title}</SectionTitle>
            <div className="my-10 grid w-full grid-cols-2 gap-5 sm:grid-cols-3 md:my-[50px] md:grid-cols-4 lg:grid-cols-5 lg:gap-10">
              {partners.items
                .filter((partner) => partner.enabled)
                .map((partner, index) => (
                  <Link
                    key={`${partner.name}-${index}`}
                    href={partner.href || partners.buttonHref || "/donors-and-partners"}
                    data-aos="fade-up"
                    className="group flex h-[62px] w-full items-center justify-center rounded-[6px] border border-gray-300 px-[18px] py-[10px] transition-all duration-300 hover:shadow-xs sm:h-[108px] sm:px-8 sm:py-[22px]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={partner.name || "Partner logo"}
                      loading="lazy"
                      src={opt(partner.image, 384)}
                      className="h-full w-full object-contain grayscale transition-all duration-300 group-hover:grayscale-0"
                    />
                  </Link>
                ))}
            </div>
            {partners.buttonLabel ? (
              <div data-aos="fade-up">
                <ButtonLink href={partners.buttonHref || "/donors-and-partners"} className="mx-auto capitalize">
                  {partners.buttonLabel}
                </ButtonLink>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* ------------------------------------------------------------- Blogs */}
      {blogs.enabled && legacyShow("blogs") ? (
        <section className="overflow-hidden bg-surface py-[50px] md:py-[80px]">
          <div className="site-container">
            <div className="flex w-full flex-row items-center justify-between gap-4">
              <SectionTitle>{blogs.title}</SectionTitle>
              {blogs.buttonLabel ? (
                <div data-aos="fade-up" className="flex shrink-0 justify-end">
                  <ButtonLink href={blogs.buttonHref || "/blogs-and-articles"} className="capitalize">
                    {blogs.buttonLabel}
                  </ButtonLink>
                </div>
              ) : null}
            </div>
            {posts.length > 0 ? (
              <BlogSlider posts={posts} />
            ) : (
              <p className="mt-[30px] border-t border-gray-50 pt-10 text-base leading-[26px] text-gray-600">{blogs.emptyText}</p>
            )}
          </div>
        </section>
      ) : null}

      <CtaBand />
    </div>
  );
}
