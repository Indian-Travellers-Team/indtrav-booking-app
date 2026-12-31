import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { searchPackages } from '../api/searchService';
import type { SearchResult } from '../types/packageTypes';
import '../styles/PackageSearch.css';

const MIN_CHARS = 2;
const DEBOUNCE_MS = 350;

const PackageSearch: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [searched, setSearched] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < MIN_CHARS) {
      setResults([]);
      setSearched(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await searchPackages(q, controller.signal);
        setResults(data.results);
        setSearched(true);
        setActive(-1);
        setLoading(false);
      } catch (err) {
        if (axios.isCancel(err)) return;
        setResults([]);
        setSearched(true);
        setLoading(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const go = (r: SearchResult) => {
    setOpen(false);
    navigate(`/packages/${r.slug}/`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      const target = results[active >= 0 ? active : 0];
      if (target) go(target);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showPanel = open && query.trim().length >= MIN_CHARS;

  return (
    <div className="pkg-search" ref={wrapRef}>
      <div className="pkg-search__box">
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input
          type="search"
          className="pkg-search__input"
          placeholder="Search trips, e.g. Kasol, Kedarkantha, Spiti…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          aria-label="Search trips"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls="pkg-search-list"
          autoComplete="off"
        />
        {loading && <span className="pkg-search__spinner" aria-hidden="true" />}
      </div>

      {showPanel && (
        <ul className="pkg-search__panel" id="pkg-search-list" role="listbox">
          {loading && results.length === 0 && (
            <li className="pkg-search__note">Searching…</li>
          )}
          {!loading && searched && results.length === 0 && (
            <li className="pkg-search__note">
              No trips found for “{query.trim()}”. Try another destination.
            </li>
          )}
          {results.map((r, i) => (
            <li
              key={r.id}
              role="option"
              aria-selected={i === active}
              className={`pkg-search__item${i === active ? ' is-active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(r)}
            >
              {r.image ? (
                <img src={r.image} alt="" loading="lazy" />
              ) : (
                <span className="pkg-search__ph" />
              )}
              <div className="pkg-search__meta">
                <span className="pkg-search__name">{r.name}</span>
                <span className="pkg-search__sub">
                  {r.location} · {r.days}D/{r.nights}N
                  {r.starting_price != null &&
                    ` · from ₹${r.starting_price.toLocaleString('en-IN')}`}
                </span>
              </div>
              {r.match === 'related' && (
                <span className="pkg-search__tag">Similar</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PackageSearch;
