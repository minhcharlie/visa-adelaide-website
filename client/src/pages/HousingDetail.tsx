import { trpc } from "@/lib/trpc";
import { IMAGES } from "@/lib/constants";
import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useParams } from "wouter";
import { ArrowLeft, MapPin, BedDouble, Bath, Phone, Mail, User, Calendar, Loader2 } from "lucide-react";

export default function HousingDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id || "0");
  const { t, language } = useTranslation();
  const locale = language === "vi" ? "vi-VN" : "en-AU";
  const { data: listing, isLoading } = trpc.housing.getById.useQuery({ id }, { enabled: id > 0 });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF6E3]">
        <Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDF6E3]">
        <h2 className="text-2xl font-bold mb-4">{t.housingDetail.notFound}</h2>
        <Link href="/housing">
          <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">{t.housingDetail.backToHousing}</Button>
        </Link>
      </div>
    );
  }

  const images = (listing.imageUrls as string[]) || [];

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      {/* Image */}
      <div className="relative h-[40vh] min-h-[300px]">
        <img
          src={images[0] || IMAGES.studentHousing}
          alt={listing.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute top-4 left-4">
          <Link href="/housing" className="inline-flex items-center gap-1 bg-white/90 backdrop-blur-sm text-foreground px-3 py-1.5 rounded-full text-sm hover:bg-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="text-xs font-medium text-[#8B1A1A] bg-[#8B1A1A]/10 px-2 py-1 rounded-full capitalize">{t.propertyTypes[listing.propertyType as keyof typeof t.propertyTypes] || listing.propertyType}</span>
                  <h1 className="text-2xl md:text-3xl font-bold mt-3">{listing.title}</h1>
                  <div className="flex items-center gap-1 mt-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {listing.suburb}{listing.address ? `, ${listing.address}` : ""}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-[#8B1A1A]">${listing.pricePerWeek}</div>
                  <div className="text-sm text-muted-foreground">{t.common.perWeek}</div>
                </div>
              </div>

              <div className="flex gap-6 py-4 border-y border-border">
                <div className="flex items-center gap-2">
                  <BedDouble className="h-5 w-5 text-[#8B1A1A]" />
                  <span className="font-medium">{listing.bedrooms}</span>
                  <span className="text-muted-foreground text-sm">{t.common.bed}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Bath className="h-5 w-5 text-[#8B1A1A]" />
                  <span className="font-medium">{listing.bathrooms}</span>
                  <span className="text-muted-foreground text-sm">{t.common.bath}</span>
                </div>
                {listing.availableFrom && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-[#8B1A1A]" />
                    <span className="text-sm">{t.housingDetail.availableFrom} {new Date(listing.availableFrom).toLocaleDateString(locale)}</span>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <h2 className="text-lg font-semibold mb-3">Description</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{listing.description}</p>
              </div>
            </div>
          </div>

          {/* Sidebar - Contact */}
          <div className="space-y-6">
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">{t.housingDetail.contactInfo}</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#8B1A1A]/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-[#8B1A1A]" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">{t.common.contact}</div>
                      <div className="font-medium">{listing.contactName}</div>
                    </div>
                  </div>
                  {listing.contactPhone && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#8B1A1A]/10 flex items-center justify-center">
                        <Phone className="h-5 w-5 text-[#8B1A1A]" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">{t.common.phone}</div>
                        <a href={`tel:${listing.contactPhone}`} className="font-medium text-[#8B1A1A] hover:underline">{listing.contactPhone}</a>
                      </div>
                    </div>
                  )}
                  {listing.contactEmail && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#8B1A1A]/10 flex items-center justify-center">
                        <Mail className="h-5 w-5 text-[#8B1A1A]" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">{t.common.email}</div>
                        <a href={`mailto:${listing.contactEmail}`} className="font-medium text-[#8B1A1A] hover:underline">{listing.contactEmail}</a>
                      </div>
                    </div>
                  )}
                </div>
                <Button className="w-full mt-6 bg-[#8B1A1A] hover:bg-[#6B1414] text-white">
                  <Mail className="h-4 w-4 mr-2" /> {t.common.contactNow}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
