import fetchJson from '@/utils/fetchJson';

export type GetStationResponse = {
  profile_image: string; // "//profile.img.sooplive.com/LOGO/9m/9mogu9/9mogu9.jpg"
  station: {
    display: {
      main_type: string; // "1110"
      title_type: string; // "IMAGE"
      title_text: string; // ""
      profile_text: string; // "항상 찾아와줘서 고마워!                                                                                       moguu999@gmail.com"
      skin_type: number; // 0
      skin_no: number; // 0
      title_skin_image: string; // ""
      ai_profile_conf_yn: string; // "N"
      ai_profile_str: null;
    };
    groups: {
      idx: number; // 14423
      group_no: number; // 10
      priority: number; // 999
      info: {
        group_name: string; // "루키존"
        translation_group_name: string; // "{\"ko_KR\":\"루키존\", \"en_US\":\"Rookie Zone\", \"th_TH\":\"โซนมือใหม่\", \"zh_TW\":\"新秀專區\", \"zh_CN\":\"新手专区\"}"
        group_class_name: string; // "badge_newbj"
        group_background_color: string; // "#fb4848"
      };
    }[];
    menus: {
      bbs_no: number; // 99499363
      station_no: number; // 26547847
      auth_no: number; // 101
      w_auth_no: number; // 259
      display_type: number; // 107
      rnum: number; // 0
      line: number; // 0
      indention: number; // 0
      name: string; // "구구가 쓰는 곳"
      name_font: number; // 0
      main_view_yn: number; // 0
      view_type: number; // 0
    }[];
    upd: {
      station_no: number; // 26547847
      user_id: string; // "9mogu9"
      asp_code: number; // 0
      fan_cnt: number; // 27489
      today0_visit_cnt: number; // 613
      today1_visit_cnt: number; // 6125
      total_visit_cnt: number; // 1583577
      today0_ok_cnt: number; // 71
      today1_ok_cnt: number; // 170
      today0_fav_cnt: number; // 3
      today1_fav_cnt: number; // 31
      total_ok_cnt: number; // 124301
      total_view_cnt: number; // 3159238
    };
    vods: {
      bbs_no: number; // 98353959
      station_no: number; // 26547847
      auth_no: number; // 101
      w_auth_no: number; // 216
      display_type: number; // 108
      rnum: number; // 0
      line: number; // 1
      indention: number; // 0
      name: string; // "방송 다시보기"
      name_font: number; // 0
      main_view_yn: number; // 0
      view_type: number; // 1
    }[];
    broad_start: string; // "2026-12-06 18:30:11"
    grade: number; // 0
    jointime: string; // "2023-12-30 17:39:34"
    station_name: string; // "Mogugu"
    station_no: number; // 26547847
    station_title: string; // ""
    total_broad_time: number; // 17976093
    user_id: string; // "9mogu9"
    user_nick: string; // "모구구"
    active_no: number; // 0
  };
  broad: {
    user_id: string; // "9mogu9"
    broad_no: number; // 299121129
    broad_cate_no: number; // 810000
    broad_title: string; // "생일 기념 손캠 술뱅.. 다시보기X"
    current_sum_viewer: number; // 317
    broad_grade: number; // 19
    subscription_only: number; // 0
    is_password: boolean; // false
  } | null;
  starballoon_top: {
    user_id: string; // "nzbextcl2"
    user_nick: string; // "스톰해머"
    profile_image: string; // "//profile.img.sooplive.com/LOGO/nz/nzbextcl2/nzbextcl2.jpg"
  }[];
  sticker_top: {
    user_id: string; // "nzbextcl2"
    user_nick: string; // "스톰해머"
    profile_image: string; // "//profile.img.sooplive.com/LOGO/nz/nzbextcl2/nzbextcl2.jpg"
  }[];
  subscription: {
    total: number; // 295
    tier1: number; // 184
    tier2: number; // 111
  };
  is_best_bj: boolean; // true
  is_partner_bj: boolean; // false
  is_ppv_bj: boolean; // false
  is_af_supporters_bj: boolean; // false
  is_shopfreeca_bj: boolean; // false
  is_favorite: boolean; // false
  is_subscription: boolean; // false
  is_owner: boolean; // false
  is_manager: boolean; // false
  is_notice: boolean; // false
  is_adsence: boolean; // true
  is_mobile_push: boolean; // false
  subscribe_visible: string; // "on"
  country: string; // "KR"
  current_timestamp: string; // "2026-12-07 00:56:29"
};

const getStation = (userId: string, signal?: AbortSignal) =>
  fetchJson<GetStationResponse>(
    `https://chapi.sooplive.com/api/${userId}/station`,
    { signal },
  );

export default getStation;
