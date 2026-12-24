# 勞工權益計一計 WorkRights Calc HK

香港勞工權益免費計算器，任何人可用、冇廣告、MIT 開源。所有計算喺用戶裝置完成，唔上傳、冇追蹤。

**重要：只供參考，唔係法律意見。** 公式按勞工處及積金局公開資料（2026-12-24 核實），法例詮釋以《僱傭條例》原文為準；有爭議請向勞工處勞資關係科查詢或尋求法律意見。

## 功能
- 遣散費／長期服務金：2025-05-01 取消強積金對沖分段（轉制前／後）、工資上限 HK$22,500、總上限 HK$390,000、強制性供款只可對沖轉制前部分、自願性供款／按年資酬金可對沖兩部分
- 12 個月平均工資（連剔除未獲全薪期間）
- 代通知金、有薪年假／法定假日薪酬、疾病津貼（五分之四、累積上限 120 天）
- 產假薪酬（14 星期、第 11–14 星期上限 HK$80,000）、侍產假薪酬（5 天）
- 強積金強制性供款（5%、最低 HK$7,100／最高 HK$30,000 有關入息）
- 日薪／件薪遣散費／長服金：轉制前後分別任選最後 30 個正常工作日中 18 天工資總和（每服務一年上限 HK$15,000）
- 法定最低工資核對：2026-05-01 起每小時 HK$43.1（時薪可改，粗略核對）
- 離職結算清單、複製摘要、列印／PDF
- 一般模式（大字大掣）＋進階模式；繁體中文／简体中文／English 即時切換記住選擇
- 字體三檔、高對比、朗讀結果、鍵盤與螢幕閱讀器支援、減少動畫
- PWA：首次開啟需要網絡，之後可離線使用；新版本溫和提示（每日查一次）

## 官方來源
- 勞工處取消強積金對沖專題：https://www.op.labour.gov.hk/tc/faq.html
- 勞工處《僱傭條例簡明指南》：https://www.labour.gov.hk/tc/public/pdf/wcp/ConciseGuide/EO_guide_full.pdf
- 勞工處 2026 年法定假日：https://www.labour.gov.hk/eng/news/latest_holidays2026.htm
- 積金局強制性供款：https://www.mpfa.org.hk/mpf-system/mandatory-contributions/self-employed-persons

產品比較見 `docs/comparison.md`。測試：`node tests/calc.test.js`

---

# WorkRights Calc HK (English)

Free Hong Kong employment-rights calculator for everyone. No ads, MIT open source, all calculations run on-device with no uploads or tracking.

**Reference only — not legal advice.** Formulas follow published Labour Department and MPFA guidance (checked 2026-12-24); the Employment Ordinance prevails.

Features: severance/long service payment with the 1 May 2025 MPF-offsetting abolition split, 12-month average wages, payment in lieu of notice, annual leave/statutory holiday pay, sickness allowance, maternity/paternity pay, MPF mandatory contributions, daily/piece-rate severance & LSP (chosen 18 days' wages), statutory minimum wage check (HK$43.1/hour from 1 May 2026), final-payment checklist, simple + advanced modes, Traditional/Simplified Chinese + English, accessibility options, offline PWA after first load.

---

# 劳工权益计一计（简体中文）

香港劳工权益免费计算器，任何人可用、没广告、MIT 开源。所有计算在用户装置完成，不上传、没追踪。

**只供参考，不是法律意见。** 公式按劳工处及积金局公开资料（2026-12-24 核实），法例诠释以《雇佣条例》原文为准。

功能：遣散费／长期服务金取消对冲分段（月薪及日薪／件薪任选18天工资）、法定最低工资核对（2026-05-01起每小时HK$43.1）、12 个月平均工资、代通知金、年假／假日薪酬、疾病津贴、产假／侍产假薪酬、强积金供款、离职清单、双模式、繁简英三语、无障碍选项、离线 PWA（首次开启需要网络）。
