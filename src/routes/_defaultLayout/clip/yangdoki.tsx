import { createFileRoute } from '@tanstack/react-router';
import { Alert, Flex } from 'antd';
import { useEffect, useRef } from 'react';

import ClipCard from '@/components/ClipCard';
import useClipQuery from '@/hooks/query/useClipQuery';
import useIntersectionObserver from '@/hooks/useIntersectionObserver';

const RouteComponent = () => {
  const ref = useRef<HTMLDivElement>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useClipQuery(
    '도끼',
    [
      /도끼던[지진]/g,
      /도끼날[리린]/g,
      /도끼[드든]/g,
      /나무\s?도끼/g,
      /돌\s?도끼/g,
      /다이아\s?도끼/g,
      '양날도끼',
      '손도끼',
      '풍도끼',
      '도리도끼',
      /히든\s?도끼/g,
      /만능\s?도끼/g,
      '사기도끼',
      /도끼\s?살인마/g,
      '도끼질',
      '도끼 증발',
      /도끼\s?실종\s?사건/g,
      '도끼뚜쩍병',
      '요나도끼께',
    ],
    ['yangdoki'],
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
        title="제목에 도끼가 포함된 클립 목록입니다. 양도끼 방송국 클립은 제외합니다. 최근 1개월까지만 검색합니다."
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

export const Route = createFileRoute('/_defaultLayout/clip/yangdoki')({
  staticData: { clip: 'yangdoki' },
  component: RouteComponent,
  headers: () => ({
    'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
  }),
});
