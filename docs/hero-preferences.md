# V2.2.0 六星英靈喜好

第五頁提供官方 3.16.0 資料中的 23 位六星英靈之固定喜愛與最愛物品。英靈原表共有 64 筆，取 `rarity=5`（六星／God），同名不同版本依獨立 index 保留。

## 來源與對應

- `UniquePlayerParamTable`：datapack.unity3d 的 MonoBehaviour pathID 76187。解析繼承欄位 `ParamMasterBase → PlayerParamMasterBase → UniquePlayerParamMaster`，完整消耗原始資料並驗證長度。
- `lovedInheritanceIds` 為最愛物品，`favoriteInheritanceIds` 為喜愛物品；0 是空欄，不是物品。
- `UniqueSoldierInheritanceStatusTable` 的 `commonPreference` 與個別例外優先於英靈清單。目前資料的三種例外陣列全部為空。
- `UniqueFavoriteItemLogic.AssignFavoriteItems`（0x2d3e894）先加入固定清單；rarity > 4 直接跳過隨機補齊，因此本頁六星喜好不套用性格抽選。
- `UniqueSoldierData.GetPresentPreference`（0x2dcf66c）先檢查通用規則，再檢查最愛，最後檢查喜愛。`TryGetCommonPreference`（0x2e7dccc）在 commonPreference 非零時採通用／例外設定。
- 喜好值：1 一般、2 喜愛、3 最愛。本頁不列一般物品。

所有六星共同喜愛：巧克力、魔女的糖果籃、聖誕節蛋糕、聖誕烤雞、吉備糰子、蘭姆酒。這 6 項在上方集中列出，每位英靈的卡片補列個別喜好；搜尋與篩選仍將通用物品計入。共 31 種物品至少被一位六星喜愛或最愛。

名稱與稱號取自 `localize_master`／`localize_master2` 的繁中欄位。フレイヤ（index 59）與フリッグ（index 60）的繁中名稱與稱號均空白，保留官方日文並標明，未自行捏造官方譯名。

## 使用

可搜尋姓名、稱號或物品，指定英靈、物品及「只查最愛／只查喜愛」。多個條件取交集；清除篩選恢復全部。喜好程度篩選決定符合條件的英靈，卡片仍展示其完整喜好。

頂部分頁保持單列左右滑動，選取超出可視範圍的頁籤時自動捲入；不再於窄螢幕改成兩排。原遠征與鑽石計算、存檔皆不變。

## 重建與驗證

先於儲存庫上一層執行 `python DFCH/scripts/extract-map-tables.py`，再執行 `python DFCH/scripts/build-hero-preferences.py`。需要 UnityPy 與原始 APK／assets 資源。

- `data/hero-preferences.json` 與 `hero-preferences-data.js` 為同一份供介面使用的資料。
- `docs/evidence/hero-preferences-source.json` 保留 23 位英靈的來源清單、全部 48 筆贈禮物品規則與原表／metadata 雜湊。
- `docs/evidence/hero-preferences-arm64.txt` 為相關原始 ARM64 指令。
- `tests/hero-preferences.test.cjs` 逐筆比對全部喜好、通用規則、同名版本及中文／日文名稱。
- `scripts/verify-heroes-ui.cjs` 檢查第五頁、篩選交集、清除、空結果與名稱回退；另執行既有頁面回歸。

範圍限使用者提供的 3.16.0 資料，不宣稱含後續新增角色。尚未進行真實手機瀏覽器截圖驗收。

## 2.2.1 官方圖片與獨立入口

`heroes.html` 可直接開啟六星英靈喜好圖鑑，僅載入喜好資料與查詢介面，不載入遠征、統計或鑽石模擬器。原第五頁提供獨立入口，兩頁共用同一套資料與渲染程式。

23 張角色圖片取自所提供 assets.zip 的 `assets/aa/Android/startup_.bundle`，依角色 key 精確配對 `prf_unique_{key}_2d` Sprite，包含泳裝及聖誕版本。轉為最長邊 384px 的透明 WebP，介面採延遲載入。來源 pathID、尺寸與 bundle SHA-256 見 `docs/evidence/hero-images-source.json`。執行 `python DFCH/scripts/extract-hero-images.py` 可重建；不需要 individual bundle。

