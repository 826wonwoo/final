"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  COURSE_MENU_CATEGORIES,
  TOTAL_CATEGORIES_COUNT,
  TOTAL_SUB_ITEMS_COUNT,
} from "@/lib/constants/course-menu";

export function CourseSidebar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("college");
  const selectedSubItem = searchParams.get("dept");

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(COURSE_MENU_CATEGORIES.map((c) => [c.id, true]))
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return COURSE_MENU_CATEGORIES;

    return COURSE_MENU_CATEGORIES.map((cat) => {
      const catMatches = cat.label.toLowerCase().includes(q);
      const matchingSubs = cat.subItems.filter((sub) =>
        sub.label.toLowerCase().includes(q)
      );
      if (catMatches) return cat;
      if (matchingSubs.length > 0) return { ...cat, subItems: matchingSubs };
      return null;
    }).filter((cat): cat is NonNullable<typeof cat> => cat !== null);
  }, [searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectAll = () => {
    router.push("/");
    setMobileOpen(false);
  };

  const handleSelectCategory = (catId: string) => {
    router.push(`/?college=${encodeURIComponent(catId)}`);
    setMobileOpen(false);
  };

  const handleSelectSubItem = (catId: string, subId: string) => {
    router.push(
      `/?college=${encodeURIComponent(catId)}&dept=${encodeURIComponent(subId)}`
    );
    setMobileOpen(false);
  };

  const isAllSelected = selectedCategory === null && selectedSubItem === null;

  return (
    <>
      {/* 모바일 상단 메뉴 열기 버튼 */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="메뉴 열기"
        className="fixed top-3 left-3 z-40 inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white/95 px-3 py-2 text-xs font-semibold text-zinc-800 shadow-md backdrop-blur-xs md:hidden dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-100"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
        대학/학과
      </button>

      {/* 모바일 배경 오버레이 */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 shrink-0 flex-col border-r border-zinc-200 bg-[#f8f9fa] text-zinc-800 select-none transition-transform duration-200 md:static md:translate-x-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
      {/* 상단 헤더 */}
      <div className="flex items-center gap-2.5 px-4 pt-4 pb-3">
        <img
          src="/INU.png"
          alt="인천대학교 로고"
          className="h-8 w-8 shrink-0 rounded-full object-contain"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
            인천대학교
          </p>
          <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
            대학 및 학과(부) 탐색
          </p>
        </div>
      </div>

      {/* 검색창 */}
      <div className="px-3 pb-3">
        <div className="relative flex items-center">
          <svg
            className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="대학 또는 학과 검색..."
            className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 pr-3 pl-8 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      {/* 전체 버튼 */}
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={handleSelectAll}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
            isAllSelected
              ? "bg-[#004b93] text-white"
              : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-200"
          }`}
        >
          <span className="flex items-center gap-2">
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h6v6H4V6zm10 0h6v6h-6V6zM4 16h6v4H4v-4zm10 0h6v4h-6v-4z"
              />
            </svg>
            전체
          </span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
              isAllSelected
                ? "bg-zinc-700 text-zinc-200"
                : "bg-zinc-100 text-zinc-500"
            }`}
          >
            ALL
          </span>
        </button>
      </div>

      {/* 섹션 라벨 */}
      <div className="px-4 pb-1.5 text-[11px] font-medium text-zinc-400">
        대학(원) 목록 ({filteredCategories.length})
      </div>

      {/* 메뉴 리스트 */}
      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        <ul className="space-y-1">
          {filteredCategories.map((category) => {
            const isExpanded = !!expandedIds[category.id];
            const isCatActive =
              selectedCategory === category.id && selectedSubItem === null;

            return (
              <li key={category.id}>
                <button
                  type="button"
                  onClick={() => {
                    toggleExpand(category.id);
                    handleSelectCategory(category.id);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs font-semibold transition-colors ${
                    isCatActive
                      ? "bg-zinc-200/80 text-zinc-900"
                      : "text-zinc-700 hover:bg-zinc-200/50"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <svg
                      className="h-3.5 w-3.5 shrink-0 text-zinc-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.8}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 14l9-5-9-5-9 5 9 5z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                      />
                    </svg>
                    <span className="truncate">{category.label}</span>
                  </span>

                  <span className="flex items-center gap-1.5">
                    <span className="rounded bg-zinc-200/70 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                      {category.subItems.length}
                    </span>
                    <svg
                      className={`h-3 w-3 text-zinc-400 transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </span>
                </button>

                {isExpanded && (
                  <ul className="mt-0.5 space-y-0.5 pl-6">
                    {category.subItems.map((sub) => {
                      const isSubActive =
                        selectedCategory === category.id &&
                        selectedSubItem === sub.id;

                      return (
                        <li key={sub.id}>
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectSubItem(category.id, sub.id)
                            }
                            className={`w-full truncate rounded-md px-2 py-1 text-left text-[11px] transition-colors ${
                              isSubActive
                                ? "bg-[#004b93] font-medium text-white"
                                : "text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
                            }`}
                          >
                            {sub.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* 하단 푸터 */}
      <div className="border-t border-zinc-200 px-4 py-2.5 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        전체 {TOTAL_CATEGORIES_COUNT}개 대학 · {TOTAL_SUB_ITEMS_COUNT}개 학과(부)
      </div>
    </aside>
    </>
  );
}
