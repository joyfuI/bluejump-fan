import { createFileRoute } from '@tanstack/react-router';
import { Button, Flex, Switch } from 'antd';
import { ExternalLink } from 'lucide-react';
import { useState } from 'react';

import LiveCard from '@/components/LiveCard';
import { MEMBERS } from '@/data/constants';
import useLiveQuery from '@/hooks/query/useLiveQuery';

const RouteComponent = () => {
  const [preview, setPreview] = useState(false);

  const { data } = useLiveQuery();

  return (
    <>
      <Flex align="center" className="mb-4" gap="large">
        <Button
          href={`https://soop-multi-view.netlify.app/${MEMBERS.map((member) => member.id).join('/')}`}
          rel="noreferrer"
          size="large"
          target="_blank"
          type="primary"
        >
          멀티뷰 열기 <ExternalLink size={16} />
        </Button>
        <Switch
          checked={preview}
          checkedChildren="프리뷰"
          onChange={setPreview}
          unCheckedChildren="썸네일"
        />
      </Flex>
      <Flex gap="small" wrap>
        {data.map((item) =>
          item ? (
            <LiveCard
              data={item}
              key={item.station.station_no}
              mode={preview ? 'preview' : 'thumbnail'}
            />
          ) : null,
        )}
      </Flex>
    </>
  );
};

export const Route = createFileRoute('/_defaultLayout/live')({
  staticData: { selectedKey: 'live' },
  component: RouteComponent,
  headers: () => ({
    'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
  }),
});
