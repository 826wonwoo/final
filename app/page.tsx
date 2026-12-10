import { Suspense } from "react";
import { fetchAllCourses } from "@/lib/courses-data";
import { CourseDashboard } from "@/components/course-dashboard";

async function DashboardContent() {
  const courses = await fetchAllCourses();
  return <CourseDashboard courses={courses} />;
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center p-8 text-sm text-zinc-500">
          대시보드 데이터를 불러오는 중...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