## 2.2.2 羈絆道具圖片

通用、最愛與個別喜愛清單均顯示道具圖片與名稱。圖鑑使用的 31 種道具依 rewardId 對應官方 key，再精確配對 startup bundle 的 `icon-{key}` Sprite，轉為最長邊 96px 的透明 WebP。來源見 `docs/evidence/gift-images-source.json`；執行 `python DFCH/scripts/extract-gift-images.py` 可重建。圖片採延遲載入，載入失敗仍保留名稱；原頁與獨立頁共用渲染。

## 2.3.0 圖鑑語言

提供官方語言表的繁中、簡中、日文、英文、韓文、泰文及越南文選項。角色名、稱號、物品名讀取官方 localize_master/localize_master2；空白欄位回退日文，角色卡標明缺少翻譯。介面文字為網站自行翻譯，並非聲稱出自遊戲 UI。語言偏好以獨立 localStorage key dfch-hero-language 保存，只影響圖鑑。

使用者提供的遊戲繁中截圖確認：frigg 為「芙麗嘉／凝視羈絆的白色女神」，freya 為「弗雷雅／探求不滅之愛的黑色女神」。以明確覆寫補足原 3.16.0 表內空白；其餘語言不據此推造譯名。

所有翻譯仍包在既有 hero-preferences-data.js 與 view.js，Cloudflare build 白名單不需更改；公開輸出維持只有圖鑑。

## 2.3.2 幽靈南瓜塔補充

以 3.16.1（1923）UniqueSoldierInheritanceStatusTable（pathID 76279）補入 rewardId 305000026 / i_affection_pumpkin_pie，affectionValue=40、commonPreference=2、三組例外皆空。全部 23 位六星都列為喜愛，通用清單增為 7 種、物品選單增為 32 種。原六星資料仍來自 3.16.0，未宣稱完成新版全表更新。

繁中名稱採使用者提供的遊戲截圖「幽靈南瓜塔」。3.16.1 本地翻譯表只有日文暫名「パンプキンパイ仮」，其他語言維持缺漏回退，未自行冒充官方譯名。補充來源及原始欄位保存在 data/hero-gift-supplements.json，重建腳本會套用。圖片取自新版 datapack 的同名 Sprite（pathID 3306），可用 scripts/extract-pumpkin-image.py 重建。

## 3.18.0《迷宮飯》聯動禮物個別喜好修正（2026-11-07）

來源：3.18.0 `UniqueSoldierInheritanceStatusTable`（Unity PathID 77043）逐筆解析的
`commonPreference` 與 `exceptionNormalUniqueIndices`，交叉核對 8 位六星 ID 70–75、80、81。

- 本家 23 位六星對新增 12 種（305001028–305001039）全部是「喜愛」；
  連同舊有 7 種，這 19 種只可稱為「本家 23 位共同喜愛」。
- 原有 7 種（305000020–305000026）仍是全 31 位六星的共同喜愛。
- 12 種聯動禮物的 `commonPreference=2`（喜愛）具有指定英靈的
  `exceptionNormalUniqueIndices`（一般）例外；不能把 12 種當作全員喜愛。
- 新增 8 位 × 12 種共 96 組，實際 25 組喜愛、71 組一般、0 組最愛；
  米斯倫（80）及希斯路（81）對 12 種全部為一般。
- 資料存於 `data/hero-preferences.json` 與 `hero-preferences-data.js`，
  `commonFavorite` 為全員通用 7 種，`nativeCommonFavorite` 為本家 23 位共同喜愛 19 種；
  `collabGiftIds`、`collabGiftExceptionNormal` 保留可追溯的原始例外名單。
- 界面上方僅保留本家 23 位共同喜愛禮物區；為避免重複，移除額外的 12 種聯動料理對照區。
  各聯動英靈卡片仍列出真正喜愛的聯動料理；其餘按「一般」倍率計算，搜尋與贈送排行同樣依角色的 `favorite`／`loved` 判定。
