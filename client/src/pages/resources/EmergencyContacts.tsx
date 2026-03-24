import { useTranslation } from "@/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft, Phone, Shield, Heart, AlertTriangle, Globe, Users } from "lucide-react";

export default function EmergencyContacts() {
  const { t, language } = useTranslation();
  const isVi = language === "vi";

  const contacts = isVi ? [
    {
      icon: AlertTriangle,
      title: "Khẩn cấp (Cảnh sát, Cứu thương, Cứu hỏa)",
      phone: "000",
      desc: "Gọi trong trường hợp nguy hiểm đến tính mạng hoặc tội phạm đang xảy ra.",
      color: "#DC2626",
    },
    {
      icon: Shield,
      title: "Đường dây Cảnh sát (không khẩn cấp)",
      phone: "131 444",
      desc: "Báo cáo tội phạm không khẩn cấp, mất đồ, hoặc yêu cầu thông tin.",
      color: "#1B4965",
    },
    {
      icon: Heart,
      title: "Lifeline - Hỗ trợ tâm lý 24/7",
      phone: "13 11 14",
      desc: "Hỗ trợ khủng hoảng và phòng chống tự tử. Hoạt động 24/7.",
      color: "#7B2D8E",
    },
    {
      icon: Phone,
      title: "Đại sứ quán Việt Nam tại Canberra",
      phone: "(02) 6286 6059",
      desc: "Hỗ trợ lãnh sự cho công dân Việt Nam tại Úc.",
      color: "#2D6A4F",
    },
    {
      icon: Globe,
      title: "Study Adelaide - Hỗ trợ sinh viên",
      phone: "(08) 8110 1460",
      desc: "Dịch vụ hỗ trợ miễn phí cho du học sinh tại Adelaide.",
      color: "#8B1A1A",
    },
    {
      icon: Users,
      title: "VISA Adelaide",
      phone: "bchvisa@gmail.com",
      desc: "Hội Du học sinh Việt Nam tại Adelaide. Liên hệ khi cần hỗ trợ từ cộng đồng.",
      color: "#8B1A1A",
    },
  ] : [
    {
      icon: AlertTriangle,
      title: "Emergency (Police, Ambulance, Fire)",
      phone: "000",
      desc: "Call for life-threatening situations or crimes in progress.",
      color: "#DC2626",
    },
    {
      icon: Shield,
      title: "Police Assistance (Non-emergency)",
      phone: "131 444",
      desc: "Report non-urgent crimes, lost property, or request information.",
      color: "#1B4965",
    },
    {
      icon: Heart,
      title: "Lifeline - 24/7 Crisis Support",
      phone: "13 11 14",
      desc: "Crisis support and suicide prevention. Available 24/7.",
      color: "#7B2D8E",
    },
    {
      icon: Phone,
      title: "Vietnamese Embassy in Canberra",
      phone: "(02) 6286 6059",
      desc: "Consular assistance for Vietnamese citizens in Australia.",
      color: "#2D6A4F",
    },
    {
      icon: Globe,
      title: "Study Adelaide - Student Support",
      phone: "(08) 8110 1460",
      desc: "Free support services for international students in Adelaide.",
      color: "#8B1A1A",
    },
    {
      icon: Users,
      title: "VISA Adelaide",
      phone: "bchvisa@gmail.com",
      desc: "Vietnamese International Students of Adelaide. Contact for community support.",
      color: "#8B1A1A",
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
            {isVi ? "Liên hệ Khẩn cấp" : "Emergency Contacts"}
          </h1>
          <p className="text-white/70 mt-2">
            {isVi ? "Số điện thoại và liên hệ quan trọng cho du học sinh" : "Important phone numbers and contacts for international students"}
          </p>
        </div>
      </div>

      <div className="container py-8 max-w-4xl mx-auto">
        <div className="space-y-4">
          {contacts.map((contact, i) => (
            <Card key={i} className="bg-white">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${contact.color}15` }}>
                  <contact.icon className="h-6 w-6" style={{ color: contact.color }} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{contact.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{contact.desc}</p>
                  <div className="inline-flex items-center gap-2 bg-[#FDF6E3] px-3 py-1.5 rounded-lg">
                    <Phone className="h-3.5 w-3.5 text-[#8B1A1A]" />
                    <span className="font-semibold text-[#8B1A1A]">{contact.phone}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 p-4 bg-white rounded-xl text-sm text-muted-foreground text-center">
          <p className="font-medium text-foreground">
            {isVi ? "Trong trường hợp khẩn cấp, luôn gọi 000 trước." : "In an emergency, always call 000 first."}
          </p>
        </div>
      </div>
    </div>
  );
}
