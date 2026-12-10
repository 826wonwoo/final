"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { CourseRow } from "@/lib/courses-data";
import {
  DonutChart,
  HorizontalBarChart,
  VerticalBarChart,
} from "@/components/dashboard-charts";
import { ThemeToggle } from "@/components/theme-toggle";

const DAYS = ["월", "화", "수", "목", "금", "토"] as const;

export function CourseDashboard({ courses }: { courses: CourseRow[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedCollege = searchParams.get("college");
  const selectedDept = searchParams.get("dept");

  const [tableSearch, setTableSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiText, setAiText] = useState("");
  const [aiError, setAiError] = useState("");

  const [myTimetable, setMyTimetable] = useState<CourseRow[]>([]);
  const [isTimetableOpen, setIsTimetableOpen] = useState(false);
  const [isHoneyOpen, setIsHoneyOpen] = useState(false);
  const [isEmptyRoomOpen, setIsEmptyRoomOpen] = useState(false);
  const [emptyDay, setEmptyDay] = useState<string>("월");
  const [emptyHour, setEmptyHour] = useState<string>("10");
  const [chartTab, setChartTab] = useState<"category" | "time" | "eval" | "all">(
    "category"
  );

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      if (selectedCollege && (c["대학(원)"] || "교양") !== selectedCollege) {
        return false;
      }
      if (selectedDept && c["학과(부)"] !== selectedDept) {
        return false;
      }
      return true;
    });
  }, [courses, selectedCollege, selectedDept]);

  const stats = useMemo(() => {
    const totalCourses = filteredCourses.length;
    let totalEnrolled = 0;
    let totalCapacity = 0;
    let foreignCount = 0;

    const byCategoryCount: Record<string, number> = {};
    const byCategoryEnrolled: Record<string, number> = {};
    const byMethod: Record<string, number> = {};
    const byCredit: Record<string, number> = {};
    const byProf: Record<string, number> = {};
    const byDay: Record<string, number> = {
      월: 0,
      화: 0,
      수: 0,
      목: 0,
      금: 0,
      토: 0,
    };
    const byHour: Record<string, number> = {};
    const byCollege: Record<
      string,
      { count: number; enrolled: number; capacity: number; foreign: number }
    > = {};
    let totalMale = 0;
    let totalFemale = 0;
    const byBuilding: Record<string, number> = {};
    const byEval: Record<string, number> = {};
    const byPeriodType: Record<string, number> = {};

    for (const c of filteredCourses) {
      const enrolled = c.수강 ?? 0;
      const capacity = c.정원 ?? 0;
      const isForeign = c.원어강의 === "Y";
      totalEnrolled += enrolled;
      totalCapacity += capacity;
      if (isForeign) foreignCount++;
      totalMale += c["수강(남)"] ?? 0;
      totalFemale += c["수강(여)"] ?? 0;

      const roomStr = (c.강의실 || "").trim();
      if (roomStr) {
        const building = roomStr.split("-")[0].split("[")[0].trim() || "기타";
        byBuilding[building] = (byBuilding[building] || 0) + 1;
      }

      const evalType = (c.성적평가 || "").trim() || "기타";
      byEval[evalType] = (byEval[evalType] || 0) + 1;

      const periodType = (c.교시유형 || "").trim() || "기타";
      byPeriodType[periodType] = (byPeriodType[periodType] || 0) + 1;

      const cat = c.이수구분 || "기타";
      byCategoryCount[cat] = (byCategoryCount[cat] || 0) + 1;
      byCategoryEnrolled[cat] = (byCategoryEnrolled[cat] || 0) + enrolled;

      const method = c.수업유형 || "기타";
      byMethod[method] = (byMethod[method] || 0) + 1;

      const creditLabel = c.학점 != null ? `${c.학점}학점` : "기타";
      byCredit[creditLabel] = (byCredit[creditLabel] || 0) + 1;

      const prof = (c.담당교수 || "").trim();
      if (prof && prof !== "미배정") {
        byProf[prof] = (byProf[prof] || 0) + 1;
      }

      const timeStr = c["시간표(시간)"] || c["시간표(교시)"] || "";
      for (const day of DAYS) {
        if (timeStr.includes(day)) {
          byDay[day]++;
        }
      }

      const hourMatches = timeStr.match(/\((\d{2}):\d{2}~/g);
      if (hourMatches) {
        const seenHours = new Set<string>();
        for (const m of hourMatches) {
          const h = parseInt(m.slice(1, 3), 10);
          const bucket = h >= 18 ? "18시+" : `${String(h).padStart(2, "0")}시`;
          if (!seenHours.has(bucket)) {
            seenHours.add(bucket);
            byHour[bucket] = (byHour[bucket] || 0) + 1;
          }
        }
      }

      const col = c["대학(원)"] || "교양";
      if (!byCollege[col]) {
        byCollege[col] = { count: 0, enrolled: 0, capacity: 0, foreign: 0 };
      }
      byCollege[col].count++;
      byCollege[col].enrolled += enrolled;
      byCollege[col].capacity += capacity;
      if (isForeign) byCollege[col].foreign++;
    }

    const avgFillRate =
      totalCapacity > 0 ? (totalEnrolled / totalCapacity) * 100 : 0;
    const foreignRatio =
      totalCourses > 0 ? (foreignCount / totalCourses) * 100 : 0;

    const categoryCountData = Object.entries(byCategoryCount)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value }));

    const categoryAvgEnrolledData = Object.entries(byCategoryCount)
      .map(([label, count]) => ({
        label,
        value: Math.round((byCategoryEnrolled[label] / count) * 10) / 10,
      }))
      .sort((a, b) => b.value - a.value);

    const methodData = Object.entries(byMethod)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label, value]) => ({ label, value }));

    const creditData = Object.entries(byCredit)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label, value]) => ({ label, value }));

    const profTop8Data = Object.entries(byProf)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([label, value]) => ({ label, value }));

    const dayData = DAYS.map((day) => ({ label: day, value: byDay[day] }));

    const hourData = Object.entries(byHour)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([label, value]) => ({ label, value }));

    const collegeSummary = Object.entries(byCollege)
      .map(([college, v]) => ({
        college,
        count: v.count,
        enrolled: v.enrolled,
        fillRate: v.capacity > 0 ? (v.enrolled / v.capacity) * 100 : 0,
        foreignRatio: v.count > 0 ? (v.foreign / v.count) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const gradeOrder = ["1학년", "2학년", "3학년", "4학년", "전학년"];
    const byGradeMap: Record<string, CourseRow[]> = {};
    for (const c of filteredCourses) {
      const g = (c.학년 || "기타").trim();
      if (!byGradeMap[g]) byGradeMap[g] = [];
      byGradeMap[g].push(c);
    }
    const curriculumByGrade = Object.entries(byGradeMap)
      .sort(([a], [b]) => {
        const ia = gradeOrder.indexOf(a);
        const ib = gradeOrder.indexOf(b);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return a.localeCompare(b, "ko");
      })
      .map(([grade, items]) => {
        const uniqueMap = new Map<string, CourseRow>();
        for (const item of items) {
          const key = `${item.교과목명 || ""}-${item.이수구분 || ""}`;
          if (!uniqueMap.has(key)) uniqueMap.set(key, item);
        }
        return {
          grade,
          courses: Array.from(uniqueMap.values()),
        };
      });

    const genderData = [
      { label: "남학생", value: totalMale, color: "#5b82c4" },
      { label: "여학생", value: totalFemale, color: "#d9875b" },
    ].filter((d) => d.value > 0);

    const buildingTop8Data = Object.entries(byBuilding)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([label, value]) => ({ label, value }));

    const evalData = Object.entries(byEval)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value }));

    const periodTypeData = Object.entries(byPeriodType)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value }));

    const retakeTop8Data = filteredCourses
      .filter((c) => (c.수강 ?? 0) > 0 && (c.재수강 ?? 0) > 0)
      .map((c) => ({
        label: (c.교과목명 || "과목").slice(0, 12),
        value: Math.round(((c.재수강 ?? 0) / (c.수강 ?? 1)) * 1000) / 10,
        subLabel: `${c.재수강}/${c.수강}명`,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

    return {
      totalCourses,
      totalEnrolled,
      avgFillRate,
      foreignRatio,
      categoryCountData,
      categoryAvgEnrolledData,
      methodData,
      creditData,
      profTop8Data,
      dayData,
      hourData,
      collegeSummary,
      curriculumByGrade,
      genderData,
      buildingTop8Data,
      evalData,
      periodTypeData,
      retakeTop8Data,
    };
  }, [filteredCourses]);

  const searchedCourses = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return filteredCourses;
    return filteredCourses.filter(
      (c) =>
        (c.교과목명 || "").toLowerCase().includes(q) ||
        (c.담당교수 || "").toLowerCase().includes(q) ||
        (c.학수번호 || "").toLowerCase().includes(q) ||
        (c.이수구분 || "").toLowerCase().includes(q)
    );
  }, [filteredCourses, tableSearch]);

  const honeyCourses = useMemo(() => {
    return courses
      .filter((c) => {
        const cap = c.정원 ?? 0;
        const enr = c.수강 ?? 0;
        const isLib = (c["대학(원)"] || "").trim() === "교양";
        return isLib && cap >= 20 && enr > 0;
      })
      .map((c) => {
        const cap = c.정원 ?? 1;
        const enr = c.수강 ?? 0;
        const retake = c.재수강 ?? 0;
        const fillRate = (enr / cap) * 100;
        const retakeRate = (retake / enr) * 100;
        return { ...c, fillRate, retakeRate };
      })
      .filter((c) => c.fillRate >= 85 && c.retakeRate <= 15)
      .sort((a, b) => b.fillRate - a.fillRate || a.retakeRate - b.retakeRate)
      .slice(0, 15);
  }, [courses]);

  const emptyRooms = useMemo(() => {
    const allRooms = new Set<string>();
    const busyRooms = new Set<string>();
    const targetHour = `${emptyHour}:`;

    for (const c of courses) {
      const room = (c.강의실 || "").trim();
      if (!room) continue;
      allRooms.add(room);

      const timeStr = c["시간표(시간)"] || "";
      if (timeStr.includes(emptyDay) && timeStr.includes(targetHour)) {
        busyRooms.add(room);
      }
    }

    return Array.from(allRooms)
      .filter((r) => !busyRooms.has(r))
      .sort((a, b) => a.localeCompare(b, "ko"));
  }, [courses, emptyDay, emptyHour]);

  const totalPages = Math.max(1, Math.ceil(searchedCourses.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedCourses = searchedCourses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const scopeLabel = selectedDept
    ? `${selectedCollege} > ${selectedDept}`
    : selectedCollege
    ? selectedCollege
    : "전체";

  const runAiAnalysis = async () => {
    setIsAiOpen(true);
    setAiLoading(true);
    setAiError("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: scopeLabel,
          summary: {
            총강좌수: stats.totalCourses,
            총수강인원: stats.totalEnrolled,
            평균수강률: `${stats.avgFillRate.toFixed(1)}%`,
            원어강의비율: `${stats.foreignRatio.toFixed(1)}%`,
            이수구분별강좌수: stats.categoryCountData,
            이수구분별평균수강인원: stats.categoryAvgEnrolledData,
            수업방법유형: stats.methodData,
            학점구성: stats.creditData,
            요일별강좌수: stats.dayData,
            시간대별강좌수: stats.hourData,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || "분석에 실패했습니다.");
      } else {
        setAiText(data.analysis || "");
      }
    } catch {
      setAiError("네트워크 오류가 발생했습니다.");
    } finally {
      setAiLoading(false);
    }
  };

  const downloadMarkdown = () => {
    if (!aiText) return;
    const blob = new Blob([aiText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AI_강의분석_${scopeLabel.replace(/\s*>\s*/g, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const title = selectedDept
    ? `${selectedDept} 교과목 대시보드`
    : selectedCollege
    ? `${selectedCollege} 교과목 대시보드`
    : "인천대학교 교과목 대시보드";

  return (
    <main className="flex-1 overflow-y-auto p-4 pt-14 sm:p-6 md:pt-6 lg:p-8 space-y-6">
      {/* 상단 브레드크럼 */}
      <nav className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs text-zinc-500 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        <button
          type="button"
          onClick={() => router.push("/")}
          className={`hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors ${
            !selectedCollege ? "font-semibold text-zinc-900 dark:text-zinc-100" : ""
          }`}
        >
          전체 대시보드
        </button>
        {selectedCollege && (
          <>
            <span className="text-zinc-300 dark:text-zinc-700">-</span>
            <button
              type="button"
              onClick={() =>
                router.push(`/?college=${encodeURIComponent(selectedCollege)}`)
              }
              className={`hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors ${
                !selectedDept ? "font-semibold text-zinc-900 dark:text-zinc-100" : ""
              }`}
            >
              {selectedCollege}
            </button>
          </>
        )}
        {selectedDept && (
          <>
            <span className="text-zinc-300 dark:text-zinc-700">-</span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {selectedDept}
            </span>
          </>
        )}
      </nav>

      {/* 인천대 시그니처 히어로 배너 */}
      <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-[#004b93] to-[#0066cc] p-6 text-white shadow-md sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img
            src="/torchy.jpg"
            alt="인천대 횃불이"
            className="h-14 w-14 shrink-0 rounded-2xl border-2 border-white/30 bg-white object-cover shadow-sm"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-xs">
                2026년 2학기
              </span>
              <span className="text-xs text-sky-100">
                {selectedDept || selectedCollege || "전체"} ·{" "}
                {stats.totalCourses.toLocaleString()}개 강좌
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
              {title}
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsHoneyOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/90 px-3 py-2 text-xs font-semibold text-zinc-900 shadow-xs transition-colors hover:bg-amber-300"
          >
            꿀교양 레이더
          </button>
          <button
            type="button"
            onClick={() => setIsEmptyRoomOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400/90 px-3 py-2 text-xs font-semibold text-zinc-900 shadow-xs transition-colors hover:bg-emerald-300"
          >
            빈 강의실 찾기
          </button>
          <button
            type="button"
            onClick={() => setIsTimetableOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/25"
          >
            담은 시간표 보기
            <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#004b93]">
              {myTimetable.length}
            </span>
          </button>
          <button
            type="button"
            onClick={runAiAnalysis}
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-zinc-800"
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
                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
              />
            </svg>
            AI 강의 분석
          </button>
        </div>
      </div>

      {/* 4개 KPI 카드 */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon="📚"
          label="총 강좌 수"
          value={`${stats.totalCourses.toLocaleString()}개`}
        />
        <KpiCard
          icon="👥"
          label="총 수강인원"
          value={`${stats.totalEnrolled.toLocaleString()}명`}
        />
        <KpiCard
          icon="📈"
          label="평균 수강률"
          value={`${stats.avgFillRate.toFixed(1)}%`}
        />
        <KpiCard
          icon="🌐"
          label="원어강의 비율"
          value={`${stats.foreignRatio.toFixed(1)}%`}
        />
      </section>

      {/* 그래프 카테고리 탭 */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "category", label: "이수구분 · 수강" },
            { id: "time", label: "시간 · 공간" },
            { id: "eval", label: "성비 · 평가 · 재수강" },
            { id: "all", label: "전체 그래프 보기" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setChartTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              chartTab === tab.id
                ? "bg-[#004b93] text-white shadow-xs"
                : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 인터랙티브 그래프 (1줄 1그래프) */}
      {(chartTab === "category" || chartTab === "all") && (
        <section className="grid grid-cols-1 gap-5">
          <HorizontalBarChart
            title="이수구분별 강좌 수"
            subtitle="이수구분 기준 강좌 분포 (내림차순)"
            data={stats.categoryCountData}
            unit="개"
          />
          <HorizontalBarChart
            title="이수구분별 평균 수강인원"
            subtitle="이수구분별 강좌당 평균 수강인원 (내림차순)"
            data={stats.categoryAvgEnrolledData}
            unit="명"
          />
          <DonutChart
            title="수업방법 유형 분포"
            subtitle="수업유형 기준 비율"
            data={stats.methodData}
            unit="개"
          />
          <DonutChart
            title="학점 구성 비율"
            subtitle="학점 구간별 강좌 수 비율"
            data={stats.creditData}
            unit="개"
          />
        </section>
      )}

      {(chartTab === "time" || chartTab === "all") && (
        <section className="grid grid-cols-1 gap-5">
          <HorizontalBarChart
            title="담당교수별 강좌 수 (TOP 8)"
            subtitle="상위 8명 교수 기준"
            data={stats.profTop8Data}
            unit="개"
          />
          <VerticalBarChart
            title="요일별 수업 강좌 수"
            subtitle="월~토 요일별 개설 강좌"
            data={stats.dayData}
            unit="개"
          />
          <VerticalBarChart
            title="수업 시간별 강좌 수"
            subtitle="시작 시간대별 개설 강좌"
            data={stats.hourData}
            unit="개"
          />
          <HorizontalBarChart
            title="강의실(건물별) 혼잡도 TOP 8"
            subtitle="건물별 개설 강좌 수 기준 공간 활용 현황"
            data={stats.buildingTop8Data}
            unit="개"
          />
        </section>
      )}

      {(chartTab === "eval" || chartTab === "all") && (
        <section className="grid grid-cols-1 gap-5">
          <DonutChart
            title="수강생 성비"
            subtitle="남학생 / 여학생 수강 인원 비율"
            data={stats.genderData}
            unit="명"
          />
          <DonutChart
            title="성적평가 방식 분포"
            subtitle="상대평가 / 절대평가 / 이수인정 비율"
            data={stats.evalData}
            unit="개"
          />
          <DonutChart
            title="교시유형 분포"
            subtitle="50분 / 75분 등 교시 유형별 강좌 비율"
            data={stats.periodTypeData}
            unit="개"
          />
          <HorizontalBarChart
            title="재수강률 TOP 8"
            subtitle="수강인원 대비 재수강 비율 (%)"
            data={stats.retakeTop8Data}
            unit="%"
          />
        </section>
      )}
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                내 모의 시간표
              </h3>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                아래 상세 강좌 정보에서 [+ 담기]를 눌러 추가하세요
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                총{" "}
                {myTimetable.reduce((sum, c) => sum + (c.학점 ?? 0), 0)}
                학점
              </span>
              {myTimetable.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMyTimetable([])}
                  className="rounded-lg border border-zinc-200 px-2 py-1 text-[11px] text-zinc-500 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  비우기
                </button>
              )}
            </div>
          </div>
          {myTimetable.length === 0 ? (
            <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-zinc-200 text-xs text-zinc-400 dark:border-zinc-800">
              담긴 강좌가 없습니다.
            </div>
          ) : (
            <ul className="max-h-48 space-y-2 overflow-y-auto pr-1">
              {myTimetable.map((c) => (
                <li
                  key={c.순번}
                  className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-800/60"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                      {c.교과목명} ({c.학점 ?? 0}학점)
                    </p>
                    <p className="truncate text-[10px] text-zinc-500 dark:text-zinc-400">
                      {c.담당교수 || "미배정"} ·{" "}
                      {c["시간표(시간)"] || c["시간표(교시)"] || "시간표 미정"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setMyTimetable((prev) =>
                        prev.filter((item) => item.순번 !== c.순번)
                      )
                    }
                    className="shrink-0 rounded px-2 py-1 text-[11px] text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    제거
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

      {/* 대학별 강좌 분석 요약 */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-zinc-900">
            대학별 강좌 분석 요약
          </h3>
          <p className="text-xs text-zinc-400">
            단과대학별 개설 강좌, 수강인원, 평균 수강률, 원어강의 비율
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500">
                <th className="py-2.5 pr-4 font-medium">대학(원)</th>
                <th className="py-2.5 px-4 text-right font-medium">강좌 수</th>
                <th className="py-2.5 px-4 text-right font-medium">
                  총 수강인원
                </th>
                <th className="py-2.5 px-4 text-right font-medium">
                  평균 수강률
                </th>
                <th className="py-2.5 pl-4 text-right font-medium">
                  원어강의 비율
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {stats.collegeSummary.map((row) => (
                <tr
                  key={row.college}
                  onClick={() =>
                    router.push(`/?college=${encodeURIComponent(row.college)}`)
                  }
                  className="cursor-pointer transition-colors hover:bg-zinc-50"
                >
                  <td className="py-2.5 pr-4 font-semibold text-zinc-800">
                    {row.college}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-zinc-600">
                    {row.count.toLocaleString()}개
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-zinc-600">
                    {row.enrolled.toLocaleString()}명
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-zinc-600 dark:text-zinc-300">
                    <div className="flex items-center justify-end gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-[#004b93] dark:bg-sky-400"
                          style={{ width: `${Math.min(row.fillRate, 100)}%` }}
                        />
                      </div>
                      <span>{row.fillRate.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="py-2.5 pl-4 text-right font-mono text-zinc-600 dark:text-zinc-300">
                    <div className="flex items-center justify-end gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{
                            width: `${Math.min(row.foreignRatio, 100)}%`,
                          }}
                        />
                      </div>
                      <span>{row.foreignRatio.toFixed(1)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 학년별 커리큘럼 */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-zinc-900">학년별 커리큘럼</h3>
          <p className="text-xs text-zinc-400">
            {selectedDept || selectedCollege || "전체"} 기준 학년별 개설 교과목
            정리
          </p>
        </div>
        {stats.curriculumByGrade.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-400">
            표시할 커리큘럼 데이터가 없습니다.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
            {stats.curriculumByGrade.map((group) => (
              <div
                key={group.grade}
                className="flex flex-col rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3.5"
              >
                <div className="mb-2.5 flex items-center justify-between border-b border-zinc-200 pb-2">
                  <span className="text-xs font-bold text-zinc-900">
                    {group.grade}
                  </span>
                  <span className="rounded bg-zinc-200/80 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                    {group.courses.length}과목
                  </span>
                </div>
                <ul className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
                  {group.courses.map((c) => (
                    <li
                      key={`${group.grade}-${c.순번}`}
                      className="rounded-lg bg-white px-2.5 py-1.5 text-xs shadow-2xs border border-zinc-100"
                    >
                      <p className="font-medium text-zinc-800 truncate">
                        {c.교과목명 || "-"}
                      </p>
                      <div className="mt-0.5 flex items-center justify-between text-[10px] text-zinc-400">
                        <span>{c.이수구분 || "-"}</span>
                        <span>{c.학점 != null ? `${c.학점}학점` : "-"}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 상세 강좌 정보 */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-zinc-900">상세 강좌 정보</h3>
            <p className="text-xs text-zinc-400">
              총 {searchedCourses.length.toLocaleString()}개 강좌
            </p>
          </div>
          <input
            type="text"
            value={tableSearch}
            onChange={(e) => {
              setTableSearch(e.target.value);
              setPage(1);
            }}
            placeholder="교과목명, 교수명, 학수번호 검색..."
            className="w-full sm:w-64 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500">
                <th className="py-2.5 pr-3 font-medium">학수번호</th>
                <th className="py-2.5 px-3 font-medium">교과목명</th>
                <th className="py-2.5 px-3 font-medium">이수구분</th>
                <th className="py-2.5 px-3 font-medium">담당교수</th>
                <th className="py-2.5 px-3 text-right font-medium">학점</th>
                <th className="py-2.5 px-3 text-right font-medium">
                  수강 / 정원
                </th>
                <th className="py-2.5 px-3 font-medium">수업유형</th>
                <th className="py-2.5 px-3 text-center font-medium">원어</th>
                <th className="py-2.5 pl-3 text-center font-medium">
                  시간표
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {pagedCourses.map((c) => (
                <tr key={c.순번} className="hover:bg-zinc-50">
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-zinc-500">
                    {c.학수번호 || "-"}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-zinc-900">
                    {c.교과목명 || "-"}
                  </td>
                  <td className="py-2.5 px-3 text-zinc-600">
                    {c.이수구분 || "-"}
                  </td>
                  <td className="py-2.5 px-3 text-zinc-600">
                    {c.담당교수 || "-"}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-zinc-600">
                    {c.학점 ?? "-"}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-zinc-600">
                    {c.수강 ?? 0} / {c.정원 ?? 0}
                  </td>
                  <td className="py-2.5 px-3 text-zinc-500">
                    {c.수업유형 || "-"}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {c.원어강의 === "Y" ? (
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Y
                      </span>
                    ) : (
                      <span className="text-zinc-400">N</span>
                    )}
                  </td>
                  <td className="py-2.5 pl-3 text-center">
                    {myTimetable.some((item) => item.순번 === c.순번) ? (
                      <button
                        type="button"
                        onClick={() =>
                          setMyTimetable((prev) =>
                            prev.filter((item) => item.순번 !== c.순번)
                          )
                        }
                        className="rounded-md bg-zinc-200 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200"
                      >
                        담김
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setMyTimetable((prev) => [...prev, c])
                        }
                        className="rounded-md bg-zinc-900 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                      >
                        + 담기
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 페이지네이션 */}
        <div className="mt-4 flex items-center justify-between text-xs text-zinc-500">
          <span>
            {currentPage} / {totalPages} 페이지
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded border border-zinc-200 px-2.5 py-1 hover:bg-zinc-50 disabled:opacity-40"
            >
              이전
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded border border-zinc-200 px-2.5 py-1 hover:bg-zinc-50 disabled:opacity-40"
            >
              다음
            </button>
          </div>
        </div>
      </section>

      {/* 푸터 */}
      <footer className="flex flex-col items-center gap-2 border-t border-zinc-200 pt-5 pb-3 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        <div className="flex items-center gap-2">
          <img
            src="/torchy.jpg"
            alt="횃불이"
            className="h-6 w-6 rounded-full border border-zinc-200 bg-white object-cover dark:border-zinc-700"
          />
          <span className="font-bold text-[#004b93] dark:text-sky-400">
            powered by Wonwoo Jnag
          </span>
        </div>
        <div className="flex items-center justify-center gap-4">
          <a
            href="https://www.inu.ac.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
          >
            인천대학교 홈페이지
          </a>
          <a
            href="https://portal.inu.ac.kr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100"
          >
            INU 포탈
          </a>
        </div>
      </footer>

      {/* 꿀교양 레이더 모달 */}
      {isHoneyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div>
                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  꿀교양 레이더 TOP 15
                </h2>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  수강률 85% 이상 &amp; 재수강률 15% 이하 인기 교양 강좌
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHoneyOpen(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <ul className="space-y-2">
                {honeyCourses.map((c, idx) => (
                  <li
                    key={c.순번}
                    className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50 px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-800/50"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                        {idx + 1}. {c.교과목명}
                      </p>
                      <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                        {c.이수영역 || c.이수구분} · {c.담당교수 || "미배정"} ·{" "}
                        {c.학점 ?? 0}학점
                      </p>
                    </div>
                    <div className="shrink-0 text-right font-mono text-[11px]">
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        수강률 {c.fillRate.toFixed(0)}%
                      </span>
                      <p className="text-[10px] text-zinc-400">
                        재수강 {c.retakeRate.toFixed(1)}%
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 빈 강의실 찾기 모달 */}
      {isEmptyRoomOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div>
                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  빈 강의실 찾기
                </h2>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  선택한 요일·시간대에 수업이 없는 강의실 ({emptyRooms.length}개)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEmptyRoomOpen(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                ✕
              </button>
            </div>
            <div className="flex items-center gap-2 border-b border-zinc-100 px-5 py-3 dark:border-zinc-800">
              <select
                value={emptyDay}
                onChange={(e) => setEmptyDay(e.target.value)}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}요일
                  </option>
                ))}
              </select>
              <select
                value={emptyHour}
                onChange={(e) => setEmptyHour(e.target.value)}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-800"
              >
                {["09", "10", "11", "12", "13", "14", "15", "16", "17", "18"].map(
                  (h) => (
                    <option key={h} value={h}>
                      {h}시대
                    </option>
                  )
                )}
              </select>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {emptyRooms.slice(0, 60).map((room) => (
                  <div
                    key={room}
                    className="truncate rounded-lg border border-zinc-100 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-300"
                  >
                    {room}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 담은 시간표 보기 모달 */}
      {isTimetableOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div>
                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  내 모의 시간표
                </h2>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  총 {myTimetable.length}과목 ·{" "}
                  {myTimetable.reduce((sum, c) => sum + (c.학점 ?? 0), 0)}학점
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsTimetableOpen(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {myTimetable.length === 0 ? (
                <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-zinc-200 text-xs text-zinc-400 dark:border-zinc-800">
                  상세 강좌 정보에서 [+ 담기] 버튼을 눌러 강좌를 추가해 주세요.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-center text-[11px]">
                    <thead>
                      <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/60">
                        <th className="w-14 py-2 font-medium text-zinc-500">
                          시간
                        </th>
                        {["월", "화", "수", "목", "금"].map((d) => (
                          <th
                            key={d}
                            className="py-2 font-bold text-zinc-700 dark:text-zinc-200"
                          >
                            {d}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                      {[
                        "09",
                        "10",
                        "11",
                        "12",
                        "13",
                        "14",
                        "15",
                        "16",
                        "17",
                        "18",
                      ].map((hour) => (
                        <tr key={hour}>
                          <td className="border-r border-zinc-100 py-2.5 font-mono text-[10px] text-zinc-400 dark:border-zinc-800">
                            {hour}:00
                          </td>
                          {["월", "화", "수", "목", "금"].map((day) => {
                            const matched = myTimetable.filter((c) => {
                              const t = c["시간표(시간)"] || "";
                              if (!t.includes(day)) return false;
                              return (
                                t.includes(`(${hour}:`) ||
                                t.includes(`${hour}:`)
                              );
                            });
                            return (
                              <td
                                key={`${day}-${hour}`}
                                className="border-r border-zinc-100 p-1 align-top last:border-r-0 dark:border-zinc-800"
                              >
                                {matched.map((c) => (
                                  <div
                                    key={`${day}-${hour}-${c.순번}`}
                                    className="mb-1 rounded-md bg-[#004b93]/10 px-1.5 py-1 text-left text-[10px] font-semibold text-[#004b93] dark:bg-sky-500/20 dark:text-sky-300"
                                  >
                                    <p className="truncate">{c.교과목명}</p>
                                  </div>
                                ))}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* 담은 과목 전체 목록 (온라인/토요일/시간표 미지정 포함) */}
                  <div className="mt-4 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                    <p className="mb-2 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                      담은 강좌 목록 ({myTimetable.length}개)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {myTimetable.map((c) => (
                        <div
                          key={`chip-${c.순번}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] dark:border-zinc-700 dark:bg-zinc-800"
                        >
                          <span className="font-medium text-zinc-800 dark:text-zinc-200">
                            {c.교과목명} ({c.학점 ?? 0}학점)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setMyTimetable((prev) =>
                                prev.filter((item) => item.순번 !== c.순번)
                              )
                            }
                            className="text-red-500 hover:underline"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                    ⚠️ 본 시간표는 브라우저 내 임시 저장되는 모의 시간표이므로
                    새로고침하거나 일정 시간이 지나면 사라질 수 있으니 참고해
                    주세요.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-3.5 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setMyTimetable([])}
                disabled={myTimetable.length === 0}
                className="rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                전체 비우기
              </button>
              <button
                type="button"
                onClick={() => setIsTimetableOpen(false)}
                className="rounded-xl bg-zinc-900 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI 강의 분석 모달 (ai.png 참고) */}
      {isAiOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl border border-zinc-200">
            {/* 모달 헤더 */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white">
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
                      d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                    />
                  </svg>
                </div>
                <div>
                  <h2 className="text-sm font-bold text-zinc-900">
                    AI 강의 데이터 종합 분석
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    분석 범위: {scopeLabel} · Gemini 3.1 Flash-Lite
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={runAiAnalysis}
                  disabled={aiLoading}
                  title="다시 분석"
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-40"
                >
                  <svg
                    className={`h-4 w-4 ${aiLoading ? "animate-spin" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAiOpen(false)}
                  title="닫기"
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100"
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* 모달 본문 */}
            <div className="flex-1 overflow-y-auto px-6 py-5 text-xs leading-relaxed text-zinc-700">
              {aiLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-zinc-400">
                  <div className="mb-3 h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
                  Gemini가 {scopeLabel} 데이터를 분석하고 있습니다...
                </div>
              ) : aiError ? (
                <div className="rounded-xl bg-red-50 p-4 text-red-600">
                  {aiError}
                </div>
              ) : (
                <div className="whitespace-pre-wrap font-sans">{aiText}</div>
              )}
            </div>

            {/* 모달 푸터 */}
            <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-3.5">
              <button
                type="button"
                onClick={downloadMarkdown}
                disabled={!aiText || aiLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
              >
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
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                MD 파일 다운로드
              </button>
              <button
                type="button"
                onClick={() => setIsAiOpen(false)}
                className="rounded-xl bg-zinc-900 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function KpiCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/80 border-t-4 border-t-[#004b93] bg-white p-5 shadow-xs transition-colors dark:border-zinc-800 dark:border-t-sky-500 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500">
          {label}
        </p>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
        {value}
      </p>
    </div>
  );
}
