// ============================================================
// src/locales.js — 表示テキストの辞書
//   テキストを直したいときはこのファイルだけを編集してください。
//   ja / en の両方に同じキーを用意します（en が無い場合は ja が表示されます）。
// ============================================================

export const messages = {
  // ----------------------------------------------------------
  // 日本語
  // ----------------------------------------------------------
  ja: {
    meta: {
      title: 'TENCHI SOTOZAKI — Film / Design Portfolio',
      description: '外崎天地（Tenchi Sotozaki）のポートフォリオ。ミュージックビデオ・映像制作・Webデザイン。KEST STUDIO.',
    },

    common: {
      siteTitle: 'TENCHI SOTOZAKI',
      studio: 'KEST STUDIO',
      copyright: '©2026',
      close: '閉じる',
      langLabel: '表示言語',
    },

    // ランディングページ（この画面だけ、日本語はひらがな＋手書き風フォント）
    landing: {
      nav: {
        movie:     'エイゾウ',
        instagram: 'インスタグラム',
        coverArt:  'ジャケット',
        music:     'オンガク',
        profile:   'ジコショウカイ',
      },
      corner: 'カドヒット',
    },


    // 作品一覧ページ
    works: {
      categories: {
        All: 'ALL',
        Movie: 'MOVIE',
        Music: 'MUSIC',
        CoverArt: 'COVER ART',
        WebDesign: 'WEB DESIGN',
      },
      empty: 'COMING SOON',
      watchOnYoutube: 'WATCH ON YOUTUBE ↗',
      listenStream: 'LISTEN / STREAM ↗',
      // Music カテゴリのアーティスト紹介
      artist: {
        role: 'Rapper / Beatmaker',
        name: 'TENCHI',
        bio: '2019年からShinkaiman名義でRapper／Beatmakerとして活動開始。AbemaTV「RAPSTAR 2024」のSELECTION CYPHER選出を機に、Tenchiへ改名。ビートメイク、映像ディレクションまで自身で手がけ、オリジナリティの追求に重きを置く。現在、初のアルバム制作中。',
        metaAreaLabel: '活動エリア',
        metaAreaValue: '函館市 北海道',
        metaOriginLabel: '出身地',
        metaOriginValue: '函館市 北海道',
        metaBirthLabel: '生年月日',
        metaBirthValue: '2002年09月27日',
        metaSinceLabel: '活動開始年',
        metaSinceValue: '2024年',
      },
    },

    // プロフィールページ
    profile: {
      headerLink: 'WORKS →',
      aboutIndex: '01 — About',
      heading: 'TENCHI\nSOTOZAKI',
      subheading: '外崎 天地',
      bio1: '2002年生まれ、北海道函館市を拠点に活動する映像ディレクター / クリエイター。ミュージックビデオのディレクション・撮影・編集を軸に、Webデザイン、音楽制作まで領域を横断して手がける。',
      bio2: '企画から撮影、編集、仕上げまでを一人で完結できることを強みに、ジャンルの境界を引かず「作りたい画」をまっすぐ形にすることを大切にしている。',
      metaBaseLabel: '拠点',
      metaBaseValue: '函館市 北海道',
      metaBornLabel: '生年',
      metaBornValue: '2002年',
      metaStudioLabel: 'Studio',
      metaStudioValue: 'KEST STUDIO',

      activitiesIndex: '02 — Activities',
      act1Title: 'FILM / MV DIRECTION',
      act1Desc: 'ミュージックビデオを中心に、ディレクション・撮影・編集までワンストップで制作。アーティストの世界観を軸にした映像表現を追求している。',
      act2Title: 'WEB DESIGN',
      act2Desc: 'UI/UXデザイン。函館市内の店舗を回遊させるデジタルスタンプラリー「Hako-Stamp」などを手がける。',
      act3Title: 'COVER ART',
      act3Desc: '音楽リリースのジャケットをはじめとするアートワークのデザイン。音の世界観をビジュアルに落とし込む。',
      act4Title: 'MUSIC',
      act4Desc: '2019年よりShinkaiman名義でRapper / Beatmakerとして活動開始。AbemaTV「RAPSTAR 2024」SELECTION CYPHER選出を機にTenchiへ改名。Tenchi Sotozaki名義ではLofi beatsも制作している。',
    },
  },

  // ----------------------------------------------------------
  // English
  // ----------------------------------------------------------
  en: {
    meta: {
      title: 'TENCHI SOTOZAKI — Film / Design Portfolio',
      description: 'Portfolio of Tenchi Sotozaki — music videos, film production and web design. KEST STUDIO.',
    },

    common: {
      siteTitle: 'TENCHI SOTOZAKI',
      studio: 'KEST STUDIO',
      copyright: '©2026',
      close: 'Close',
      langLabel: 'Language',
    },

    landing: {
      nav: {
        movie:     'MV',
        instagram: 'INSTAGRAM',
        coverArt:  'COVER ART',
        music:     'MUSIC',
        profile:   'PROFILE',
      },
      corner: 'CORNER HITS',
    },


    works: {
      categories: {
        All: 'ALL',
        Movie: 'MOVIE',
        Music: 'MUSIC',
        CoverArt: 'COVER ART',
        WebDesign: 'WEB DESIGN',
      },
      empty: 'COMING SOON',
      watchOnYoutube: 'WATCH ON YOUTUBE ↗',
      listenStream: 'LISTEN / STREAM ↗',
      artist: {
        role: 'Rapper / Beatmaker',
        name: 'TENCHI',
        bio: 'Active since 2019 as a rapper and beatmaker under the name Shinkaiman. Renamed to Tenchi after being selected for the SELECTION CYPHER on AbemaTV’s RAPSTAR 2024. Handles beatmaking and video direction personally, with originality as the priority. Currently at work on a first album.',
        metaAreaLabel: 'Based in',
        metaAreaValue: 'Hakodate, Hokkaido',
        metaOriginLabel: 'From',
        metaOriginValue: 'Hakodate, Hokkaido',
        metaBirthLabel: 'Born',
        metaBirthValue: 'September 27, 2002',
        metaSinceLabel: 'Active since',
        metaSinceValue: '2024',
      },
    },

    profile: {
      headerLink: 'WORKS →',
      aboutIndex: '01 — About',
      heading: 'TENCHI\nSOTOZAKI',
      subheading: 'Film Director / Creator',
      bio1: 'Born in 2002, a film director and creator based in Hakodate, Hokkaido. Centred on directing, shooting and editing music videos, with work reaching across web design and music production.',
      bio2: 'Concept, camera, edit and finish are all handled in-house by one person. No lines are drawn between genres — what matters is putting the image in mind on screen exactly as it was imagined.',
      metaBaseLabel: 'Based in',
      metaBaseValue: 'Hakodate, Hokkaido',
      metaBornLabel: 'Born',
      metaBornValue: '2002',
      metaStudioLabel: 'Studio',
      metaStudioValue: 'KEST STUDIO',

      activitiesIndex: '02 — Activities',
      act1Title: 'FILM / MV DIRECTION',
      act1Desc: 'Music videos produced end to end — direction, cinematography and editing in one place. Each piece is built around the world the artist already lives in.',
      act2Title: 'WEB DESIGN',
      act2Desc: 'UI/UX design. Projects include Hako-Stamp, a digital stamp rally that walks visitors between shops across Hakodate.',
      act3Title: 'COVER ART',
      act3Desc: 'Artwork design for music releases and beyond — translating the world of a record into a single still image.',
      act4Title: 'MUSIC',
      act4Desc: 'Active since 2019 as a rapper and beatmaker under the name Shinkaiman. Renamed to Tenchi after being selected for the SELECTION CYPHER on AbemaTV’s RAPSTAR 2024. Also produces lofi beats as Tenchi Sotozaki.',
    },
  },
};
