import Link from "next/link";
import {
  BlogSlider,
  CounterGrid,
  SdgGrid,
  VideoSection,
  type BlogCardData,
} from "@/components/home-client";
import { ButtonLink, ChevronRight, CtaBand, QuoteIcon, SectionTitle } from "@/components/ui";
import { home, site } from "@/content/ref";
import { formatDate, MEDIA, opt } from "@/lib/img";
import { getStories } from "@/lib/queries";
import { getSettings } from "@/lib/admin/settings";

export const dynamic = "force-dynamic";

const visionCards = [
  {
    title: "Our Vision",
    text: "A world where smallholders, communities, and nature thrive together",
  },
  {
    title: "Our Mission",
    text: "Scaling up collective action on markets and innovations so that farming can better serve smallholder families, rural communities, and nature",
  },
  {
    title: "Our Values",
    text: "Passion | Innovation | Integrity | Respect and Growth for All | Collaborative Spirit | Reliability",
  },
];

export default async function HomePage() {
  const [stories, config] = await Promise.all([getStories(12), getSettings()]);
  const show = (key: string) => Boolean((config.homepage as unknown as Record<string, boolean>)[key]);
  const posts: BlogCardData[] = stories.map((s) => ({
    slug: s.slug,
    title: s.title,
    image: s.imageUrl,
    region: s.country,
    date: formatDate(s.publishedAt),
  }));

  if (!show("hero")) {
    return (
      <div className="grid min-h-[50vh] place-items-center bg-green-900 text-center text-white">
        <div>
          <h1 className="text-3xl font-semibold">{config.identity.siteName}</h1>
          <p className="mt-3 text-white/80">{config.identity.siteTagline}</p>
          <Link href="/admin" className="mt-6 inline-flex rounded-full bg-red-600 px-6 py-3 text-sm font-semibold">Admin control centre</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* ------------------------------------------------------------- Hero */}
      <section className="relative flex h-screen min-h-[560px] items-center overflow-hidden bg-green-900">
        <video
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2 object-cover"
        >
          <source src={site.heroVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 flex items-end bg-hero-gradient pb-10 lg:pb-[134px]">
          <div className="mx-[15px] flex w-full flex-col justify-center gap-[10px] text-white sm:mx-[30px] md:mx-[45px] md:gap-5 lg:mx-[90px]">
            <h1
              data-aos="fade-up"
              className="max-w-[470px] text-[36px] font-semibold leading-[44px] sm:max-w-[500px] md:max-w-[600px] md:text-[40px] md:leading-[52px] lg:max-w-[745px] lg:text-[70px] lg:leading-[78px]"
            >
              Our 45-year legacy as a Swiss-based Foundation
            </h1>
            <p
              data-aos="fade-up"
              className="max-w-[470px] pr-24 text-[22px] font-medium leading-[32px] sm:max-w-[500px] sm:pr-0 lg:max-w-[585px]"
            >
              Recent transition is from Syngenta Foundation for Sustainable Agriculture
            </p>
          </div>
        </div>
        <Link
          href="/donation"
          aria-label="Donate"
          className="absolute bottom-10 right-0 z-10 flex h-12 items-center justify-end gap-2 overflow-clip rounded-l-[40px] bg-red-500 px-4 text-sm font-semibold leading-6 text-white transition-colors duration-300 hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-16 md:p-5 md:text-base lg:bottom-[134px]"
        >
          Donate
        </Link>
      </section>

      {/* -------------------------------------------------- Global presence */}
      <section className="my-[50px] md:my-[100px]">
        <div className="site-container">
          <SectionTitle className="mb-5 text-center md:mb-[50px]">Our Global Presence</SectionTitle>
          <div className="mx-auto flex w-full max-w-[970px] flex-col items-center lg:flex-row lg:gap-20">
            <div
              data-aos="fade-up"
              className="mb-5 flex w-full flex-wrap items-center justify-center gap-[10px] rounded-[8px] border border-gray-50 bg-surface p-[10px] sm:mb-10 lg:-mt-20 lg:mb-0 lg:max-w-[180px] lg:flex-col lg:border-none lg:bg-transparent lg:p-0"
            >
              {site.countries.map((country) => (
                <Link
                  key={country.name}
                  href="/global-presence"
                  className="flex items-center justify-center gap-1 rounded-[4px] bg-white p-2 shadow-lg transition-all duration-300 hover:shadow-xl lg:w-full lg:justify-start"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={country.name}
                    width={15}
                    height={15}
                    src={opt(country.flag, 256)}
                    className="h-[15px] w-[15px] object-contain"
                  />
                  <p className="text-xs font-semibold leading-[18px] text-gray-600">{country.name}</p>
                </Link>
              ))}
            </div>
            <div className="flex w-full flex-col items-center">
              <div data-aos="fade-up" className="relative z-40 w-full max-w-[690px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt="World map highlighting the countries where SAF works"
                  width={691}
                  height={483}
                  loading="lazy"
                  src="/images/world-map.svg"
                  className="h-auto w-full max-w-[690px]"
                />
              </div>
              <div
                data-aos="fade-up"
                className="mt-5 flex w-full max-w-[400px] items-center justify-center gap-3 rounded-[10px] border border-gray-50 bg-surface p-2 sm:mt-[50px]"
              >
                <div className="flex items-center justify-center gap-1">
                  <div className="h-[18px] w-[18px] shrink-0 rounded-full border-[2px] border-gray-50 bg-green-600" />
                  <p className="w-fit text-xs font-normal leading-[18px] text-gray-600">Current Countries</p>
                </div>
                <div className="h-4 w-0.5 rounded-full bg-gray-50" />
                <div className="flex items-center justify-center gap-1">
                  <div className="h-[18px] w-[18px] shrink-0 rounded-full border-[2px] border-gray-50 bg-green-400" />
                  <p className="w-fit text-xs font-normal leading-[18px] text-gray-600">
                    Previously Covered Countries
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- Our work */}
      <section className="relative">
        <div className="relative bg-[#1A5245]/95 py-[50px] md:py-[100px]">
          <div className="site-container">
            <div className="w-full">
              <SectionTitle light className="text-center">
                Our work
              </SectionTitle>
              <div className="grid w-full grid-cols-1 gap-5 pt-10 sm:grid-cols-2 xl:grid-cols-3 xl:pt-[50px]">
                {home.ourWork.map((card) => (
                  <Link
                    key={card.title}
                    href={card.href}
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
                        <p className="mb-[24px] hidden text-base font-normal leading-[26px] lg:block">
                          {card.text}
                        </p>
                        <span className="hidden w-fit flex-row items-center gap-2 border-b-2 border-b-white stroke-white pb-[10px] text-base font-semibold leading-[24px] text-white lg:flex">
                          <span>Learn more</span>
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
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          loading="lazy"
          src={opt(`${MEDIA}/2025/02/bacground-cover.jpg`, 1920)}
          className="absolute inset-0 -z-10 h-full w-full object-cover object-bottom"
        />
      </section>

      {/* -------------------------------------------------------- About SAF */}
      <section className="my-10 md:my-[100px]">
        <div className="site-container">
          <SectionTitle className="mb-5 border-b border-gray-50 pb-6 md:mb-[30px]">About SAF</SectionTitle>
          <p
            data-aos="fade-up"
            className="mb-[30px] text-lg font-medium leading-[28px] text-gray-800 sm:text-justify md:mb-10 md:text-[22px] md:leading-[32px]"
          >
            The Sustainable Agriculture Foundation (SAF), formerly known as the Syngenta Foundation for
            Sustainable Agriculture (SFSA), boasts a remarkable 45-year legacy as a Swiss-based
            not-for-profit organization. SAF delivers demand-led innovations in agriculture, ensuring
            sustainable market access. It spearheaded groundbreaking projects across agriculture,
            climate change, risk mitigation, carbon offset, nutrition, and rural economic development.
            These initiatives have positively impacted over millions of smallholder farmers through
            strategic collaborations with local, regional, and international partners.
          </p>
          <div data-aos="fade-up">
            <ButtonLink href="/about-us/who-we-are">Learn More About SAF</ButtonLink>
          </div>
        </div>
      </section>

      {/* ------------------------------------------ Vision / mission / values */}
      <section className="my-10 h-full md:my-[100px]">
        <div className="site-container" data-aos="fade-up">
          <div className="flex h-full w-full flex-col gap-[30px] rounded-[16px] bg-surface p-[10px] sm:p-5 md:gap-10 md:p-[40px] xl:flex-row-reverse xl:items-center xl:gap-[60px] xl:pl-[30px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="Mission vision banner"
              loading="lazy"
              src={opt(`${MEDIA}/2025/02/mission-vision-banner-scaled.jpeg`, 1200)}
              className="aspect-[31/24] h-full w-full rounded-[14px] object-cover xl:aspect-[587/550] xl:max-w-[587px] xl:rounded-none xl:rounded-r-[16px]"
            />
            <div className="flex w-full flex-col gap-[10px] md:gap-5 lg:flex-row xl:flex-col xl:gap-[10px]">
              {visionCards.map((card) => (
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

      {/* ------------------------------------------------------- Our impact */}
      <section className="my-10 md:my-[100px]">
        <div className="site-container">
          <SectionTitle className="mb-10 text-center md:mb-20">Our Impact</SectionTitle>
          <CounterGrid items={home.counters} />
        </div>
      </section>

      {/* ----------------------------------------------------- Director note */}
      <section className="bg-surface py-[50px] md:py-20">
        <div className="site-container">
          <div className="mx-auto flex w-full flex-col items-center gap-[30px] md:flex-row md:justify-center md:gap-[60px] xl:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-aos="fade-up"
              alt="Simon Winter"
              loading="lazy"
              src={opt(`${MEDIA}/2025/02/directors-avatar.png`, 640)}
              className="aspect-square h-[200px] w-[200px] shrink-0 rounded-full object-cover xl:h-[260px] xl:w-[260px]"
            />
            <div data-aos="fade-up" className="flex w-full max-w-[812px] flex-col">
              <QuoteIcon className="mb-3 h-12 w-12" />
              <p className="pb-[30px] text-lg font-normal italic leading-[28px] text-gray-800 lg:text-[22px] lg:leading-[32px]">
                Our Foundation network is accelerating support for first-mile entrepreneurs, helping
                under-served, pre-commercial smallholders access needed innovations and fully engage in
                market systems. We place a strong emphasis on empowering women as both entrepreneurs
                and farmers. Looking ahead, we aim to expand the range of climate-smart innovations and
                the scale at which they can enhance smallholders’ diversification, productivity, and
                resilience.
              </p>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-xl font-semibold leading-[32px] text-gray-400 lg:text-2xl lg:leading-[36px]">
                  Simon Winter
                </h3>
                <p className="text-sm font-normal leading-[22px] text-gray-400">
                  Executive Director – Sustainable Agriculture Foundations International Association
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Videos */}
      <section className="my-[50px] md:py-[100px]">
        <div className="site-container">
          <SectionTitle className="text-center">How Sustainable Farming Transforms</SectionTitle>
          <VideoSection videos={home.videos} />
        </div>
      </section>

      {/* -------------------------------------------------------------- SDGs */}
      <section className="bg-surface py-[50px] md:py-[100px]">
        <div className="site-container lg:px-[95px]">
          <SectionTitle className="text-center normal-case">Our contribution to the SDGs</SectionTitle>
          <SdgGrid items={home.sdgs} />
        </div>
      </section>

      {/* ---------------------------------------------------------- Partners */}
      <section className="my-[50px] md:my-[100px]">
        <div className="site-container lg:px-[95px]">
          <SectionTitle className="text-center">Our Partners</SectionTitle>
          <div className="my-10 grid w-full grid-cols-2 gap-5 sm:grid-cols-3 md:my-[50px] md:grid-cols-4 lg:grid-cols-5 lg:gap-10">
            {home.partners.map((logo) => (
              <div
                key={logo}
                data-aos="fade-up"
                className="group flex h-[62px] w-full items-center justify-center rounded-[6px] border border-gray-300 px-[18px] py-[10px] transition-all duration-300 hover:shadow-xs sm:h-[108px] sm:px-8 sm:py-[22px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt="Partner logo"
                  loading="lazy"
                  src={opt(logo, 384)}
                  className="h-full w-full object-contain grayscale transition-all duration-300 group-hover:grayscale-0"
                />
              </div>
            ))}
          </div>
          <div data-aos="fade-up">
            <ButtonLink href="/donors-and-partners" className="mx-auto capitalize">
              Explore all partners
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- Blogs */}
      <section className="overflow-hidden bg-surface py-[50px] md:py-[80px]">
        <div className="site-container">
          <div className="flex w-full flex-row items-center justify-between gap-4">
            <SectionTitle>Blogs &amp; Insights</SectionTitle>
            <div data-aos="fade-up" className="flex shrink-0 justify-end">
              <ButtonLink href="/blogs-and-articles" className="capitalize">
                View all
              </ButtonLink>
            </div>
          </div>
          {posts.length > 0 ? (
            <BlogSlider posts={posts} />
          ) : (
            <p className="mt-[30px] border-t border-gray-50 pt-10 text-base leading-[26px] text-gray-600">
              No posts have been published yet. Sign in to the partner portal to publish the first
              article.
            </p>
          )}
        </div>
      </section>

      <CtaBand />
    </div>
  );
}
