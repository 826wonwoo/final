import { createClient } from "@supabase/supabase-js";

export interface CourseRow {
  순번: number;
  학기: string | null;
  "대학(원)": string | null;
  "학과(부)": string | null;
  학년: string | null;
  이수구분: string | null;
  이수영역: string | null;
  학수번호: string | null;
  교과목명: string | null;
  "교과목명(영문)": string | null;
  담당교수: string | null;
  소속: string | null;
  강의실: string | null;
  "시간표(교시)": string | null;
  "시간표(시간)": string | null;
  교시유형: string | null;
  학점: number | null;
  시수: number | null;
  이론: number | null;
  실습: number | null;
  정원: number | null;
  수강: number | null;
  "수강(남)": number | null;
  "수강(여)": number | null;
  재수강: number | null;
  수업구분: string | null;
  수업유형: string | null;
  집중이수제: string | null;
  성적평가: string | null;
  원어강의: string | null;
}

let cachedCourses: CourseRow[] | null = null;

export async function fetchAllCourses(): Promise<CourseRow[]> {
  if (cachedCourses) {
    return cachedCourses;
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const allRows: CourseRow[] = [];
  const pageSize = 1000;
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("final")
      .select("*")
      .order("순번", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) {
      console.error("Failed to fetch courses:", error.message);
      break;
    }

    if (!data || data.length === 0) break;
    allRows.push(...(data as CourseRow[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }

  if (allRows.length > 0) {
    cachedCourses = allRows;
  }

  return allRows;
}
