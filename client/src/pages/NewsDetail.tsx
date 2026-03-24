import { trpc } from "@/lib/trpc";
import { IMAGES, NEWS_CATEGORIES } from "@/lib/constants";
import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Link, useParams } from "wouter";
import { ArrowLeft, Clock, User, Loader2 } from "lucide-react";
import { Streamdown } from "streamdown";

export default function NewsDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id || "0");
  const { t, language } = useTranslation();
  const locale = language === "vi" ? "vi-VN" : "en-AU";
  const { data: article, isLoading } = trpc.news.getById.useQuery({ id }, { enabled: id > 0 });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF6E3]">
        <Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDF6E3]">
        <h2 className="text-2xl font-bold mb-4">{t.newsDetail.notFound}</h2>
        <Link href="/news">
          <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">{t.newsDetail.backToNews}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      {/* Hero Image */}
      <div className="relative h-[40vh] min-h-[300px]">
        <img
          src={article.imageUrl || IMAGES.communityEvent}
          alt={article.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 container pb-8">
          <Link href="/news" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-3 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.newsDetail.backToNews}
          </Link>
          <span className="block text-xs font-medium text-[#F2C94C] mb-2">
            {t.newsCategories[article.category as keyof typeof t.newsCategories] || article.category}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-white">{article.title}</h1>
          <div className="flex items-center gap-4 mt-3 text-white/70 text-sm">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" }) : t.common.draft}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-8">
        <div className="max-w-3xl mx-auto bg-white rounded-xl p-6 md:p-10 shadow-sm">
          {article.summary && (
            <p className="text-lg text-muted-foreground mb-6 border-l-4 border-[#F2C94C] pl-4 italic">
              {article.summary}
            </p>
          )}
          <div className="prose prose-lg max-w-none">
            <Streamdown>{article.content}</Streamdown>
          </div>
        </div>
      </div>
    </div>
  );
}
