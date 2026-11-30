"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { FiArrowLeft, FiRefreshCw } from "react-icons/fi";
import { BLOG_PATH } from "@/lib/blog/catalog";
import { emptySearchDogs } from "@/components/blog/search/empty-search-dogs";
import styles from "./BlogError.module.css";

type BlogErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** Blog route fallback with a dog illustration matched consistently to this error. */
export default function BlogError({ error, reset }: BlogErrorProps) {
  useEffect(() => {
    console.error("Blog route error:", error);
  }, [error]);

  const variantSeed = error.digest ?? error.name;
  const dogIndex = Array.from(variantSeed).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  ) % emptySearchDogs.length;
  const dog = emptySearchDogs[dogIndex];

  return (
    <main id="blog-error-state" className={styles.page} data-component="blog-error-state">
      <section className={styles.card} aria-labelledby="blog-error-title" role="alert">
        <span className={styles.eyebrow}>BLOG NETBOX</span>
        <div className={styles.dogArtwork}>
          <Image
            src={`/blog/search-empty/${dog.name}.webp`}
            alt="Cachorrinho Netbox acompanhando a recuperação da página"
            width={dog.width}
            height={dog.height}
            sizes="(max-width: 767px) 54vw, 220px"
            unoptimized
          />
        </div>
        <h1 id="blog-error-title">Não conseguimos abrir esta página</h1>
        <p>Algo saiu do caminho. Tente novamente ou volte para as publicações.</p>
        <div className={styles.actions}>
          <button id="blog-error-retry-button" className={styles.retryButton} type="button" onClick={reset}>
            <FiRefreshCw aria-hidden="true" />
            Tentar novamente
          </button>
          <Link id="blog-error-back-link" className={styles.backLink} href={BLOG_PATH}>
            <FiArrowLeft aria-hidden="true" />
            Voltar ao Blog
          </Link>
        </div>
      </section>
    </main>
  );
}
