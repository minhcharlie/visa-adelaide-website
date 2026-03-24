import { trpc } from "@/lib/trpc";
import { IMAGES } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Calendar, MapPin, ArrowLeft, Loader2, Users, Clock } from "lucide-react";
import { useTranslation } from "@/i18n";

export default function Events() {
  const { t, language } = useTranslation();
  const locale = language === "vi" ? "vi-VN" : "en-AU";
  const { data: events, isLoading } = trpc.events.list.useQuery({ limit: 20, offset: 0 });

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      {/* Header */}
      <div className="bg-[#8B1A1A] text-white py-12">
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.common.backToHome}
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold">{t.eventsPage.title}</h1>
          <p className="text-white/70 mt-2">{t.eventsPage.subtitle}</p>
        </div>
      </div>

      {/* Events Grid */}
      <div className="container py-8">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" />
          </div>
        ) : events && events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => (
              <Link key={event.id} href={`/events/${event.id}`}>
                <Card className="group h-full hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer bg-white">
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
                      <div className="text-xl font-bold text-foreground leading-tight">
                        {new Date(event.startDate).getDate()}
                      </div>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        event.status === "upcoming" ? "bg-green-100 text-green-700" :
                        event.status === "ongoing" ? "bg-blue-100 text-blue-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {event.status === "upcoming" ? t.eventsPage.upcoming : event.status === "ongoing" ? t.eventsPage.happeningNow : event.status}
                      </span>
                    </div>
                  </div>
                  <CardContent className="p-5">
                    <span className="text-xs font-medium text-[#8B1A1A] bg-[#8B1A1A]/10 px-2 py-1 rounded-full capitalize">
                      {t.eventTypes[event.eventType as keyof typeof t.eventTypes] || event.eventType}
                    </span>
                    <h3 className="font-semibold text-lg mt-3 mb-2 line-clamp-2 group-hover:text-[#8B1A1A] transition-colors">{event.title}</h3>
                    <div className="space-y-1.5 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(event.startDate).toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {event.location}
                        </div>
                      )}
                      {event.maxAttendees && (
                        <div className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {t.eventsPage.maxAttendees.replace("{count}", String(event.maxAttendees))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl">
            <Calendar className="h-16 w-16 text-[#8B1A1A]/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t.eventsPage.noUpcomingEvents}</h3>
            <p className="text-muted-foreground">{t.eventsPage.stayTuned}</p>
          </div>
        )}
      </div>
    </div>
  );
}
