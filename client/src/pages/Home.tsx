import { IMAGES } from "@/lib/constants";
import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Newspaper, Home as HomeIcon, Briefcase, Calendar, Users, ArrowRight, MapPin, Clock } from "lucide-react";
import { motion } from "framer-motion";

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

export default function Home() {
  const { data: news } = trpc.news.list.useQuery({ limit: 3, offset: 0 });
  const { data: events } = trpc.events.list.useQuery({ limit: 3, offset: 0 });
  const { data: housing } = trpc.housing.list.useQuery({ limit: 3, offset: 0 });
  const { t, language } = useTranslation();
  const locale = language === "vi" ? "vi-VN" : "en-AU";

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-[500px] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${IMAGES.heroBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#8B1A1A]/90 via-[#8B1A1A]/70 to-transparent" />
        <div className="container relative z-10">
          <motion.div className="max-w-2xl" {...fadeIn}>
            <div className="flex items-center gap-3 mb-4">
              <img src={IMAGES.logoWhite} alt="VISA" className="h-16 w-16 object-contain" />
              <div className="h-8 w-px bg-[#F2C94C]/50" />
              <span className="text-[#F2C94C] font-semibold text-sm tracking-wider uppercase">{t.home.est}</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              {t.home.heroTitle1}
              <br />
              <span className="text-[#F2C94C]">{t.home.heroTitle2}</span>
            </h1>
            <p className="text-white/80 text-lg md:text-xl mb-8 leading-relaxed max-w-lg">
              {t.home.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/news">
                <Button size="lg" className="bg-[#F2C94C] text-[#8B1A1A] hover:bg-[#E0B83A] font-semibold shadow-lg">
                  {t.home.exploreNews}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/events">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 backdrop-blur-sm">
                  {t.home.upcomingEvents}
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
        {/* Decorative bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0,40 C360,80 720,0 1080,40 C1260,60 1380,50 1440,40 L1440,80 L0,80 Z" fill="#FDF6E3" />
          </svg>
        </div>
      </section>

      {/* Quick Access Cards */}
      <section className="py-16 bg-[#FDF6E3]">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-[#8B1A1A] mb-2">{t.home.whatWeOffer}</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">{t.home.whatWeOfferDesc}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Newspaper, title: t.home.newsPortal, desc: t.home.newsPortalDesc, href: "/news", color: "#8B1A1A" },
              { icon: HomeIcon, title: t.home.housingTitle, desc: t.home.housingDesc, href: "/housing", color: "#2D6A4F" },
              { icon: Briefcase, title: t.home.jobMatching, desc: t.home.jobMatchingDesc, href: "/jobs", color: "#1B4965" },
              { icon: Calendar, title: t.home.eventsTitle, desc: t.home.eventsDesc, href: "/events", color: "#7B2D8E" },
            ].map((item, i) => (
              <Link key={i} href={item.href}>
                <Card className="group h-full hover:shadow-lg transition-all duration-300 border-none bg-white cursor-pointer hover:-translate-y-1">
                  <CardContent className="p-6 text-center">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 transition-colors"
                      style={{ backgroundColor: `${item.color}15` }}
                    >
                      <item.icon className="h-7 w-7" style={{ color: item.color }} />
                    </div>
                    <h3 className="font-semibold text-lg mb-2 group-hover:text-[#8B1A1A] transition-colors">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="py-16 bg-white">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-[#8B1A1A]">{t.home.latestNews}</h2>
              <p className="text-muted-foreground mt-1">{t.home.latestNewsDesc}</p>
            </div>
            <Link href="/news">
              <Button variant="outline" className="border-[#8B1A1A] text-[#8B1A1A] hover:bg-[#8B1A1A] hover:text-white">
                {t.common.viewAll} <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          {news && news.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {news.map(article => (
                <Link key={article.id} href={`/news/${article.id}`}>
                  <Card className="group h-full hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer">
                    <div className="aspect-video bg-muted overflow-hidden">
                      <img
                        src={article.imageUrl || IMAGES.communityEvent}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-5">
                      <span className="text-xs font-medium text-[#8B1A1A] bg-[#8B1A1A]/10 px-2 py-1 rounded-full">
                        {t.newsCategories[article.category as keyof typeof t.newsCategories] || article.category}
                      </span>
                      <h3 className="font-semibold mt-3 mb-2 line-clamp-2 group-hover:text-[#8B1A1A] transition-colors">{article.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{article.summary}</p>
                      <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString(locale) : t.common.draft}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-[#FDF6E3] rounded-xl">
              <Newspaper className="h-12 w-12 text-[#8B1A1A]/30 mx-auto mb-3" />
              <p className="text-muted-foreground">{t.home.noNewsYet}</p>
            </div>
          )}
        </div>
      </section>

      {/* Featured Housing */}
      <section className="py-16 bg-[#FDF6E3]">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-[#8B1A1A]">{t.home.findHousing}</h2>
              <p className="text-muted-foreground mt-1">{t.home.findHousingDesc}</p>
            </div>
            <Link href="/housing">
              <Button variant="outline" className="border-[#8B1A1A] text-[#8B1A1A] hover:bg-[#8B1A1A] hover:text-white">
                {t.common.browseAll} <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          {housing && housing.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {housing.map(listing => (
                <Link key={listing.id} href={`/housing/${listing.id}`}>
                  <Card className="group h-full hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer">
                    <div className="aspect-video bg-muted overflow-hidden">
                      <img
                        src={(listing.imageUrls as string[])?.[0] || IMAGES.studentHousing}
                        alt={listing.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl font-bold text-[#8B1A1A]">${listing.pricePerWeek}<span className="text-sm font-normal text-muted-foreground">{t.common.perWeek}</span></span>
                        <span className="text-xs bg-[#F2C94C]/20 text-[#8B1A1A] px-2 py-1 rounded-full font-medium capitalize">
                          {t.propertyTypes[listing.propertyType as keyof typeof t.propertyTypes] || listing.propertyType}
                        </span>
                      </div>
                      <h3 className="font-semibold line-clamp-1">{listing.title}</h3>
                      <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        {listing.suburb}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl">
              <HomeIcon className="h-12 w-12 text-[#8B1A1A]/30 mx-auto mb-3" />
              <p className="text-muted-foreground">{t.home.noHousingYet}</p>
              <Link href="/housing">
                <Button className="mt-4 bg-[#8B1A1A] hover:bg-[#6B1414] text-white">{t.home.postListing}</Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-16 bg-white">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-[#8B1A1A]">{t.home.upcomingEventsTitle}</h2>
              <p className="text-muted-foreground mt-1">{t.home.upcomingEventsDesc}</p>
            </div>
            <Link href="/events">
              <Button variant="outline" className="border-[#8B1A1A] text-[#8B1A1A] hover:bg-[#8B1A1A] hover:text-white">
                {t.common.allEvents} <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          {events && events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {events.map(event => (
                <Link key={event.id} href={`/events/${event.id}`}>
                  <Card className="group h-full hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer">
                    <div className="aspect-video bg-muted overflow-hidden relative">
                      <img
                        src={event.imageUrl || IMAGES.communityEvent}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 text-center shadow-sm">
                        <div className="text-xs font-bold text-[#8B1A1A]">
                          {new Date(event.startDate).toLocaleDateString(locale, { month: "short" }).toUpperCase()}
                        </div>
                        <div className="text-lg font-bold text-foreground leading-tight">
                          {new Date(event.startDate).getDate()}
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-5">
                      <span className="text-xs font-medium text-[#8B1A1A] bg-[#8B1A1A]/10 px-2 py-1 rounded-full capitalize">
                        {t.eventTypes[event.eventType as keyof typeof t.eventTypes] || event.eventType}
                      </span>
                      <h3 className="font-semibold mt-3 mb-2 line-clamp-2 group-hover:text-[#8B1A1A] transition-colors">{event.title}</h3>
                      {event.location && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" />
                          {event.location}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-[#FDF6E3] rounded-xl">
              <Calendar className="h-12 w-12 text-[#8B1A1A]/30 mx-auto mb-3" />
              <p className="text-muted-foreground">{t.home.noEventsYet}</p>
            </div>
          )}
        </div>
      </section>

      {/* Stats / Community Banner */}
      <section className="py-16 bg-[#8B1A1A] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-40 h-40 border-2 border-white rounded-full" />
          <div className="absolute bottom-10 right-10 w-60 h-60 border-2 border-white rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 border-2 border-white rounded-full" />
        </div>
        <div className="container relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">{t.home.joinCommunity}</h2>
          <p className="text-white/70 max-w-xl mx-auto mb-10">
            {t.home.joinCommunityDesc}
          </p>
          <div className="grid grid-cols-2 gap-8 max-w-md mx-auto">
            {[
              { icon: Users, value: "30000+", label: t.home.members },
              { icon: Calendar, value: "5+", label: t.home.eventsPerYear },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <stat.icon className="h-8 w-8 text-[#F2C94C] mx-auto mb-2" />
                <div className="text-3xl md:text-4xl font-bold text-[#F2C94C]">{stat.value}</div>
                <div className="text-white/70 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
