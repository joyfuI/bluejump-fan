import { Link, useMatches } from '@tanstack/react-router';
import { Layout, Menu, Typography } from 'antd';
import { ExternalLink, Wrench } from 'lucide-react';

import { MEMBERS } from '@/data/constants';

const items = [
  { key: 'live', label: <Link to="/live">라이브 모아보기</Link> },
  // {
  //   key: 'live',
  //   label: (
  //     <a
  //       className="inline-flex items-center"
  //       href="https://bluejump.co.kr/live"
  //       rel="noreferrer"
  //       target="_blank"
  //     >
  //       라이브 모아보기
  //       <ExternalLink className="ml-1" size={16} />
  //     </a>
  //   ),
  // },
  { key: 'calendar', label: <Link to="/calendar">캘린더 모아보기</Link> },
  { key: 'soop', label: <Link to="/soop">방송국글 모아보기</Link> },
  { key: 'cafe', label: <Link to="/cafe">카페글 모아보기</Link> },
  { key: 'vod', label: <Link to="/vod">다시보기 모아보기</Link> },
  // {
  //   key: 'vod',
  //   label: (
  //     <a
  //       className="inline-flex items-center"
  //       href="https://bluejump.co.kr/vod"
  //       rel="noreferrer"
  //       target="_blank"
  //     >
  //       다시보기 모아보기
  //       <ExternalLink className="ml-1" size={16} />
  //     </a>
  //   ),
  // },
  { key: 'clip', label: <Link to="/clip">클립 검색기</Link> },
  { key: 'musicbook', label: <Link to="/musicbook">노래책</Link> },
  { key: 'clipper', label: <Link to="/clipper">키리누키 목록</Link> },
  {
    key: 'fancafe',
    label: '팬카페',
    children: MEMBERS.values()
      .filter((member) => member.cafe)
      .map((member) => ({
        key: `fancafe-${member.id}`,
        label: (
          <a
            className="inline-flex items-center"
            href={member.cafe?.url}
            rel="noreferrer"
            target="_blank"
          >
            {member.cafe?.name}
            <ExternalLink className="ml-1" size={16} />
          </a>
        ),
      }))
      .toArray(),
  },
  {
    key: 'tools',
    icon: <Wrench size={16} />,
    label: '방송 도구',
    children: [
      {
        key: 'tools-soop',
        label: '숲 관련',
        type: 'group',
        children: [
          {
            key: 'tools-soop-up',
            label: (
              <Link
                className="inline-flex items-center"
                target="_blank"
                to="/tools/soopup"
              >
                댓글 실시간 업 랭킹
                <ExternalLink className="ml-1" size={16} />
              </Link>
            ),
          },
          {
            key: 'tools-soop-comment',
            label: (
              <Link
                className="inline-flex items-center"
                target="_blank"
                to="/tools/soopcomment"
              >
                댓글 링크 생성기
                <ExternalLink className="ml-1" size={16} />
              </Link>
            ),
          },
          {
            key: 'tools-soop-topfanattendance',
            label: (
              <Link
                className="inline-flex items-center"
                target="_blank"
                to="/tools/topfanattendance"
              >
                열혈팬 출석체크
                <ExternalLink className="ml-1" size={16} />
              </Link>
            ),
          },
        ],
      },
      {
        key: 'tools-streaming',
        label: '방송 관련',
        type: 'group',
        children: [
          {
            key: 'tools-streaming-thumbnail',
            label: (
              <Link
                className="inline-flex items-center"
                target="_blank"
                to="/tools/soopthumbnail"
              >
                다시보기 썸네일 생성기
                <ExternalLink className="ml-1" size={16} />
              </Link>
            ),
          },
        ],
      },
      {
        key: 'tools-content',
        label: '콘텐츠 도우미',
        type: 'group',
        children: [
          {
            key: 'tools-content-gamepinball',
            label: (
              <a
                className="inline-flex items-center"
                href="https://soop-gamepinball-helper.netlify.app/"
                rel="noopener"
                target="_blank"
              >
                SOOP 종겜핀볼 도우미
                <ExternalLink className="ml-1" size={16} />
              </a>
            ),
          },
        ],
      },
      {
        key: 'tools-userscript',
        label: '유저 스크립트',
        type: 'group',
        children: [
          {
            key: 'tools-userscript-soopvodplaybackinfopopup',
            label: (
              <Link
                className="inline-flex items-center"
                target="_blank"
                to="/tools/soop-vod-playback-info-popup"
              >
                OTT 재생정보 팝업
                <ExternalLink className="ml-1" size={16} />
              </Link>
            ),
          },
        ],
      },
    ],
  },
];

const Header = () => {
  const selectedKeys = useMatches({
    select: (matches) =>
      matches
        .values()
        .filter((m) => m.staticData?.selectedKey)
        .map((m) => m.staticData.selectedKey)
        .toArray() as string[],
  });

  return (
    <Layout.Header className="flex sticky top-0 z-1 items-center gap-12">
      <Link to="/">
        <Typography.Title className="m-0 text-white" level={4}>
          블루점프 팬사이트
        </Typography.Title>
      </Link>
      <Menu
        className="flex-1 min-w-0"
        items={items}
        mode="horizontal"
        selectedKeys={selectedKeys}
        theme="dark"
      />
    </Layout.Header>
  );
};

export default Header;
