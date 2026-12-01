import { NextReading } from "./NextReading";
import { CategoryStrip } from "./CategoryStrip";
import { RecommendationSection } from "./RecommendationSection";
import { ArticleCarousel } from "./ArticleCarousel";
import { LoadMoreNews } from "./LoadMoreNews";
import { ArticleCard } from "@/components/blog/articles/ArticleCard";
import { NewsCard } from "@/components/blog/articles/NewsCard";
import { CategoryPage } from "@/components/blog/categories/CategoryPage";
import { FeaturedNews } from "@/components/blog/home/FeaturedNews";
import { MobileFeaturedStories } from "@/components/blog/home/MobileFeaturedStories";
import type { Metadata } from "next";
import Link from "next/link";
import { BsRocket } from "react-icons/bs";

import {
  BLOG_PATH,
  PAGE_SIZE,
  blogHref,
  categories,
  editorialGroups,
  filterArticles,
  normalizeSearch,
  resolveCategory,
  visibleArticles,
} from "@/lib/blog/catalog";
import styles from "@/styles/blog/Blog.module.css";
import { getBlogArticles, hasBlogApi } from "@/lib/blog/repository";
import { CATEGORY_PAGE_SIZE, CATEGORY_TOPIC_BATCH_SIZE } from "@/lib/blog/navigation";

const HOME_INITIAL_NEWS_SIZE = 3;
const HOME_NEWS_GRID_BATCH_SIZE = 3;

type Query = {
  grupo?: string | string[];
  categoria?: string | string[];
  q?: string | string[];
  pagina?: string | string[];
  ordem?: string | string[];
  tema?: string | string[];
};
export type BlogPageProps = { searchParams: Promise<Query> };
const scalar = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : "";

