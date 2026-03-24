import { trpc } from "@/lib/trpc";
import { IMAGES, EVENT_TYPES } from "@/lib/constants";
import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useParams } from "wouter";
import { ArrowLeft, MapPin, Clock, Users, Calendar, CheckCircle, Heart, Loader2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";

export default function EventDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id || "0");
  const { t, language } = useTranslation();
  const locale = language === "vi" ? "vi-VN" : "en-AU";
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const { data: event, isLoading } = trpc.events.getById.useQuery({ id }, { enabled: id > 0 });
  const { data: myRsvp } = trpc.events.myRsvp.useQuery({ eventId: id }, { enabled: id > 0 && isAuthenticated });

  const rsvpMutation = trpc.events.rsvp.useMutation({
    onSuccess: () => {
      utils.events.getById.invalidate({ id });
      utils.events.myRsvp.invalidate({ eventId: id });
      toast.success("RSVP updated!");
    },
    onError: () => toast.error("Failed to update RSVP"),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF6E3]">
        <Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDF6E3]">
        <h2 className="text-2xl font-bold mb-4">{t.eventDetail.eventNotFound}</h2>
        <Link href="/events">
          <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">{t.eventDetail.backToEvents}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      {/* Hero */}
      <div className="relative h-[40vh] min-h-[300px]">
        <img
          src={event.imageUrl || IMAGES.communityEvent}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 container pb-8">
          <Link href="/events" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-3 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.eventDetail.backToEvents}
          </Link>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-[#F2C94C] capitalize">
              {t.eventTypes[event.eventType as keyof typeof t.eventTypes] || event.eventType}
            </span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              event.status === "upcoming" ? "bg-green-500/20 text-green-200" :
              event.status === "ongoing" ? "bg-blue-500/20 text-blue-200" :
              "bg-gray-500/20 text-gray-200"
            }`}>
              {event.status === "upcoming" ? t.eventsPage.upcoming : event.status === "ongoing" ? t.eventsPage.happeningNow : event.status}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white">{event.title}</h1>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6 md:p-8">
                <h2 className="text-xl font-semibold mb-4">About This Event</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{event.description}</p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Event Details */}
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">{t.eventDetail.details}</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#8B1A1A]/10 flex items-center justify-center shrink-0">
                      <Calendar className="h-5 w-5 text-[#8B1A1A]" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">{t.common.dateTime}</div>
                      <div className="font-medium">
                        {new Date(event.startDate).toLocaleDateString(locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(event.startDate).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}
                        {event.endDate && ` - ${new Date(event.endDate).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}`}
                      </div>
                    </div>
                  </div>
                  {event.location && (
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#8B1A1A]/10 flex items-center justify-center shrink-0">
                        <MapPin className="h-5 w-5 text-[#8B1A1A]" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">{t.common.location}</div>
                        <div className="font-medium">{event.location}</div>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#8B1A1A]/10 flex items-center justify-center shrink-0">
                      <Users className="h-5 w-5 text-[#8B1A1A]" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">{t.eventDetail.attendees}</div>
                      <div className="font-medium">
                        {event.rsvpCount} {t.eventDetail.going}
                        {event.maxAttendees && ` / ${event.maxAttendees} ${t.common.max}`}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* RSVP */}
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">{t.eventDetail.rsvp}</h3>
                {isAuthenticated ? (
                  <div className="space-y-2">
                    <Button
                      className={`w-full ${myRsvp?.status === "going" ? "bg-green-600 hover:bg-green-700" : "bg-[#8B1A1A] hover:bg-[#6B1414]"} text-white`}
                      onClick={() => rsvpMutation.mutate({ eventId: id, status: "going" })}
                      disabled={rsvpMutation.isPending}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {myRsvp?.status === "going" ? t.eventDetail.goingExclamation : t.eventDetail.imGoing}
                    </Button>
                    <Button
                      variant="outline"
                      className={`w-full ${myRsvp?.status === "interested" ? "border-[#F2C94C] bg-[#F2C94C]/10 text-[#8B1A1A]" : "border-border"}`}
                      onClick={() => rsvpMutation.mutate({ eventId: id, status: "interested" })}
                      disabled={rsvpMutation.isPending}
                    >
                      <Heart className="h-4 w-4 mr-2" />
                      {myRsvp?.status === "interested" ? t.eventDetail.interestedExclamation : t.eventDetail.interested}
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-3">{t.eventDetail.signInToRsvp}</p>
                    <a href={getLoginUrl()}>
                      <Button className="w-full bg-[#8B1A1A] hover:bg-[#6B1414] text-white">{t.eventDetail.signInToRsvp}</Button>
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
