import React, { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import useDebouncedValue from "../hooks/useDebouncedValue";
import { fetchProductsPaged } from "../services/pagedApi";
import ProductCard from "./ProductCard";

const PAGE_SIZE = 24; // a bit larger for grids

export default function ProductList() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 400);

  const [pages, setPages] = useState([]);   // Product[][]
  const [pageIndex, setPageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLast, setIsLast] = useState(false);

  const items = useMemo(() => pages.flat(), [pages]);

  // First page (on query change)
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    fetchProductsPaged({ q: debouncedQuery, page: 0, size: PAGE_SIZE })
      .then((data) => {
        if (cancelled) return;
        setPages([data.content || []]);
        setPageIndex(0);
        setIsLast(Boolean(data.last));
      })
      .catch((e) => console.error("Error fetching products:", e))
      .finally(() => !cancelled && setIsLoading(false));
    return () => { cancelled = true; };
  }, [debouncedQuery]);

  // Infinite scroll
  const sentinelRef = useRef(null);
  useEffect(() => {
    if (!sentinelRef.current) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isLoading && !isLast) {
        setIsLoading(true);
        fetchProductsPaged({ q: debouncedQuery, page: pageIndex + 1, size: PAGE_SIZE })
          .then((data) => {
            setPages((prev) => [...prev, data.content || []]);
            setPageIndex((p) => p + 1);
            setIsLast(Boolean(data.last));
          })
          .catch((e) => console.error("Error fetching more products:", e))
          .finally(() => setIsLoading(false));
      }
    }, { rootMargin: "240px" });
    obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [debouncedQuery, isLoading, isLast, pageIndex]);

  const navigate = useNavigate();

  return (
    <div>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb mb-2">
          <li className="breadcrumb-item">
            <NavLink to="/">Products</NavLink>
          </li>
        </ol>
      </nav>

      {/* Search */}
      <div className="mb-3">
        <input
          className="form-control form-control-lg"
          placeholder="Search by title, description, price, or image URL…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Grid */}
      <div className="row g-3">
        {items.map((p) => (
          <div className="col-6 col-sm-4 col-md-3 col-lg-2" key={p.id}>
            <ProductCard
              product={p}
              onClick={() => navigate(`/${p.id}`)}
            />
          </div>
        ))}
      </div>

      {/* Infinite scroll sentinel & states */}
      <div ref={sentinelRef} style={{ height: 8 }} />

      {isLoading && <div className="text-center text-secondary py-3">Loading…</div>}
      {isLast && items.length > 0 && <div className="text-center text-muted py-3">No more results.</div>}

      {/* Keep your Add button */}
      <div className="mt-3">
        <NavLink className="btn btn-primary" to="/new">Add</NavLink>
      </div>
    </div>
  );
}