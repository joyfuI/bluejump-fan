export type GetHomeBroadResponse = {
  broadNo: number; // 290080510
  broadCateNo: number; // 810000
  parentBroadNo: number; // 0
  userId: string; // "9mogu9"
  broadTitle: string; // "오늘의 선물은 나야"
  broadType: string; // "21"
  broadStart: string; // "2025-12-19T10:00:16.000Z"
  currentSumViewer: number; // 158
  broadGrade: number; // 0
  subscriptionOnly: number; // 0
  totalViewCnt: number; // 2052
  visitBroadType: number; // 1
  isPassword: boolean; // false
  categoryName: string; // "버추얼"
  categoryTags: string[];
  hashTags: string[];
  autoHashTags: string[];
};

// 1분
export const REVALIDATE = 60;

const getHomeBroad = async (userId: string, signal?: AbortSignal) => {
  const res = await fetch(
    `https://api-channel.sooplive.com/v1.1/channel/${userId}/home/section/broad`,
    { signal },
  );
  if (!res.ok) {
    throw new Error(res.statusText, { cause: res });
  }

  const body = await res.text();

  // 정상 응답이지만 본문이 없으면 방송 중이 아님
  if (!body.trim()) {
    return null;
  }

  return JSON.parse(body) as GetHomeBroadResponse;
};

export default getHomeBroad;
