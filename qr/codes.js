/* QRの印の表（毎月ここに1行ずつ足す）
   印の決まり：年月4桁＋刷り物の記号1字（例 2612C＝2026年12月の券）。同じ月に2回ある月は、年月日6桁＋記号（例 261205C）。
   記号：F＝チラシ（flyer）、C＝割引の券（coupon）、D＝ぬりえ（drawing）、P＝貼り出すチラシ（poster）。一度決めた記号は変えない。
   QRに入れるURL：HTTPS://BLUEMOUSE.BLUE/Q/印/ （大文字）。同じ中身を /q/印の小文字/ にも置く（小文字に変える読み取りアプリがあるため）。 */
window.BM_QR = {
  // GA4の測定ID。ホームページ全体と同じプロパティ（bluemouse.blue／所有:584@bluemouse.blue）。空にすると数えずにすぐ行き先へ移る。
  GA4_ID: "G-3GLCNC8RL4",
  CODES: {
    "2612C": {
      dest: "https://bluemouse.blue/monosashi/",           // 特設サイト（ものさしマルシェ）。2026-12-05 に地図から切り替え
      fallback: "https://maps.app.goo.gl/XyQAsUGiNQGYoB1R9", // 特設サイトがまだ開いていない（404）ときだけ、Googleマップの施設のページへ
      utm_source: "coupon",                                // どの刷り物か
      utm_medium: "print_qr",                              // 刷り物のQR
      utm_campaign: "monosashi_marche_2612",               // どの回の会か
      utm_content: "crepe_half_price",                     // 刷り物の中のどれか
      event_date: "2026-12-12"
    },
    "2612F": {
      dest: "https://bluemouse.blue/monosashi/",           // 特設サイト（ものさしマルシェ）。チラシの裏、会場の案内の横のQR（2026-12-08 追加）
      fallback: "https://maps.app.goo.gl/XyQAsUGiNQGYoB1R9", // 特設サイトが開いていない（404）ときだけ、Googleマップの施設のページへ
      utm_source: "flyer",
      utm_medium: "print_qr",
      utm_campaign: "monosashi_marche_2612",
      utm_content: "back_venue",
      event_date: "2026-12-12"
    }
  }
};
