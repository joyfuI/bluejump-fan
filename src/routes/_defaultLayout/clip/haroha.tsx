import { createFileRoute } from '@tanstack/react-router';
import { Alert, Flex } from 'antd';
import { useEffect, useRef } from 'react';

import ClipCard from '@/components/ClipCard';
import useClipQuery from '@/hooks/query/useClipQuery';
import useIntersectionObserver from '@/hooks/useIntersectionObserver';

const RouteComponent = () => {
  const ref = useRef<HTMLDivElement>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useClipQuery(
    '로하',
    [
      '아로하',
      '알로하',
      /[폭토위말바새따발프미솔풀에제뒤걸]로하[가-힣]/g,
      /[대목]표로하[가-힣]/g,
      /[가-힣ㅈ]으로하[가-힣]/g,
      /[가-힣ㅈ]대로하[가-힣]/g,
      /[가-힣]기로하[가-힣]/g,
      /[가-힣]어로하[가-힣]/g,
      /함부로하[가-힣]/g,
      /거꾸로하[가-힣]/g,
      /필수로하[가-힣]/g,
      /스스로하[가-힣]/g,
      /무승부로하[가-힣]/g,
      /[인풀]트로하[가-힣]/g,
      /허리로하[가-힣]/g,
      /비밀로하[가-힣]/g,
      /[뭐뭘멀]로하[지면징]/g,
      '하로하로',
      '빼빼로하나',
      '로하지마',
      '진짜로하윤',
      '로하스',
      '스페로하이패스',
      '로하이',
      '이로하',
      '김로하',
    ],
    ['haroha'],
  );

  const isIntersecting = useIntersectionObserver(ref);

  useEffect(() => {
    if (hasNextPage && isIntersecting && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isIntersecting, isFetchingNextPage, fetchNextPage]);

  return (
    <>
      <Alert
        className="mb-6"
        title="제목에 로하가 포함된 클립 목록입니다. 하로하 방송국 클립은 제외합니다. 최근 1개월까지만 검색합니다."
        type="info"
      />
      <Flex gap="small" wrap>
        {data?.flat().map((item) => (
          <ClipCard data={item} key={item.title_no} />
        ))}
        <div className={hasNextPage ? 'w-75 min-h-76' : 'hidden'} ref={ref} />
      </Flex>
    </>
  );
};

export const Route = createFileRoute('/_defaultLayout/clip/haroha')({
  staticData: { clip: 'haroha' },
  component: RouteComponent,
  headers: () => ({
    'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
  }),
});
