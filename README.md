# 巴公 1910 · Bagong 1910

[住客端 · 手机](https://bagong-saig32.fairywand32768.chatgpt.site/) ｜ [桌面版](https://bagong-saig32.fairywand32768.chatgpt.site/web) ｜ [前台工作台](https://bagong-saig32.fairywand32768.chatgpt.site/desk)

SAIG 第 32 题。独立参赛系统。住宿须知为自拟示例，服务请求由本站前台处理，酒店没有接单或履约义务。请勿发送证件、真实房号或敏感资料。

## 连续体验

1. 向礼宾询问 “When can I check in and out?”，再问 “Who built Bagong House?”，查看出处。试试建筑故事、三种时长和三类兴趣组合的步行路线，以及可保存到本机的打车地址卡。地图会打开高德，由使用者选择起点并开始导航。
2. 在住客端点「联系前台」，用虚构房号发 “Could you bring two extra pillows and three bottles of water?”。也可先向礼宾提问，确认后再转交前台。
3. 从「前台配对与演示」打开工作台。相同浏览器选「连接本机住客」。换浏览器时，授权给可信前台的配对码只对应本次会话。请妥善保管，勿截图分享。前台点开请求、接单，回复「好的，我们会在十分钟内送到。」后标记完成。住客查看译文和原文、评价，继续发消息可重开。
4. 配对前台在「编辑须知」修改早餐时段，回住客端重新提问。配对仅修改本会话，其他住客仍读默认值。总前台凭独立的管理密钥查看所有请求和调整默认须知。

## 运行与测试

使用 Node.js 22.16 以上，构建和服务仅用内置模块。运行 node build.mjs、node verify.cjs、node preview.mjs。访问 http://127.0.0.1:15332/ 或 /desk，Ctrl+C 停止。预览采用内存 SQLite，服务重启后本地工单重置。浏览器可保留语言偏好与对话，请避免在共享设备使用。

- 住客端以手机为主：src/index.html、m.js、m.css 是 `/` 的移动界面，宽屏时居中显示。src/web.html 与 app.js 是 `/web` 桌面版。client.js、art.js 和 style.css 为两端共用。src/desk.js 和 desk.css 用于前台。src/explore.js 和 explore.css 提供建筑探索、漫步和司机卡。
- src/server/index.js 处理授权、API、工单、已读、评价及配置。src/server/knowledge.js 提供双语事实、时间判断、出处和多轮问答。src/server/model.js 负责意图选择、翻译与重试。src/server/privacy.js 检查内容。
- build.mjs 生成 dist/server/index.js。部署到自己的 Cloudflare Worker 须绑定 D1 数据库 DB，首次访问自动建表。Sites 部署需替换 .openai/hosting.json 的项目标识。环境变量 SAIG_KEY 调用赛方模型，DESK_KEY 是至少 12 字符的总前台口令，应随机生成并保密。不要将它们写入源码。
- D1 保存匿名会话映射、配对码、须知、请求、服务消息及译文、已读状态、评价和短时限流计数。配对码为持续访问凭证。总前台请在使用后退出。问答记录存于浏览器，礼宾页可清空对话，该操作不会删除服务记录。
- 常用信息由知识库直接作答。复杂提问及最近对话片段、需翻译的服务消息可提交给赛方 qwen4-max 处理。模型无法执行工单操作。遇到限流或断网，保留可确定的指南与常用服务短语，未译内容显示原文并可重试。事实缺失时请转人工。禁止上传证件及附件，并拦截可识别的敏感号码。请勿输入真实个人数据。

## 资料与创作

建筑插画由 OpenAI 图像生成工具创作，非实景照片。界面、开发与测试由 Codex 辅助完成。历史与地点资料可在页面中追溯，外部地图服务和酒店运营信息以现场为准。

- [武汉市人民政府 · 巴公房子复活记](https://www.wuhan.gov.cn/sy/whyw/202205/t20220525_1976737.shtml)
- [武汉市人民政府 · 百年巴公房子变身酒店对外开放](https://www.wuhan.gov.cn/sy/whyw/202412/t20241206_2494358.shtml)
- [武汉市人民政府 · 汉口历史街区](https://www.wuhan.gov.cn/sy/whyw/202305/t20230510_2198424.shtml)
- [酒店英文名称及设施](https://www.preferredhotels.cn/hotel/hotel-banov-townscape-wuhan)
- [酒店地址](https://m.ctrip.com/html5/hotel/hoteldetail/124576571.html)

## 可靠性与使用边界

提交服务请求或回信时，当前标签页以请求编号应对网络中断。原内容重试沿用编号，避免同一请求重复入库。关闭标签页或更换设备后请先查消息。前台与住客页在前台显示时定期同步，断网期间不会显示伪造的接单结果。

中文与英文常见服务请求可在服务端用短语及数量、时间组合进行双语转换。手动重译时，浏览器已安装且可用的设备翻译语言包可以在本机显示译文，其他情况下重试赛方接口。查看原文可核对时间、数量和要求。未接通真实房态、支付和酒店内部调度，导航依赖外部高德地图，步行路线仅供参考。

比赛使用提示：仅使用虚构资料。开放给实际酒店前，须由酒店确认住宿规则、接单人和现场流程，并配置正式访客的访问期限、清理与撤销机制。
