import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, ExternalLink, MapPin } from "lucide-react";

export default function Universities() {
  const { t, language } = useTranslation();
  const isVi = language === "vi";

  const universities = [
    {
      name: "University of Adelaide",
      nameVi: "Đại học Adelaide",
      desc: "Group of Eight research university, founded in 1874. Known for engineering, sciences, and health.",
      descVi: "Đại học thuộc nhóm Group of Eight, thành lập năm 1874. Nổi tiếng về kỹ thuật, khoa học và y tế.",
      location: "North Terrace, Adelaide CBD",
      url: "https://www.adelaide.edu.au",
    },
    {
      name: "University of South Australia (UniSA)",
      nameVi: "Đại học Nam Úc (UniSA)",
      desc: "South Australia's largest university. Strong in business, IT, engineering, and health sciences.",
      descVi: "Đại học lớn nhất Nam Úc. Mạnh về kinh doanh, CNTT, kỹ thuật và khoa học sức khỏe.",
      location: "City West & Mawson Lakes, Adelaide",
      url: "https://www.unisa.edu.au",
    },
    {
      name: "Flinders University",
      nameVi: "Đại học Flinders",
      desc: "Innovative research university located in Bedford Park. Known for medicine, nursing, and social sciences.",
      descVi: "Đại học nghiên cứu sáng tạo tại Bedford Park. Nổi tiếng về y khoa, điều dưỡng và khoa học xã hội.",
      location: "Bedford Park, Adelaide",
      url: "https://www.flinders.edu.au",
    },
    {
      name: "Torrens University Australia",
      nameVi: "Đại học Torrens Australia",
      desc: "Private university offering courses in business, design, health, hospitality, and education.",
      descVi: "Đại học tư thục với các ngành kinh doanh, thiết kế, y tế, nhà hàng khách sạn và giáo dục.",
      location: "Wakefield Street, Adelaide CBD",
      url: "https://www.torrens.edu.au",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      <div className="bg-[#8B1A1A] text-white py-12">
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.common.backToHome}
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold">
            {isVi ? "Danh bạ Trường Đại học" : "University Directory"}
          </h1>
          <p className="text-white/70 mt-2">
            {isVi ? "Các trường đại học tại Adelaide dành cho du học sinh" : "Universities in Adelaide for international students"}
          </p>
        </div>
      </div>

      <div className="container py-8 max-w-4xl mx-auto">
        <div className="space-y-4 mb-8">
          {universities.map((uni, i) => (
            <Card key={i} className="bg-white">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{isVi ? uni.nameVi : uni.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{isVi ? uni.descVi : uni.desc}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {uni.location}
                    </div>
                  </div>
                  <a href={uni.url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="border-[#8B1A1A] text-[#8B1A1A] hover:bg-[#8B1A1A] hover:text-white shrink-0">
                      <ExternalLink className="h-3 w-3 mr-1" /> Website
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="bg-white border-[#8B1A1A]/20">
          <CardContent className="p-6 text-center">
            <h3 className="font-semibold text-lg mb-2">
              {isVi ? "Xem tin tức từ các trường Đại học" : "Read University News"}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {isVi ? "Cập nhật thông tin mới nhất từ các trường đại học" : "Stay updated with the latest university announcements"}
            </p>
            <Link href="/news?category=university">
              <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">
                {isVi ? "Xem tin Đại học" : "View University News"} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
