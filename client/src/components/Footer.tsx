import { IMAGES } from "@/lib/constants";
import { useTranslation } from "@/i18n";
import { Link } from "wouter";
import { Facebook, Instagram, Mail, MapPin } from "lucide-react";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-[#8B1A1A] text-white">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <img src={IMAGES.logoWhite} alt="VISA" className="h-14 w-14 object-contain" />
              <div>
                <h3 className="font-bold text-lg">VISA Adelaide</h3>
                <p className="text-white/70 text-xs">Vietnamese International Students</p>
              </div>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              {t.footer.tagline}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-[#F2C94C] mb-4">{t.footer.quickLinks}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/news" className="text-white/70 hover:text-[#F2C94C] transition-colors">{t.footer.newsUpdates}</Link></li>
              <li><Link href="/housing" className="text-white/70 hover:text-[#F2C94C] transition-colors">{t.footer.housingListings}</Link></li>
              <li><Link href="/jobs" className="text-white/70 hover:text-[#F2C94C] transition-colors">{t.footer.jobOpportunities}</Link></li>
              <li><Link href="/events" className="text-white/70 hover:text-[#F2C94C] transition-colors">{t.common.events}</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-[#F2C94C] mb-4">{t.footer.resources}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/resources/visa-info" className="text-white/70 hover:text-[#F2C94C] transition-colors">{t.footer.visaInfo}</Link></li>
              <li><Link href="/resources/scholarships" className="text-white/70 hover:text-[#F2C94C] transition-colors">{t.footer.scholarshipGuide}</Link></li>
              <li><Link href="/resources/universities" className="text-white/70 hover:text-[#F2C94C] transition-colors">{t.footer.universityDirectory}</Link></li>
              <li><Link href="/resources/emergency" className="text-white/70 hover:text-[#F2C94C] transition-colors">{t.footer.emergencyContacts}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-[#F2C94C] mb-4">{t.footer.connectWithUs}</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-white/70">
                <MapPin className="h-4 w-4 shrink-0" />
                {t.footer.location}
              </li>
              <li className="flex items-center gap-2 text-white/70">
                <Mail className="h-4 w-4 shrink-0" />
                <a href="mailto:bchvisa@gmail.com" className="hover:text-[#F2C94C] transition-colors">bchvisa@gmail.com</a>
              </li>
            </ul>
            <div className="flex gap-3 mt-4">
              <a href="https://www.facebook.com/visa2000.org" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-white/10 hover:bg-[#F2C94C] hover:text-[#8B1A1A] transition-colors">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="https://www.instagram.com/visa.adelaide/" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-white/10 hover:bg-[#F2C94C] hover:text-[#8B1A1A] transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/20 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-white/50 text-xs">
            &copy; {new Date().getFullYear()} {t.footer.copyright}
          </p>
          <p className="text-white/50 text-xs">
            {t.footer.madeWith}
          </p>
        </div>
      </div>
    </footer>
  );
}
