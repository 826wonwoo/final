export interface CourseMenuCategory {
  id: string;
  label: string;
  subItems: {
    id: string;
    label: string;
  }[];
}

/**
 * Supabase `final` 테이블의 `대학(원)`(상위 메뉴) 및 `학과(부)`(하위 메뉴) 유일값 정적 데이터
 * 매번 DB를 조회하지 않고 정적 파일로 관리합니다.
 */
export const COURSE_MENU_CATEGORIES: CourseMenuCategory[] = [
  {
    id: "교양",
    label: "교양",
    subItems: [{ id: "교양", label: "교양" }],
  },
  {
    id: "경영대학",
    label: "경영대학",
    subItems: [
      { id: "경영학부", label: "경영학부" },
      { id: "데이터과학과", label: "데이터과학과" },
      { id: "세무회계학과", label: "세무회계학과" },
    ],
  },
  {
    id: "공과대학",
    label: "공과대학",
    subItems: [
      { id: "기계공학과", label: "기계공학과" },
      { id: "바이오-로봇시스템공학과", label: "바이오-로봇시스템공학과" },
      { id: "반도체융합전공", label: "반도체융합전공" },
      { id: "산업경영공학과", label: "산업경영공학과" },
      { id: "신소재공학과", label: "신소재공학과" },
      { id: "안전공학과", label: "안전공학과" },
      { id: "에너지화학공학과", label: "에너지화학공학과" },
      { id: "전기공학과", label: "전기공학과" },
      { id: "전자공학과", label: "전자공학과" },
      { id: "전자공학부", label: "전자공학부" },
      { id: "전자공학전공", label: "전자공학전공" },
    ],
  },
  {
    id: "글로벌정경대학",
    label: "글로벌정경대학",
    subItems: [
      { id: "경제학과", label: "경제학과" },
      { id: "경제학과(야)", label: "경제학과(야)" },
      { id: "무역학부(야)", label: "무역학부(야)" },
      { id: "소비자학과", label: "소비자학과" },
      { id: "정치외교학과", label: "정치외교학과" },
      { id: "행정학과", label: "행정학과" },
      {
        id: "Global Trade & Service학부",
        label: "Global Trade & Service학부",
      },
    ],
  },
  {
    id: "단과대구분없음",
    label: "단과대구분없음",
    subItems: [
      { id: "동북아국제통상전공", label: "동북아국제통상전공" },
      { id: "스마트물류공학전공", label: "스마트물류공학전공" },
      { id: "IBE전공", label: "IBE전공" },
    ],
  },
  {
    id: "단과대구분없음(법학)",
    label: "단과대구분없음(법학)",
    subItems: [{ id: "법학부", label: "법학부" }],
  },
  {
    id: "도시과학대학",
    label: "도시과학대학",
    subItems: [
      { id: "건설환경공학전공", label: "건설환경공학전공" },
      { id: "건축공학전공", label: "건축공학전공" },
      { id: "도시건축학부", label: "도시건축학부" },
      { id: "도시건축학전공", label: "도시건축학전공" },
      { id: "도시공학과", label: "도시공학과" },
      { id: "도시행정학과", label: "도시행정학과" },
      { id: "도시환경공학부", label: "도시환경공학부" },
      { id: "환경공학전공", label: "환경공학전공" },
    ],
  },
  {
    id: "사범대학",
    label: "사범대학",
    subItems: [
      { id: "국어교육과", label: "국어교육과" },
      { id: "수학교육과", label: "수학교육과" },
      { id: "역사교육과", label: "역사교육과" },
      { id: "영어교육과", label: "영어교육과" },
      { id: "유아교육과", label: "유아교육과" },
      { id: "윤리교육과", label: "윤리교육과" },
      { id: "일어교육과", label: "일어교육과" },
      { id: "체육교육과", label: "체육교육과" },
    ],
  },
  {
    id: "사회과학대학",
    label: "사회과학대학",
    subItems: [
      { id: "문헌정보학과", label: "문헌정보학과" },
      { id: "미디어커뮤니케이션학과", label: "미디어커뮤니케이션학과" },
      { id: "사회복지학과", label: "사회복지학과" },
      { id: "창의인재개발학과", label: "창의인재개발학과" },
    ],
  },
  {
    id: "생명과학기술대학",
    label: "생명과학기술대학",
    subItems: [
      { id: "나노바이오공학전공", label: "나노바이오공학전공" },
      { id: "분자의생명전공", label: "분자의생명전공" },
      { id: "생명공학부", label: "생명공학부" },
      { id: "생명공학전공", label: "생명공학전공" },
      { id: "생명과학부", label: "생명과학부" },
      { id: "생명과학전공", label: "생명과학전공" },
    ],
  },
  {
    id: "예술체육대학",
    label: "예술체육대학",
    subItems: [
      { id: "공연예술학과", label: "공연예술학과" },
      { id: "디자인학부", label: "디자인학부" },
      { id: "서양화전공", label: "서양화전공" },
      { id: "스포츠과학부", label: "스포츠과학부" },
      { id: "운동건강학부", label: "운동건강학부" },
      { id: "조형예술학부", label: "조형예술학부" },
      { id: "한국화전공", label: "한국화전공" },
    ],
  },
  {
    id: "융합자유전공대학",
    label: "융합자유전공대학",
    subItems: [{ id: "자유전공학부", label: "자유전공학부" }],
  },
  {
    id: "인문대학",
    label: "인문대학",
    subItems: [
      { id: "국어국문학과", label: "국어국문학과" },
      { id: "독어독문학과", label: "독어독문학과" },
      { id: "불어불문학과", label: "불어불문학과" },
      { id: "영어영문학과", label: "영어영문학과" },
      { id: "일본지역문화학과", label: "일본지역문화학과" },
      { id: "중어중국학과", label: "중어중국학과" },
    ],
  },
  {
    id: "자연과학대학",
    label: "자연과학대학",
    subItems: [
      { id: "물리학과", label: "물리학과" },
      { id: "수학과", label: "수학과" },
      { id: "패션산업학과", label: "패션산업학과" },
      { id: "해양학과", label: "해양학과" },
      { id: "화학과", label: "화학과" },
    ],
  },
  {
    id: "정보기술대학",
    label: "정보기술대학",
    subItems: [
      { id: "임베디드시스템공학과", label: "임베디드시스템공학과" },
      { id: "정보통신공학과", label: "정보통신공학과" },
      { id: "컴퓨터공학부", label: "컴퓨터공학부" },
    ],
  },
];

export const TOTAL_CATEGORIES_COUNT = COURSE_MENU_CATEGORIES.length;
export const TOTAL_SUB_ITEMS_COUNT = COURSE_MENU_CATEGORIES.reduce(
  (acc, cat) => acc + cat.subItems.length,
  0
);
