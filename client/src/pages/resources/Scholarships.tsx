import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, GraduationCap, DollarSign, Award, BookOpen } from "lucide-react";

export default function Scholarships() {
  const { t, language } = useTranslation();
  const isVi = language === "vi";

  const sections = isVi ? [
    {
      icon: Award,
      title: "Học bổng của trường Đại học",
      desc: "Các trường đại học tại Adelaide thường cung cấp học bổng cho sinh viên quốc tế dựa trên thành tích học tập.",
    },
    {
      icon: DollarSign,
      title: "Học bổng Chính phủ Úc",
      desc: "Chương trình Australia Awards và Endeavour Scholarships dành cho sinh viên quốc tế xuất sắc.",
    },
    {
      icon: GraduationCap,
      title: "Học bổng dựa trên nhu cầu",
      desc: "Nhiều tổ chức cung cấp hỗ trợ tài chính cho sinh viên gặp khó khăn về kinh tế.",
    },
    {
      icon: BookOpen,
      title: "Mẹo ứng tuyển",
      desc: "Hướng dẫn cách viết đơn xin học bổng hiệu quả, thư giới thiệu và bài luận cá nhân.",
    },
  ] : [
    {
      icon: Award,
      title: "University Scholarships",
      desc: "Adelaide universities often provide scholarships for international students based on academic merit.",
    },
    {
      icon: DollarSign,
      title: "Australian Government Scholarships",
      desc: "Australia Awards and Endeavour Scholarships for outstanding international students.",
    },
    {
      icon: GraduationCap,
      title: "Need-based Scholarships",
      desc: "Various organisations offer financial support for students facing economic hardship.",
    },
    {
      icon: BookOpen,
      title: "Application Tips",
      desc: "Guide on writing effective scholarship applications, reference letters, and personal essays.",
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
            {isVi ? "Hướng dẫn Học bổng" : "Scholarship Guide"}
          </h1>
          <p className="text-white/70 mt-2">
            {isVi ? "Tìm cơ hội học bổng cho du học sinh Việt Nam" : "Find scholarship opportunities for Vietnamese students"}
          </p>
        </div>
      </div>

      <div className="container py-8 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {sections.map((section, i) => (
            <Card key={i} className="bg-white">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: "#2D6A4F15" }}>
                  <section.icon className="h-6 w-6 text-[#2D6A4F]" />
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
              {isVi ? "Xem tin tức về Học bổng" : "Read Scholarship News"}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {isVi ? "Cập nhật thông tin học bổng mới nhất từ cộng đồng VISA Adelaide" : "Stay updated with the latest scholarship opportunities from VISA Adelaide"}
            </p>
            <Link href="/news?category=scholarship">
              <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">
                {isVi ? "Xem tin Học bổng" : "View Scholarship News"} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <div className="mt-6 p-4 bg-white rounded-xl text-sm text-muted-foreground">
          <p className="font-medium text-foreground mb-1">
            {isVi ? "Tìm kiếm học bổng:" : "Search for scholarships:"}
          </p>
          <ul className="space-y-1">
            <li>• <a href="https://www.studyinaustralia.gov.au/english/australian-education/scholarships" target="_blank" rel="noopener noreferrer" className="text-[#8B1A1A] hover:underline">Study in Australia - Scholarships</a></li>
            <li>• <a href="https://www.adelaide.edu.au/scholarships" target="_blank" rel="noopener noreferrer" className="text-[#8B1A1A] hover:underline">University of Adelaide Scholarships</a></li>
            <li>• <a href="https://www.unisa.edu.au/scholarship" target="_blank" rel="noopener noreferrer" className="text-[#8B1A1A] hover:underline">UniSA Scholarships</a></li>
            <li>• <a href="https://www.flinders.edu.au/scholarships" target="_blank" rel="noopener noreferrer" className="text-[#8B1A1A] hover:underline">Flinders University Scholarships</a></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
