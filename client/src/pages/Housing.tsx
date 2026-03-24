import { trpc } from "@/lib/trpc";
import { IMAGES } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Home, MapPin, BedDouble, Bath, ArrowLeft, Loader2, Plus, Search } from "lucide-react";
import { useState, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useTranslation } from "@/i18n";

export default function Housing() {
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const [propertyType, setPropertyType] = useState("all");
  const [suburb, setSuburb] = useState("");
  const input = useMemo(() => ({
    limit: 20, offset: 0,
    propertyType: propertyType === "all" ? undefined : propertyType,
    suburb: suburb || undefined,
  }), [propertyType, suburb]);
  const { data: listings, isLoading } = trpc.housing.list.useQuery(input);

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      {/* Header */}
      <div className="bg-[#8B1A1A] text-white py-12">
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.common.backToHome}
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">{t.housingPage.title}</h1>
              <p className="text-white/70 mt-2">{t.housingPage.subtitle}</p>
            </div>
            {isAuthenticated ? (
              <Link href="/housing/new">
                <Button className="bg-[#F2C94C] text-[#8B1A1A] hover:bg-[#E0B83A] font-semibold">
                  <Plus className="h-4 w-4 mr-1" /> {t.housingPage.postListing}
                </Button>
              </Link>
            ) : (
              <a href={getLoginUrl()}>
                <Button className="bg-[#F2C94C] text-[#8B1A1A] hover:bg-[#E0B83A] font-semibold">
                  {t.housingPage.signInToPost}
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-border sticky top-16 z-40">
        <div className="container py-3 flex flex-wrap gap-2 items-center">
          <div className="flex gap-2 overflow-x-auto flex-1">
            {Object.entries(t.propertyTypes).map(([key, label]) => (
              <Button
                key={key}
                variant={propertyType === key ? "default" : "ghost"}
                size="sm"
                onClick={() => setPropertyType(key)}
                className={propertyType === key ? "bg-[#8B1A1A] text-white hover:bg-[#6B1414] shrink-0" : "text-foreground hover:bg-[#FDF6E3] shrink-0"}
              >
                {label}
              </Button>
            ))}
          </div>
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t.housingPage.searchSuburb}
              value={suburb}
              onChange={e => setSuburb(e.target.value)}
              className="pl-9 w-full sm:w-48"
            />
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="container py-8">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" />
          </div>
        ) : listings && listings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map(listing => (
              <Link key={listing.id} href={`/housing/${listing.id}`}>
                <Card className="group h-full hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer bg-white">
                  <div className="aspect-video bg-muted overflow-hidden relative">
                    <img
                      src={(listing.imageUrls as string[])?.[0] || IMAGES.studentHousing}
                      alt={listing.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 right-3 bg-[#8B1A1A] text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                      ${listing.pricePerWeek}{t.common.perWeek}
                    </div>
                  </div>
                  <CardContent className="p-5">
                    <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-[#8B1A1A] transition-colors">{listing.title}</h3>
                    <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      {listing.suburb}
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <BedDouble className="h-4 w-4" /> {listing.bedrooms} {t.common.bed}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bath className="h-4 w-4" /> {listing.bathrooms} {t.common.bath}
                      </span>
                      <span className="capitalize text-xs bg-[#F2C94C]/20 text-[#8B1A1A] px-2 py-0.5 rounded-full font-medium">{listing.propertyType}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl">
            <Home className="h-16 w-16 text-[#8B1A1A]/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t.housingPage.noListingsFound}</h3>
            <p className="text-muted-foreground mb-4">
              {suburb ? t.housingPage.noListingsMatch : t.housingPage.noListingsAvailable}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
