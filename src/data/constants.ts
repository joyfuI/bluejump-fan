type Member = {
  readonly id: string;
  readonly nick: string;
  readonly stationNo: number;
  readonly cafe?: {
    readonly url: string;
    readonly id: number;
    readonly name: string;
    readonly menus?: { readonly id: number; readonly name: string }[];
  };
  readonly color?: string;
};

export const MEMBERS = [
  {
    id: 'wjdfogur98',
    nick: '대월향',
    stationNo: 11696793,
    cafe: {
      url: 'https://cafe.naver.com/bluejumpofficial',
      id: 31345283,
      name: '대월향의 1평 사장실',
      menus: [{ id: 37, name: '대월향의 이모저모' }],
    },
    color: '#2973f4',
  },
  {
    id: 'dlsn9911',
    nick: '제갈금자',
    stationNo: 21670907,
    cafe: {
      url: 'https://cafe.naver.com/geumpeltown',
      id: 31181423,
      name: '금펠다운',
      menus: [{ id: 19, name: '금언' }],
    },
    color: '#f7394f',
  },
  {
    id: '9mogu9',
    nick: '모구구',
    stationNo: 26547847,
    cafe: {
      url: 'https://cafe.naver.com/mogugu',
      id: 31113449,
      name: '귀여우면 모구구라도 좋아해 주실 수 있나요',
      menus: [
        { id: 27, name: '모뀨 잡담' },
        { id: 30, name: '팬심 후기' },
      ],
    },
    color: '#f5a623',
  },
  {
    id: 'haroha',
    nick: '하로하',
    stationNo: 28354254,
    cafe: {
      url: 'https://cafe.naver.com/haroha00',
      id: 31299984,
      name: '하로하의 저승탐구소',
      menus: [
        { id: 12, name: '꿍얼꿍얼' },
        { id: 57, name: '선물후기' },
        { id: 31, name: '창고대방출' },
      ],
    },
    color: '#ffcb0f',
  },
  {
    id: 'kgoyangyeeee',
    nick: '누눙지',
    stationNo: 22575554,
    cafe: {
      url: 'https://cafe.naver.com/nunungzi',
      id: 31369087,
      name: '누눙지의 종토방',
      menus: [
        { id: 5, name: '일기장' },
        { id: 25, name: '누렁이 선물' },
        { id: 24, name: '카톡' },
      ],
    },
    color: '#4caf50',
  },
  {
    id: 'marronie',
    nick: '마로니',
    stationNo: 30400072,
    cafe: {
      url: 'https://cafe.naver.com/marroniepark',
      id: 31556246,
      name: '마로니 공원',
      menus: [{ id: 17, name: '마로니 일상' }],
    },
    color: '#9cc63b',
  },
  {
    id: 'yangdoki',
    nick: '양도끼',
    stationNo: 26435439,
    cafe: {
      url: 'https://cafe.naver.com/yangdoki',
      id: 30947879,
      name: 'AXE함',
      menus: [
        { id: 22, name: '알림' },
        { id: 2, name: '뻘글' },
        { id: 27, name: '낙서방' },
        { id: 73, name: '비밀방' },
      ],
    },
    color: '#20b2a6',
  },
] as const satisfies readonly Member[];

export const CLIPPERS: readonly string[] = [
  'UCbr8po8y2zkvya5qcGQL4jA', // 블점코인
  'UCuJTjPFNeixarR9mMPpabeQ', // 모구구의 68번째 낫
  'UCG0jWW7q0P1r5pm1UWyfOZA', // 작대기
  'UCjyayvu8VlUg3-fvvdG5lAQ', // 과자나라 주민
  'UCw186e1y2vw_JWlX8K50bcQ', // 버공소
  'UC87cvDeTygkdQZmeOaaefCA', // 츄블링
  'UCkkFUaMD94pzaE9ajLQ3w-A', // 헤일로 Haleo
  'UCafk8p2dKUNRgH9Xd9trR2A', // 위로
  'UCmQoNrWrYlvr2OtTdz7C5Fw', // 쌀먹누렁이
  'UCv_jCOKX5IeIi7TpE1t-yaQ', // 마로니사랑단
  'UCpcgX-Ug4wqkAk2Or31IZ1Q', // 누렁빛깔누눙지
  'UCCy2VQYOYlTRWwZWkTHvnEA', // 주식자브종누렁이
  'UCLmVZw9iXzwxhnEblduO9qg', // 블루점프 보관소
  'UCTnng36mUwoUS2tkSk292GA', // 금말이
  'UCpIsBcBL4OhQXukcxDUA-sg', // 부부젤라띠
  'UC2osi7Hhb6B6IXv-LSWKJjw', // 숲하이
  'UCNrMbACtXvtzhB_v0g6vAKQ', // 뱁새b
  'UC1ADbxYimVhxKIEBkSo3cKw', // 양두마리
  'UC_PQMU3SKeNWsNH3NAL5JUA', // 블루공방
  'UCf8pJmiz5wNIdtq-SOGfHPg', // 숲속 다람쥐
  'UCfpES8XY8NSPy1LbCxlyeqg', // 하마모양
];
