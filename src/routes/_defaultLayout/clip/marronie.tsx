import { createFileRoute } from '@tanstack/react-router';
import { Alert, Flex } from 'antd';
import { useEffect, useRef } from 'react';

import ClipCard from '@/components/ClipCard';
import useClipQuery from '@/hooks/query/useClipQuery';
import useIntersectionObserver from '@/hooks/useIntersectionObserver';

const RouteComponent = () => {
  const ref = useRef<HTMLDivElement>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useClipQuery(
    '로니',
    [
      /페[퍼페]로니/g,
      '마카로니',
      '짜짜로니',
      '빠빠로니',
      '콜로니',
      '트로니카',
      /[크클]로니클/g,
      '싱크로니시티',
      '데살로니가',
      '실로니카',
      /로니\s?콜먼/g,
      /[프별]로니까/g,
      /[(/-]\s*마로니에/g,
      /마로니에\s*[)/-]/g,
      '아이로니',
      /[아트]로니/g,
      '로니솔라',
      '도그로니',
      /[베쵸]로니카/g,
      '로니세라',
    ],
    ['marronie'],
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
        title="제목에 로니가 포함된 클립 목록입니다. 마로니 방송국 클립은 제외합니다. 최근 1개월까지만 검색합니다."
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

export const Route = createFileRoute('/_defaultLayout/clip/marronie')({
  staticData: { clip: 'marronie' },
  component: RouteComponent,
  headers: () => ({
    'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
  }),
});
