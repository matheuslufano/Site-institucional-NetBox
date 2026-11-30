"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FiCheck, FiSliders } from "react-icons/fi";
import { blogHref } from "@/lib/blog/navigation";
import styles from "./CategoryPage.module.css";

type Props = { category: string; query: string; group: string; order: string; selectedTopics?: string[] };

const sortOptions = [
  { value: "recentes", label: "Mais recentes" },
  { value: "antigas", label: "Mais antigas" },
  { value: "destaques", label: "Em destaque" },
] as const;

/** Sorting preserves category/search state and starts at page one. */
export function CategorySort({ category, query, group, order, selectedTopics = [] }: Props) {
  const router = useRouter();
  const sortRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const currentLabel = sortOptions.find((option) => option.value === order)?.label ?? sortOptions[0].label;

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !sortRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={sortRef} className={styles.sort} aria-busy={pending}>
      <button
        ref={triggerRef}
        id="category-sort-trigger"
        className={styles.sortButton}
        type="button"
        aria-label={`Ordenação atual: ${currentLabel}. Abrir opções`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="category-sort-options"
        disabled={pending}
        onClick={() => setOpen((current) => !current)}
      >
        <FiSliders aria-hidden="true" />
        <span className={styles.sortCurrentLabel}>{currentLabel}</span>
      </button>
      {open && (
        <div id="category-sort-options" className={styles.sortMenu} role="menu" aria-label="Ordenar publicações">
          {sortOptions.map((option) => (
            <button
              key={option.value}
              className={styles.sortOption}
              type="button"
              role="menuitemradio"
              aria-checked={order === option.value}
              disabled={pending}
              onClick={() => {
                setOpen(false);
                if (order !== option.value) {
                  startTransition(() =>
                    router.push(blogHref(category, query, 1, group, option.value, selectedTopics), {
                      scroll: false,
                    }),
                  );
                }
              }}
            >
              {option.label}
              {order === option.value && <FiCheck aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
