import { CoverImage } from "@/components/blog/articles/CoverImage";
import styles from "./EmptySearchDogs.module.css";
import { emptySearchDogs } from "./empty-search-dogs";

/** Decorative dog artwork shared by empty search and category states. */
export function EmptySearchDogs({ variantKey = "blog-search-empty" }: { variantKey?: string }) {
  const variantIndex = Array.from(variantKey).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  ) % emptySearchDogs.length;
  const dog = emptySearchDogs[variantIndex];

  return (
    <div
      className={styles.emptySearchDogs}
      data-component="empty-search-dogs"
      data-dog-variant={dog.name}
      aria-hidden="true"
    >
      <span className={styles.dogArtwork}>
        <CoverImage
          src={`/blog/search-empty/${dog.name}.webp`}
          alt=""
          width={dog.width}
          height={dog.height}
          sizes="(max-width: 767px) 44vw, 176px"
          unoptimized
        />
      </span>
    </div>
  );
}
