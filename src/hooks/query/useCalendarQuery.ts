import { useQueries } from '@tanstack/react-query';

import type { GetCalendarParams, GetCalendarResponse } from '@/api/getCalendar';
import getCalendar, { REVALIDATE } from '@/api/getCalendar';
import { MEMBERS } from '@/data/constants';

const useCalendarQuery = (params: GetCalendarParams) => {
  return useQueries({
    queries: MEMBERS.map((member) => ({
      queryKey: ['getCalendar', member.id, params],
      queryFn: ({ signal }) => getCalendar(member.id, params, signal),
      staleTime: REVALIDATE * 1000,
      refetchInterval: REVALIDATE * 1000,
    })),
    combine: (results) => ({
      ...results[0],
      data: results.reduce<
        (GetCalendarResponse['days'][number]['events'][number] &
          (typeof MEMBERS)[number])[]
      >(
        (prev, curr, index) =>
          curr.data
            ? prev.concat(
                curr.data.days.flatMap((item) =>
                  item.events.map((item2) => ({ ...item2, ...MEMBERS[index] })),
                ),
              )
            : prev,
        [],
      ),
    }),
  });
};

export default useCalendarQuery;