export async function generateBlogMetadata({
  searchParams,
}: BlogPageProps): Promise<Metadata> {
  const params = await searchParams;
  const category = categories.find(
    (item) => item.id === resolveCategory(scalar(params.categoria)),
  );
  const title = category
    ? category.label + " | Blog Netbox"
    : "Blog Netbox | Tecnologia e cultura nerd e pop";
  const description =
    category?.description ??
    "Tecnologia, filmes, séries, HQs, jogos e entretenimento: explore o universo nerd e pop no Blog Netbox.";
  return {
    title,
    description,
    alternates: { canonical: BLOG_PATH },
    robots:
      params.q ||
      params.categoria ||
      params.pagina ||
      params.grupo ||
      params.ordem ||
      params.tema
        ? { index: false, follow: true }
        : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: BLOG_PATH,
      type: "website",
      images: ["/og.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og.jpg"],
    },
  };
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const sourceArticles = await getBlogArticles();
  const params = await searchParams;
  const query = scalar(params.q).trim().slice(0, 160);
  const requestedCategory = scalar(params.categoria);
  const selectedCategory =
    categories.find((item) => item.id === resolveCategory(requestedCategory)) ??
    (sourceArticles.some((article) => article.category === requestedCategory)
      ? { id: requestedCategory, label: requestedCategory, description: "" }
      : undefined);
  const category = selectedCategory?.id ?? "";
  const availableTopics = selectedCategory
    ? [...new Set(
        sourceArticles
          .filter((article) => article.category === selectedCategory.id)
          .map((article) => article.topic)
          .filter((topic): topic is string => Boolean(topic)),
      )]
    : [];
  const requestedTopics = Array.isArray(params.tema)
    ? params.tema
    : params.tema
      ? [params.tema]
      : [];
  const selectedTopics = availableTopics.filter((topic) =>
    requestedTopics.some((requested) => normalizeSearch(requested) === normalizeSearch(topic)),
  );
  const group = editorialGroups.find(
    (item) => item.id === scalar(params.grupo),
  );
  const results = filterArticles(query, category, sourceArticles).filter(
    (article) =>
      (!group || group.ids.includes(article.category)) &&
      (!selectedTopics.length || selectedTopics.includes(article.topic ?? "")),
  );
  const filtered = Boolean(query || category || group || selectedTopics.length);
  const maxPage = Math.max(
    1,
    filtered
      ? Math.ceil(results.length / (selectedCategory
          ? selectedTopics.length ? CATEGORY_TOPIC_BATCH_SIZE : CATEGORY_PAGE_SIZE
          : PAGE_SIZE))
      : Math.ceil(Math.max(0, results.length - HOME_INITIAL_NEWS_SIZE) / HOME_NEWS_GRID_BATCH_SIZE) + 1,
  );
  const rawPage = Number(scalar(params.pagina));
  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0
      ? Math.min(rawPage, maxPage)
      : 1;
  const shownCount = Math.min(
    filtered
      ? page * PAGE_SIZE
      : HOME_INITIAL_NEWS_SIZE + (page - 1) * HOME_NEWS_GRID_BATCH_SIZE,
    results.length,
  );
  const all = visibleArticles(new Date(), sourceArticles);
  const homeCarouselArticles = hasBlogApi
    ? all.filter((article) => article.featured).sort((a, b) =>
        (a.featuredPosition ?? Number.MAX_SAFE_INTEGER) - (b.featuredPosition ?? Number.MAX_SAFE_INTEGER))
    : all.slice(0, 10);
  const featured = [
    ...all.filter((article) => article.featured),
    ...all.filter((article) => !article.featured),
  ].slice(0, 4);
  if (selectedCategory) {
    const requestedOrder = scalar(params.ordem);
    const order = ["antigas", "destaques"].includes(requestedOrder)
      ? requestedOrder
      : "recentes";
    const orderedResults =
      order === "antigas"
        ? [...results].sort((a, b) =>
            a.publishedAt.localeCompare(b.publishedAt),
          )
        : order === "destaques"
          ? [...results].sort((a, b) => Number(b.featured) - Number(a.featured))
          : results;
    return (
      <CategoryPage
        category={selectedCategory}
        query={query}
        group={group?.id ?? ""}
        selectedTopics={selectedTopics}
        results={orderedResults}
        order={order}
        topics={availableTopics}
        page={page}
        maxPage={maxPage}
      />
    );
  }
  return (
    <div className={styles.homePage} data-ui="blog-home-page">
      <h1 className="sr-only">Blog Netbox — tecnologia e cultura nerd e pop</h1>
      {!filtered && homeCarouselArticles.length > 0 && (
        <div id="blog-home-featured">
          <FeaturedNews
            latestArticles={homeCarouselArticles}
            expandableSummary
          />
        </div>
      )}
      {!filtered && <MobileFeaturedStories articles={homeCarouselArticles} />}
      <div className={styles.shell}>
        <div
          className={styles.newsLayout}
          data-sidebar={!filtered ? "true" : undefined}
        >
          <section
            className={styles.feedSection}
            aria-labelledby="latest-title"
            id="publicacoes"
          >
            <div className={styles.sectionHeading}>
              <h2 id="latest-title">
                {filtered ? "Publicações encontradas" : "Mais recentes"}
              </h2>
              <span role="status">
                {results.length} {results.length === 1 ? "artigo" : "artigos"}
              </span>
            </div>
            {!filtered && (
              <p className={styles.mobileFeedIntro}>
                Confira as últimas publicações do Blog Netbox.
              </p>
            )}
            {filtered && (
              <div className={styles.filterSummary}>
                <span>
                  {category
                    ? selectedCategory!.label
                    : (group?.title ?? "Todos os assuntos")}
                  {query ? " · Busca: “" + query + "”" : ""}
                </span>
                <Link href={BLOG_PATH}>Limpar filtros ×</Link>
              </div>
            )}
            {results.length ? (
              <>
                <div className={styles.feed} data-ui="news-timeline">
                  <span
                    className={styles.timelineRocket}
                    data-ui="timeline-rocket"
                    aria-hidden="true"
                  >
                    <BsRocket />
                  </span>
                  {results.slice(0, filtered ? page * PAGE_SIZE : HOME_INITIAL_NEWS_SIZE).map((article) => (
                    <NewsCard key={article.id} article={article} />
                  ))}
                  {!filtered && shownCount > HOME_INITIAL_NEWS_SIZE && (
                    <div className={styles.loadedNewsGrid} data-ui="loaded-news-grid">
                      {results.slice(HOME_INITIAL_NEWS_SIZE, shownCount).map((article) => (
                        <NewsCard key={article.id} article={article} />
                      ))}
                    </div>
                  )}
                </div>
                <LoadMoreNews
                  href={page < maxPage ? blogHref(category, query, page + 1, group?.id) + "#publicacoes" : ""}
                  collapseHref={!filtered && shownCount > HOME_INITIAL_NEWS_SIZE ? BLOG_PATH + "#publicacoes" : undefined}
                  shown={shownCount}
                  total={results.length}
                />
              </>
            ) : (
              <div className={styles.empty}>
                <h3>Nenhum artigo encontrado</h3>
                <p>Tente outra palavra ou escolha uma categoria diferente.</p>
                <Link href={BLOG_PATH} className={styles.secondaryButton}>
                  Limpar busca e filtros
                </Link>
              </div>
            )}
          </section>
          {!filtered && <NextReading articles={featured} />}
        </div>
      </div>
      {!filtered && <CategoryStrip />}
      <div className={styles.shell}>
        {!filtered &&
          editorialGroups.map((group) =>
            group.id === "entretenimento" || group.id === "universo-nerd" ? (
              <RecommendationSection
                key={group.id}
                group={group}
                articles={all
                  .filter((article) => group.ids.includes(article.category))
                  .slice(0, 3)}
              />
            ) : (
              <section
                className={styles.section}
                key={group.title}
                aria-label={group.title}
              >
                <div className={styles.sectionHeading}>
                  <h2>{group.title}</h2>
                  <Link href={blogHref("", "", 1, group.id)}>
                    Ver todos <span className="sr-only">de {group.title}</span>
                    <span aria-hidden="true"> ↗</span>
                  </Link>
                </div>
                <ArticleCarousel label={group.title}>
                  {all
                    .filter((article) => group.ids.includes(article.category))
                    .map((article) => (
                      <ArticleCard key={article.id} article={article} />
                    ))}
                </ArticleCarousel>
              </section>
            ),
          )}
      </div>
    </div>
  );
}
