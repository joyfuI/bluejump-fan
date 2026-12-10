import { createFileRoute } from '@tanstack/react-router';
import { Alert, Flex } from 'antd';
import { useEffect, useRef } from 'react';

import ClipCard from '@/components/ClipCard';
import useClipQuery from '@/hooks/query/useClipQuery';
import useIntersectionObserver from '@/hooks/useIntersectionObserver';

const RouteComponent = () => {
  const ref = useRef<HTMLDivElement>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useClipQuery(
    '구구',
    [
      '구구덕',
      '구구피자',
      '구구절',
      /[친식]구구[함하해]/g,
      '구구단',
      '구구콘',
      '주먹구구',
      /[가-힣]구구청장?/g,
      /구구[가갸까]{2}/g,
      /[오에아누낭나준]구구/g,
      '구구시그',
      /구{4,}/g,
      '구구챤',
      '구구초록',
      '구구코미',
      /구구[업씨]/g,
      '궇구구거',
      '구구규규',
      '일구구사',
      '구구라샷',
      '유비구구',
      '구구루기',
      /미오탱.*구구/g,
      '구구보보',
      '밤하늘의구구',
    ],
    ['9mogu9'],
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
        title="제목에 구구가 포함된 클립 목록입니다. 모구구 방송국 클립은 제외합니다. 최근 1개월까지만 검색합니다."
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

export const Route = createFileRoute('/_defaultLayout/clip/9mogu9')({
  staticData: { clip: '9mogu9' },
  component: RouteComponent,
  headers: () => ({
    'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
  }),
});
