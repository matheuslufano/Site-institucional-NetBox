import { FeaturedNews } from "@/components/blog/home/FeaturedNews";
import { ArticleCard } from "@/components/blog/articles/ArticleCard";
import {
  BLOG_PATH,
  blogHref,
  normalizeSearch,
} from "@/lib/blog/catalog";
import type { BlogArticle, BlogCategory } from "@/types/blog";
import { CATEGORY_PAGE_SIZE, CATEGORY_TOPIC_BATCH_SIZE } from "@/lib/blog/navigation";
import Link from "next/link";
import {
  FiArrowLeft,
  FiArrowRight,
  FiBookOpen,
  FiFilter,
  FiGrid,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { CategorySort } from "./CategorySort";
import { FeaturedCard } from "./FeaturedCard";
import { EmptySearchDogs } from "@/components/blog/search/EmptySearchDogs";
import styles from "./CategoryPage.module.css";

type Props = {
  category: BlogCategory;
  query: string;
  group: string;
  order: string;
  topics: string[];
  selectedTopics: string[];
  results: BlogArticle[];
  page: number;
  maxPage: number;
};

/** Category identity, shared opening, GET filters and pagination without duplicate listing cards. */
export function CategoryPage({
  category,
  query,
  group,
  order,
  topics,
  selectedTopics,
  results,
  page,
  maxPage,
}: Props) {
  const heroArticles = results.slice(0, 10);
  const hasHero = heroArticles.length > 0;
  const hasTopicFilters = selectedTopics.length > 0;
  const pageSize = hasTopicFilters ? CATEGORY_TOPIC_BATCH_SIZE : CATEGORY_PAGE_SIZE;
  const displayed = hasTopicFilters
    ? results.slice(0, page * pageSize)
    : results.slice((page - 1) * pageSize, page * pageSize);
  const spotlight = displayed.slice(0, 3);
  const gridArticles = displayed.slice(3);
  const firstResult = hasTopicFilters ? 1 : (page - 1) * pageSize + 1;
  const pageNumbers = Array.from(
    new Set([1, maxPage, page - 1, page, page + 1]),
  )
    .filter((number) => number >= 1 && number <= maxPage)
    .sort((a, b) => a - b);

  return (
    <div
      data-ui="blog-category"
      data-category={category.id}
      className={styles.page}
    >
      <h1 className="sr-only">{category.label}</h1>
      {hasHero && (
        <FeaturedNews
          latestArticles={heroArticles}
          layout={category.id === "tecnologia" ? "background" : "poster"}
          expandableSummary={category.id === "filmes"}
          label={"Destaques de " + category.label}
        />
      )}

      <div className={styles.archive}>
        <section
          className={styles.filters}
          aria-labelledby="category-search-title"
          data-section="category-search-filters"
        >
          <div className={styles.filterTop}>
            <div className={styles.filterHeading}>
              <span>
                <FiFilter aria-hidden="true" />
              </span>
              <div>
                <h2 id="category-search-title">Encontre sua próxima leitura</h2>
                <p>Explore os assuntos ou procure algo específico.</p>
              </div>
            </div>
            <form
              action={BLOG_PATH}
              method="get"
              className={styles.search}
              role="search"
              aria-label={"Pesquisar em " + category.label}
            >
              <input type="hidden" name="categoria" value={category.id} />
              {group && <input type="hidden" name="grupo" value={group} />}
              {selectedTopics.map((topic) => <input key={topic} type="hidden" name="tema" value={topic} />)}
              {order !== "recentes" && (
                <input type="hidden" name="ordem" value={order} />
              )}
              <label className="sr-only" htmlFor="category-query">
                Buscar artigos em {category.label}
              </label>
              <input
                key={query}
                id="category-query"
                type="search"
                name="q"
                defaultValue={query}
                maxLength={160}
                placeholder={"Buscar em " + category.label + "…"}
              />
              <button type="submit" aria-label={"Buscar em " + category.label}>
                <FiSearch aria-hidden="true" />
              </button>
            </form>
          </div>
          <div className={styles.toolbar}>
            <nav className={styles.topics} aria-label="Filtrar por gênero">
              <Link
                href={blogHref(category.id, "", 1, group, order)}
                aria-current={!query && !hasTopicFilters ? "page" : undefined}
              >
                <FiGrid aria-hidden="true" />
                Todos
              </Link>
              {topics.map((topic) => {
                const isSelected = selectedTopics.some(
                  (selectedTopic) => normalizeSearch(selectedTopic) === normalizeSearch(topic),
                );
                const nextTopics = isSelected
                  ? selectedTopics.filter((selectedTopic) => normalizeSearch(selectedTopic) !== normalizeSearch(topic))
                  : [...selectedTopics, topic];
                return (
                  <Link
                    key={topic}
                    href={blogHref(category.id, query, 1, group, order, nextTopics) + "#publicacoes"}
                    aria-current={isSelected ? "true" : undefined}
                  >
                    <FiBookOpen aria-hidden="true" />
                    {topic}
                  </Link>
                );
              })}
            </nav>
            <CategorySort
              category={category.id}
              query={query}
              group={group}
              order={order}
              selectedTopics={selectedTopics}
            />
          </div>
        </section>

        <section
          className={styles.listing}
          id="publicacoes"
          aria-labelledby="latest-title"
        >
          <div className={styles.results}>
            <div>
              <span className={styles.eyebrow}>Para continuar explorando</span>
              <h2 id="latest-title">
                {hasTopicFilters
                  ? "Resultados dos assuntos"
                  : query ? "Resultados da busca" : "Artigos de " + category.label}
              </h2>
            </div>
            <span className={styles.count} role="status">
              <FiBookOpen aria-hidden="true" />
              {results.length} {results.length === 1 ? "artigo" : "artigos"}
            </span>
          </div>
          {(query || hasTopicFilters) && (
            <div className={styles.querySummary}>
              <span>
                {query && <>Resultados para <strong>“{query}”</strong></>}
                {query && hasTopicFilters && " · "}
                {hasTopicFilters && <>Assuntos: <strong>{selectedTopics.join(", ")}</strong></>}
              </span>
              <Link href={blogHref(category.id, "", 1, group, order)}>
                <FiX aria-hidden="true" />
                Limpar filtros
              </Link>
            </div>
          )}

          {displayed.length ? (
            <>
              {hasTopicFilters ? (
                <div className={styles.topicResultsGrid} data-ui="category-topic-results">
                  {displayed.map((article) => (
                    <div key={article.id} className={styles.topicResultsCard}>
                      <ArticleCard article={article} archive />
                    </div>
                  ))}
                </div>
              ) : (
                <>
              <div
                className={styles.spotlight}
                data-ui="category-spotlight"
                data-count={spotlight.length}
              >
                {spotlight.map((article) => (
                  <FeaturedCard
                    key={article.id}
                    article={article}
                    columns={spotlight.length}
                  />
                ))}
              </div>
              {gridArticles.length > 0 && (
                <div className={styles.archiveGrid} data-ui="category-grid">
                  {gridArticles.map((article) => (
                    <div key={article.id} className={styles.archiveCard}>
                      <ArticleCard article={article} archive />
                    </div>
                  ))}
                </div>
              )}
                </>
              )}
            </>
          ) : (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>
                <FiSearch aria-hidden="true" />
              </span>
              <h3>Nenhum artigo encontrado</h3>
              <p>
                Tente outra palavra ou limpe os filtros para explorar esta
                categoria.
              </p>
              <EmptySearchDogs variantKey={query || selectedTopics.join("-") || category.id} />
              <Link href={blogHref(category.id)}>
                <FiArrowLeft aria-hidden="true" />
                Ver artigos da categoria
              </Link>
            </div>
          )}

          {results.length > 0 && (
            <footer className={styles.pageFooter} data-topic-filtered={hasTopicFilters}>
              <p>
                Exibindo{" "}
                <strong>
                  {firstResult}–{Math.min(page * pageSize, results.length)}
                </strong>{" "}
                de {results.length} artigos
              </p>
              {hasTopicFilters && page < maxPage && (
                <Link
                  className={styles.loadMoreTopics}
                  href={blogHref(category.id, query, page + 1, group, order, selectedTopics) + "#publicacoes"}
                >
                  Carregar mais artigos <FiArrowRight aria-hidden="true" />
                </Link>
              )}
              <nav
                className={styles.pagination}
                hidden={hasTopicFilters}
                aria-label="Paginação da categoria"
              >
                {page > 1 ? (
                  <Link
                    className={styles.pageArrow}
                    href={
                      blogHref(category.id, query, page - 1, group, order) +
                      "#publicacoes"
                    }
                    aria-label="Página anterior"
                  >
                    <FiArrowLeft aria-hidden="true" />
                  </Link>
                ) : (
                  <span
                    className={styles.pageArrow}
                    aria-disabled="true"
                    aria-label="Página anterior indisponível"
                  >
                    <FiArrowLeft aria-hidden="true" />
                  </span>
                )}
                {pageNumbers.map((number, index) => (
                  <span key={number} className={styles.pageNumber}>
                    {index > 0 && number - pageNumbers[index - 1] > 1 && (
                      <span className={styles.pageGap} aria-hidden="true">
                        …
                      </span>
                    )}
                    {number === page ? (
                      <span
                        className={styles.currentPage}
                        aria-current="page"
                        aria-label={"Página " + number}
                      >
                        {number}
                      </span>
                    ) : (
                      <Link
                        href={
                          blogHref(category.id, query, number, group, order) +
                          "#publicacoes"
                        }
                        aria-label={"Página " + number}
                      >
                        {number}
                      </Link>
                    )}
                  </span>
                ))}
                {page < maxPage ? (
                  <Link
                    className={styles.pageArrow}
                    href={
                      blogHref(category.id, query, page + 1, group, order) +
                      "#publicacoes"
                    }
                    aria-label="Próxima página"
                  >
                    <FiArrowRight aria-hidden="true" />
                  </Link>
                ) : (
                  <span
                    className={styles.pageArrow}
                    aria-disabled="true"
                    aria-label="Próxima página indisponível"
                  >
                    <FiArrowRight aria-hidden="true" />
                  </span>
                )}
              </nav>
              <span className={styles.pageLabel}>
                Página {page} de {maxPage}
              </span>
            </footer>
          )}
        </section>
      </div>
    </div>
  );
}
