import { useQueries } from '@tanstack/react-query';
import dayjs from 'dayjs';

import getStation from '@/api/getStation';
import { MEMBERS } from '@/data/constants';

const useLiveQuery = () => {
  return useQueries({
    queries: MEMBERS.map((member) => ({
      queryKey: ['getStation', member.id],
      queryFn: ({ signal }) => getStation(member.id, signal),
      staleTime: 60000,
      refetchInterval: 60000,
    })),
    combine: (results) => {
      return {
        data: results
          .map((result) => result.data)
          .toSorted((a, b) => {
            const aDay = dayjs(a?.station.broad_start, 'YYYY-MM-DD HH:mm:ss');
            const bDay = dayjs(b?.station.broad_start, 'YYYY-MM-DD HH:mm:ss');
            if (Boolean(a?.broad) !== Boolean(b?.broad)) {
              return a?.broad ? -1 : 1;
            }
            return bDay.valueOf() - aDay.valueOf();
          }), // 마지막 방송 시작 시간 순으로 정렬
        isPending: results.some((result) => result.isPending),
        isError: results.some((result) => result.isError),
      };
    },
  });
};

export default useLiveQuery;