- 不影響已核對的取得方式、羈絆證明、英靈能力與原有 23 位的喜好設定。

特別注意：舊段落中「全部六星通用」的描述僅適用於當時的 23 位或舊有 7 種，
不得套用到 3.18.0《迷宮飯》新增 8 位及 12 種料理上。

### 米斯倫與銜尾蛇鍋的資料確認

- 米斯倫（index 80）的 3.18.0 `UniquePlayerParamTable` 原始 `fixed_loved_ids=[]`、`fixed_favorite_ids=[]`，
  不是網頁遺漏個別最愛／喜愛資料。他仍喜愛 7 種基礎共通禮物；對 12 種聯動料理皆為「一般」。
  卡片維持一般的「無個別喜愛物品」呈現，不額外展示冗長的官方資料說明。
- `305001039`／`i_collab_delicious_status_point` 的繁體中文名稱由玩家於 2026-11-07 明確確認為
  **「銜尾蛇鍋」**，因此圖鑑繁中欄位與預設名稱改採此名；日文欄位繼續保留
  「ウロボロス鍋」。3.18.0 既有解析的繁中欄位原先為空，此項中文對應以玩家的遊戲官方翻譯確認為依據。
- 上方共用禮物區改為同一容器：先列全部 31 位英靈共通的基礎 7 種，接著以水平分隔線
  分出聯動 12 種，並用小字標示「聯動 12 種禮物對本家 23 位英靈皆為喜愛；
  迷宮飯 8 位依角色個別喜好判定」。不再重複設置第二個聯動列表。


## 3.19.0 羈絆道具更新（2026-12-05）

- 來源：APK 3.19.0（Build 2050）`assets/bin/Data/datapack.unity3d` / `sharedassets1.assets` / `UniqueSoldierInheritanceStatusTable`，offset `0x4757b90`、6412 bytes、62 筆，SHA-256 `b3d088a4f99b9ebf521afb6951f281aca3934c0aea7e275e5c79d415eb21e27c`。
- 新增 `305000027 / i_gingerbread_cookie` 妖精的薑餅，基礎羈絆值 40，commonPreference=2，exceptionNormalUniqueIndices=[80]，seasonType=2。繁中、日文、英文、韓文採原始語言表；其他語言保留空白。
- 舊 7 種基礎禮物也改為相同例外：米斯倫（80）一般，其餘 30 位喜愛。基礎 8 種／聯動 12 種分開顯示；全 31 位共同喜愛為 0 種，本家 23 位共同喜愛為 20 種。聯動 12 種原始例外不變。
- 圖鑑 31 位、47 種道具。羈絆計算：米斯倫 40／60（無／有結緣雕像），其餘 30 位 60／90。此更新僅針對羈絆道具；英靈名單、能力及取得方式保留既有來源。薑餅的遠征來源尚未確認，不填入推測資料。
- 新增資料的原始欄位、雜湊及例外名單見 `data/hero-preferences.json` 的 `baseGiftPreferenceSource`、`baseGiftExceptionNormal`。圖片已從同版 APK 的 `datapack.unity3d` 擷取：`icon-i_gingerbread_cookie`（Sprite pathID 2118），依原始 Sprite 圖集座標及網格還原 256×256 RGBA，再縮至 96×96 透明 WebP（`assets/gifts/305000027.webp`）。


## 英靈卡片 B2 排版

- 頭像、名稱、稱號、種族維持既有尺寸。羈絆的證明移至卡片右上角，版本／取得方式／卡池以 12px 橫向資訊列呈現，保留完整卡池名稱及聯動池展開功能。
- 卡片內容寬度不足 400px 時，證明移至名稱下方並與頭像共用兩列；資訊列自動換行，保持電腦雙欄、手機單欄。保留字體縮放、主題與色覺模式。
- 僅調整英靈喜好卡片排版；原有最愛／喜愛道具列、推薦對象、查看能力與羈絆數值不變。
