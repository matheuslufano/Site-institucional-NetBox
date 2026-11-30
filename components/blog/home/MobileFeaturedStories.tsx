import { ArticleCarousel } from "./ArticleCarousel";
import { CoverImage } from "@/components/blog/articles/CoverImage";
import { articlePath } from "@/lib/blog/catalog";
import type { BlogArticle } from "@/types/blog";
import Link from "next/link";
import styles from "./MobileFeaturedStories.module.css";

/** Compact mobile entry point; the desktop hero remains the full editorial carousel. */
export function MobileFeaturedStories({
  articles,
}: {
  articles: BlogArticle[];
}) {
  const stories = articles.slice(0, 10);
  if (!stories.length) return null;

  return (
    <section className={styles.section} data-ui="mobile-featured-stories">
      <ArticleCarousel
        compact
        overlayControls
        label="Escolha sua próxima história"
        showCompactCount
        showPagination
        heading={
          <header className={styles.heading}>
            <div>
              <h2>Escolha sua próxima história</h2>
              <p>Navegue por conteúdos que conectam tecnologia, entretenimento e cultura nerd.</p>
            </div>
          </header>
        }
      >
        {stories.map((article) => (
          <article className={styles.storyCard} key={article.id}>
            <Link href={articlePath(article)}>
              <span className={styles.cover}>
                <CoverImage
                  src={article.cover}
                  alt={article.coverAlt}
                  fill
                  sizes="(max-width: 767px) 25vw, 120px"
                />
              </span>
              <h3>{article.title}</h3>
            </Link>
          </article>
        ))}
      </ArticleCarousel>
    </section>
  );
}
