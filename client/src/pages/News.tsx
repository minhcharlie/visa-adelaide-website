import { trpc } from "@/lib/trpc";
import { IMAGES } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Newspaper, Clock, ArrowLeft, Loader2 } from "lucide-react";
import { useState, useMemo } from "react";
import { useTranslation } from "@/i18n";

export default function News() {
  const { t, language } = useTranslation();
  const locale = language === "vi" ? "vi-VN" : "en-AU";
  const [category, setCategory] = useState("all");
  const input = useMemo(() => ({ limit: 20, offset: 0, category: category === "all" ? undefined : category }), [category]);
  const { data: articles, isLoading } = trpc.news.list.useQuery(input);

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      {/* Header */}
      <div className="bg-[#8B1A1A] text-white py-12">
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.common.backToHome}
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold">{t.newsPage.title}</h1>
          <p className="text-white/70 mt-2 max-w-xl">
            {t.newsPage.subtitle}
          </p>
        </div>
      </div>

      {/* Category Filters */}
      <div className="bg-white border-b border-border sticky top-16 z-40">
        <div className="container py-3 flex gap-2 overflow-x-auto">
          {Object.entries(t.newsCategories).map(([key, label]) => (
            <Button
              key={key}
              variant={category === key ? "default" : "ghost"}
              size="sm"
              onClick={() => setCategory(key)}
              className={category === key ? "bg-[#8B1A1A] text-white hover:bg-[#6B1414] shrink-0" : "text-foreground hover:bg-[#FDF6E3] shrink-0"}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      <div className="container py-8">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" />
          </div>
        ) : articles && articles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map(article => (
              <Link key={article.id} href={`/news/${article.id}`}>
                <Card className="group h-full hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer bg-white">
                  <div className="aspect-video bg-muted overflow-hidden">
                    <img
                      src={article.imageUrl || IMAGES.communityEvent}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-5">
                    <span className="text-xs font-medium text-[#8B1A1A] bg-[#8B1A1A]/10 px-2 py-1 rounded-full">
                      {t.newsCategories[article.category as keyof typeof t.newsCategories] || article.category}
                    </span>
                    <h3 className="font-semibold text-lg mt-3 mb-2 line-clamp-2 group-hover:text-[#8B1A1A] transition-colors">{article.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-3">{article.summary}</p>
                    <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" }) : t.common.draft}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl">
            <Newspaper className="h-16 w-16 text-[#8B1A1A]/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t.newsPage.noArticlesFound}</h3>
            <p className="text-muted-foreground">
              {category !== "all" ? t.newsPage.noArticlesInCategory : t.newsPage.noArticlesPublished}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
