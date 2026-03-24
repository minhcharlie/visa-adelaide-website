import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, FileText, Globe, Shield, Clock } from "lucide-react";

export default function VisaInfo() {
  const { t, language } = useTranslation();
  const isVi = language === "vi";

  const sections = isVi ? [
    {
      icon: FileText,
      title: "Visa Sinh viên (Subclass 500)",
      desc: "Visa phổ biến nhất cho du học sinh. Cho phép học tập toàn thời gian tại Úc với quyền làm việc giới hạn.",
    },
    {
      icon: Clock,
      title: "Visa Tốt nghiệp (Subclass 485)",
      desc: "Visa tạm trú sau khi tốt nghiệp, cho phép bạn ở lại Úc để làm việc sau khi hoàn thành chương trình học.",
    },
    {
      icon: Shield,
      title: "Bảo hiểm y tế OSHC",
      desc: "Bảo hiểm sức khỏe cho du học sinh là bắt buộc. Tìm hiểu các gói bảo hiểm phù hợp nhất.",
    },
    {
      icon: Globe,
      title: "Quyền làm việc",
      desc: "Du học sinh được phép làm việc tối đa 48 giờ/2 tuần trong thời gian học và không giới hạn trong kỳ nghỉ.",
    },
  ] : [
    {
      icon: FileText,
      title: "Student Visa (Subclass 500)",
      desc: "The most common visa for international students. Allows full-time study in Australia with limited work rights.",
    },
    {
      icon: Clock,
      title: "Graduate Visa (Subclass 485)",
      desc: "Temporary visa after graduation, allowing you to stay in Australia for work after completing your studies.",
    },
    {
      icon: Shield,
      title: "OSHC Health Insurance",
      desc: "Overseas Student Health Cover is mandatory for international students. Learn about the best plans available.",
    },
    {
      icon: Globe,
      title: "Work Rights",
      desc: "International students can work up to 48 hours per fortnight during study and unlimited hours during breaks.",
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
            {isVi ? "Thông tin Visa" : "Visa Information"}
          </h1>
          <p className="text-white/70 mt-2">
            {isVi ? "Hướng dẫn visa và quy định cho du học sinh Việt Nam tại Adelaide" : "Visa guides and regulations for Vietnamese students in Adelaide"}
          </p>
        </div>
      </div>

      <div className="container py-8 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {sections.map((section, i) => (
            <Card key={i} className="bg-white">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: "#8B1A1A15" }}>
                  <section.icon className="h-6 w-6 text-[#8B1A1A]" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{section.title}</h3>
                <p className="text-sm text-muted-foreground">{section.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="bg-white border-[#8B1A1A]/20">
          <CardContent className="p-6 text-center">
            <h3 className="font-semibold text-lg mb-2">
              {isVi ? "Xem tin tức mới nhất về Visa" : "Read the latest Visa news"}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {isVi ? "Cập nhật chính sách visa mới nhất từ cộng đồng VISA Adelaide" : "Stay updated with the latest visa policy changes from VISA Adelaide"}
            </p>
            <Link href="/news?category=visa_policy">
              <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">
                {isVi ? "Xem tin tức Visa" : "View Visa News"} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <div className="mt-6 p-4 bg-white rounded-xl text-sm text-muted-foreground">
          <p className="font-medium text-foreground mb-1">
            {isVi ? "Nguồn thông tin chính thức:" : "Official sources:"}
          </p>
          <ul className="space-y-1">
            <li>• <a href="https://immi.homeaffairs.gov.au" target="_blank" rel="noopener noreferrer" className="text-[#8B1A1A] hover:underline">Department of Home Affairs</a></li>
            <li>• <a href="https://www.studyadelaide.com" target="_blank" rel="noopener noreferrer" className="text-[#8B1A1A] hover:underline">Study Adelaide</a></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
