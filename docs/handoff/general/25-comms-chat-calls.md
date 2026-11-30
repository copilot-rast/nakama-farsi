---
title: چت و تماس با comms (وب)
titleEn: Chat and calls with comms (web)
summary: نصب SDK وب comms، وصل شدن، چت با دوست، پیام صوتی و ویدیویی، واکنش و دیده‌شدن، تماس صوتی و تصویری، جلسه، اعلان پوش و قانون دوستی
---

این بخش برای فرانت وب است. چت، تماس و جلسه در سرویس جداگانه‌ای به نام comms اجرا می‌شوند. سرور بازی فقط دو کار می‌کند: برای بازیکن توکن comms می‌سازد ([توکن کاربر comms](06-comms-user-token.md)) و بازیکن‌ها را در comms به هم وصل می‌کند. بقیهٔ کار با SDK وب comms است.

ویس داخل مسابقه به این بخش ربطی ندارد و همچنان با `voice_token` کار می‌کند.

## ۱. چه کسانی می‌توانند به هم پیام بدهند

مدیر سرور در کنسول (تنظیمات پروژه › سرور ویس › «چه کسانی در comms به هم پیام بدهند و زنگ بزنند») یکی از این سه حالت را انتخاب می‌کند:

| حالت | چه می‌شود |
| --- | --- |
| فقط دوست‌ها (پیش‌فرض) | دو بازیکن وقتی دوست شدند در comms به هم وصل می‌شوند: گفتگوی خصوصی، تماس صوتی و تصویری، و گروه با دوست‌ها |
| همهٔ بازیکن‌ها | همه در یک فضای مشترک به نام `players` هستند و هر کسی می‌تواند به هر کسی پیام بدهد یا زنگ بزند. تماس گروهی و جلسه هم فقط در این حالت معنی دارد |
| خاموش | سرور کسی را به هم وصل نمی‌کند. فقط ویس مسابقه می‌ماند |

در حالت «فقط دوست‌ها»:

* وصل شدن وقتی است که دوستی دوطرفه شود، یعنی درخواست قبول شود. درخواستِ در انتظار کسی را وصل نمی‌کند.
* با حذف دوستی یا بلاک، تماس بین آن دو بسته می‌شود و گفتگوی خصوصی‌شان فقط‌خواندنی می‌شود. پیام‌های قبلی می‌مانند، ولی پیام تازه رد می‌شود.
* اگر دوباره دوست شوند، همان گفتگوی قبلی دوباره باز می‌شود.
* هر بار که اپ `comms_user_token` را صدا می‌زند، سرور فهرست دوست‌های بازیکن را با comms یکی می‌کند. پس دوستی‌هایی که قبل از روشن شدن این قابلیت بوده‌اند هم وصل می‌شوند.

## ۲. نصب SDK

بستهٔ SDK روی npm نیست. دو فایل `tgz` را از کنسول مدیریت دانلود کنید: دکمهٔ «راهنمای فرانت» در نوار بالای کنسول، بخش «فایل‌های همراه». اگر به کنسول دسترسی ندارید، از مدیر سرور بخواهید همین دو فایل را برایتان بفرستد. فایل‌ها را در پروژه بگذارید، مثلاً در پوشهٔ `vendor/`:

```bash
pnpm add ./vendor/comms-sdk-0.3.0.tgz livekit-client
```

* بستهٔ `@comms/sdk` لازم است و به هیچ فریم‌ورکی وابسته نیست.
* بستهٔ `livekit-client` فقط برای تماس و جلسه لازم است و فقط وقتی بار می‌شود که تماس وصل شود.
* بستهٔ `@comms/react` اختیاری است. کامپوننت‌های آماده دارد (چت، تماس، جلسه)، راست‌به‌چپ و فارسی را پشتیبانی می‌کند و به React ۱۹ نیاز دارد.

بستهٔ `@comms/react` خودش به `@comms/sdk` نیاز دارد و نصب‌کننده آن را در npm پیدا نمی‌کند. پس پیش از نصبش، به نصب‌کننده بگویید `@comms/sdk` را از همان فایل بردارد. در pnpm، در فایل `pnpm-workspace.yaml`:

```yaml
overrides:
  "@comms/sdk": "file:./vendor/comms-sdk-0.3.0.tgz"
```

در npm، بعد از نصب `@comms/sdk`، این را به `package.json` اضافه کنید:

```json
{ "overrides": { "@comms/sdk": "$@comms/sdk" } }
```

بعد:

```bash
pnpm add ./vendor/comms-react-0.1.0.tgz react react-dom
```

پیش از اولین درخواست از مرورگر:

* نشانی صفحهٔ وب شما (origin) باید در `allowed_origins` برنامهٔ comms ثبت شده باشد. اگر نباشد، comms همهٔ درخواست‌ها و اتصال‌های مرورگر را رد می‌کند. این را مدیر comms تنظیم می‌کند.
* فایل‌های کمکی SDK (حذف نویز، محو کردن پس‌زمینه، صداها، ایموجی) باید از دامنهٔ خود شما سرو شوند. در Vite از `commsAssets()` در `@comms/react/vite` استفاده کنید، یا `npx comms-assets copy public/comms-assets` را اجرا کنید و همان مسیر را به‌عنوان `assetBaseUrl` بدهید. SDK چیزی از CDN بیرونی نمی‌گیرد.

## ۳. وصل شدن

```ts
import { createClient } from '@comms/sdk'

async function commsToken(): Promise<string> {
  const r = await nakama.rpc(session, 'comms_user_token', {})
  const data = r.payload as { enabled: boolean; token?: string; reason?: string }
  if (!data.enabled || !data.token) throw new Error(data.reason || 'COMMS_TOKENS_DISABLED')
  return data.token
}

const info = (await nakama.rpc(session, 'comms_user_token', {})).payload as { enabled: boolean; url?: string }
if (info.enabled) {
  const comms = createClient({ baseUrl: info.url!, getUserToken: commsToken, session: { store: 'device' } })
  comms.start()
}
```

* با `session: { store: 'device' }` نشست و صف پیام‌های فرستاده‌نشده در IndexedDB می‌ماند و بین تب‌ها مشترک است. بدون آن، هر دو فقط در حافظه‌اند.
* اتصال زنده با WebSocket است. اگر شبکه یا پراکسی آن را ببندد، SDK خودش به روش دیگری (SSE) وصل می‌شود.
* هنگام خروج بازیکن از بازی، `await comms.signOut()` را صدا بزنید.

### وضعیت اتصال

مقدار `comms.status` یک store است: `subscribe(fn)` و `getSnapshot()`. مقدار آن `{ state, reason, user }` است و `state` یکی از این‌هاست:

| `state` | کار اپ |
| --- | --- |
| `idle`، `connecting` | در حال وصل شدن |
| `connected` | آماده |
| `reconnecting`، `offline` | پیام‌ها در صف می‌مانند و بعد از وصل شدن فرستاده می‌شوند. یک نوار «در حال اتصال» کافی است |
| `unauthenticated` | توکن گرفته نشد. اگر `comms_user_token` جواب `enabled: false` داد، بخش چت را پنهان کنید؛ وگرنه `comms.retry()` |
| `closed` | با `stop()` یا `signOut()` بسته شده |

رویدادها: `comms.on('state', fn)`، `comms.on('unauthenticated', fn)` و `comms.on('event', fn)` برای همهٔ رویدادهای خام.

### خطاها

همهٔ خطاهای comms از نوع `CommsError` هستند با `code`، `status`، `retryAfter` و `requestId`. اگر `error.transient` درست باشد (شبکه، timeout، `rate_limited`، خطای ۵xx)، می‌شود دوباره امتحان کرد.

| `code` | معنی |
| --- | --- |
| `network`، `timeout` | شبکه |
| `rate_limited` | درخواست زیاد. بعد از `retryAfter` ثانیه |
| `forbidden` | اجازه ندارد. مثلاً در گفتگوی فقط‌خواندنی پیام فرستاده |
| `not_found` | گفتگو یا کاربر نیست، یا بازیکن اجازهٔ دیدنش را ندارد |
| `invalid_request` | بدنهٔ درخواست غلط است. `message` فیلد را می‌گوید |
| `file_not_ready` | فایل هنوز آماده نشده |
| `unsupported` | مرورگر این قابلیت را ندارد (مثلاً ضبط پیام ویدیویی) |
| `signed_out` | از comms خارج شده |

## ۴. شروع گفتگو با یک دوست: `comms_peer`

برای گفتگوی خصوصی و تماس با یک بازیکن، اول این RPC ناکاما را صدا بزنید:

```text
comms_peer   { "userId": "<شناسهٔ بازیکن مقابل>" }
```

| جواب | معنی |
| --- | --- |
| `{ "enabled": true, "linked": true, "space": "...", "conversationId": "..." }` | آماده است. `conversationId` گفتگوی خصوصی است و `space` را برای تماس لازم دارید |
| `{ "enabled": true, "linked": false, "reason": "NOT_FRIENDS" }` | در حالت «فقط دوست‌ها»، این دو دوست نیستند. دکمهٔ پیام و تماس را نشان ندهید |
| `{ "enabled": false, "reason": "COMMS_LINKS_OFF" }` | مدیر اتصال را خاموش کرده |
| `{ "enabled": false, "reason": "COMMS_TOKENS_DISABLED" }` یا `COMMS_NOT_CONFIGURED` | comms روشن یا کامل نیست. بخش چت را پنهان کنید |

| خطا | کار اپ |
| --- | --- |
| `INVALID_USER` | شناسه غلط است یا شناسهٔ خود بازیکن است |
| `USER_NOT_FOUND` | چنین بازیکنی نیست |
| `COMMS_UNAVAILABLE` | comms الان جواب نمی‌دهد. کمی بعد دوباره امتحان کنید |
| `COMMS_PEER_RATE_LIMITED` (429) | بیش از ۶۰ بار در دقیقه. در حلقه صدا نزنید |

مقدار `space` و `conversationId` برای هر جفت ثابت است. می‌توانید تا آخر نشست نگهشان دارید. شناسهٔ کاربر در comms همان شناسهٔ بازیکن ناکاماست.

## ۵. چت

```ts
import { createChat } from '@comms/sdk/chat'

const chat = createChat(comms)
const settings = await chat.settings()
```

متغیر `settings` محدودیت‌های سرور را می‌دهد: `maxTextLength`، `maxFileSize`، `maxFilesPerMessage`، و `editWindowSeconds` و `deleteWindowSeconds` (چند ثانیه بعد از فرستادن می‌شود پیام را ویرایش یا پاک کرد).

### فهرست گفتگوها

```ts
chat.list.subscribe(() => render(chat.list.getSnapshot()))
await chat.list.loadMore()
```

مقدار store: `{ items, hasMore, loading, loaded }`. هر گفتگو (`Conversation`) این‌ها را دارد: `id`، `kind` (`direct`، `group` یا `channel`)، `title`، `peer` (در گفتگوی خصوصی، شناسهٔ طرف مقابل)، `lastMessage`، `lastMessageAt`، `memberCount`، و `me` که شامل `unreadCount`، `lastReadSeq`، `draft`، `notifications` و `mutedUntil` است.

فهرست با رسیدن پیام تازه خودش به‌روز می‌شود و گفتگوی تازه‌تر بالا می‌آید. برای کشیدن به پایین، `chat.list.refresh()`. برای فیلتر، `chat.query({ kind: ['direct'], unread: true })`.

نام و عکس طرف مقابل در گفتگوی خصوصی: `await comms.users.get(conversation.peer)` که `displayName` و `avatarUrl` می‌دهد. وضعیت آنلاین: `comms.users.presence([id1, id2])`.

### بازکردن یک گفتگو

```ts
const peer = (await nakama.rpc(session, 'comms_peer', { userId: friendId })).payload
const conv = chat.open(peer.conversationId)
conv.subscribe(() => render(conv.getSnapshot()))
```

مقدار store:

| فیلد | معنی |
| --- | --- |
| `conversation` | خود گفتگو |
| `messages` | پیام‌ها به ترتیب `seq` (حداکثر ۳۰۰ پیام در حافظه) |
| `pending` | پیام‌هایی که هنوز نرفته‌اند: `state` یکی از `queued`، `sending` یا `failed`، با `progress` برای آپلود |
| `typing` | شناسهٔ کسانی که در حال نوشتن‌اند |
| `hasOlder`، `loading` | برای بار کردن پیام‌های قدیمی‌تر: `conv.loadOlder()` |
| `access` | `ok`، `denied`، `removed` یا `unknown` |
| `unreadDividerSeq` | جای خط «پیام‌های خوانده‌نشده» |

با بستن صفحه، `conv.close()` را صدا بزنید. برای رفتن به یک پیام قدیمی (مثلاً از جست‌وجو): `conv.jumpTo(seq)`.

### فرستادن پیام

```ts
const ref = conv.send({ text: 'سلام', replyTo: message.id })
conv.send({ text: 'عکس بازی', files: [file] })
```

* متد `send` فوراً برمی‌گردد و پیام اول در `pending` دیده می‌شود. اگر بازیکن آفلاین باشد، بعد از وصل شدن یک بار فرستاده می‌شود.
* پیام شکست‌خورده در `comms.queue` می‌ماند و می‌شود دوباره فرستادش یا کنارش گذاشت.
* فیلد `mentions` آرایه‌ای از شناسهٔ کاربرهاست.
* ویرایش: `conv.edit(id, text)`. حذف: `conv.delete(id, 'me')` یا `conv.delete(id, 'everyone')`.
* هر پیام (`Message`) این‌ها را دارد: `kind` (`text`، `voice`، `videoNote` یا `system`)، `sender`، `text`، `attachments`، `replyTo`، `forwarded`، `linkPreview`، `reactions`، `viewCount`، `pinned`، `editedAt` و `deletedAt`.
* لینک دانلود فایل: `await conv.fileUrl(messageId, fileId)` که `{ url, expiresAt }` می‌دهد. لینک کوتاه‌عمر است، پس ذخیره‌اش نکنید.

### پیام صوتی و پیام ویدیویی

```ts
import { recordVoice, voiceSupport, recordVideoNote, videoNoteSupport } from '@comms/sdk/recorders'

if (voiceSupport() !== 'none') {
  const rec = await recordVoice({ settings })
  const voice = await rec.stop()
  conv.send({ voice: { blob: voice.blob, durationMs: voice.durationMs, waveform: voice.waveform } })
}

if (videoNoteSupport() === 'supported') {
  const rec = await recordVideoNote({ settings })
  preview.srcObject = rec.preview
  const note = await rec.stop()
  conv.send({ videoNote: note })
}
```

* هر دو ضبط‌کننده store هستند با `phase`، `elapsedMs` و `levels` (برای نمایش موج صدا). `cancel()` ضبط را بدون فرستادن دور می‌اندازد.
* پیام ویدیویی دایره‌ای و حداکثر یک دقیقه است. سقف پیام صوتی را سرور تعیین می‌کند.

### واکنش، دیده‌شدن و خوانده‌شدن

| کار | متد |
| --- | --- |
| واکنش و برداشتن آن | `conv.react(id, '❤️')`، `conv.unreact(id, '❤️')` |
| شمار واکنش‌ها | در هر پیام: `reactions: [{ emoji, count, me }]` |
| چه کسانی این واکنش را زده‌اند | `conv.reactions(id, '❤️')` |
| ثبت «دیده شد» | `conv.markViewed([id1, id2])`، وقتی پیام در صفحه دیده شد. SDK آن‌ها را دسته‌ای می‌فرستد |
| شمار و فهرست بیننده‌ها | `message.viewCount` و `conv.views(id)` |
| ثبت «خوانده شد» | `conv.markRead(seq)` با `seq` آخرین پیام دیده‌شده |
| تا کجا هر عضو خوانده | `conv.receipts()` که `[{ user, lastReadSeq }]` می‌دهد. برای تیک دوم پیام‌های خودتان |
| در حال نوشتن | `conv.typing(true)` هنگام تایپ و `conv.typing(false)` بعد از فرستادن |
| پیش‌نویس | `conv.saveDraft(text)`. در `conversation.me.draft` برمی‌گردد |

### بقیهٔ کارهای گفتگو

| کار | متد |
| --- | --- |
| سنجاق کردن | `conv.pin(id)`، `conv.unpin(id)`، `conv.pins()` |
| بازفرستادن به گفتگوی دیگر | `conv.forward(id, toConversationId)` یا `conv.forwardMany(ids, to)` |
| عکس‌ها و فایل‌های گفتگو | `conv.media('image')`. نوع‌ها: `image`، `video`، `file`، `voice`، `video_note` و `link` |
| گزارش پیام | `conv.report(id, reason, note)` |
| اعلان این گفتگو | `conv.setNotifications({ level: 'mentions' })` یا `'none'` یا `'all'`، و `mutedUntil` برای بی‌صدا کردن موقت |
| جست‌وجو | `chat.search({ q: 'متن', conversation: id })`. بدون `conversation` در همهٔ گفتگوها می‌گردد |

### گروه

```ts
const group = await chat.createGroup({ title: 'تیم ما', members: [friendA, friendB] })
```

* در حالت «فقط دوست‌ها» فقط دوست‌های وصل‌شده را می‌شود به گروه اضافه کرد. برای هر عضو یک بار `comms_peer` صدا بزنید تا مطمئن شوید وصل است.
* اعضا: `conv.members`. تغییر نام و عکس: `conv.update({ title, avatarFileId })`. ترک گروه: `conv.leave()`.
* گفتگوی خصوصی را ترک نمی‌شود کرد.

### وقتی دوستی تمام شد

در حالت «فقط دوست‌ها»، بعد از حذف دوستی یا بلاک، گفتگوی خصوصی سر جایش می‌ماند و پیام‌های قبلی خوانده می‌شوند، ولی فرستادن پیام با `forbidden` رد می‌شود و تماس تازه با `not_found`. پیشنهاد: اگر `comms_peer` جواب `NOT_FRIENDS` داد، جای کادر نوشتن یک متن کوتاه بگذارید، مثلاً «برای پیام دادن باید دوباره دوست شوید».

## ۶. تماس صوتی و تصویری

```ts
import { createCalls } from '@comms/sdk/calls'

const calls = createCalls(comms)
calls.state.subscribe(() => renderCalls(calls.state.getSnapshot()))
```

مقدار store: `{ incoming, current, media, error }`.

* فیلد `incoming`: تماس‌هایی که برای این بازیکن زنگ می‌خورند. SDK بعد از هر بار وصل شدن، تماس‌هایی را که هنوز زنگ می‌خورند خودش می‌گیرد.
* فیلد `current`: تماس فعلی.
* فیلد `media`: اطلاعات اتصال صدا و تصویر.

### زنگ زدن

```ts
const peer = (await nakama.rpc(session, 'comms_peer', { userId: friendId })).payload
const call = await calls.start({ space: peer.space, targets: [friendId], media: 'video' })
const room = await calls.connect(calls.state.getSnapshot().media!)
```

* مقدار `media` یکی از `audio` یا `video` است.
* اگر طرف مقابل در تماس دیگری باشد، `media` در جواب `null` است و تماس وصل نمی‌شود. پیام «مشغول است» نشان بدهید.
* اگر خود بازیکن در تماس دیگری باشد، خطای `busy` می‌گیرد.

### جواب دادن

```ts
const ringing = calls.state.getSnapshot().incoming[0]
await calls.accept(ringing.id)
const room = await calls.connect(calls.state.getSnapshot().media!)
```

* رد کردن: `calls.decline(id)`. قطع کردن: `calls.hangup(id)`.
* متد `accept` می‌تواند با `already_answered` (روی دستگاه دیگری جواب داده شده)، `not_ringing` یا `call_ended` رد شود. SDK آن تماس را خودش از `incoming` برمی‌دارد.
* بستن پنجرهٔ زنگ بدون رد کردن: `calls.dismiss(id)`.

### داخل تماس

متغیر `room` یک store است با وضعیت شرکت‌کننده‌ها و متدهای زیر:

| متد | کار |
| --- | --- |
| `setMicrophone(on)`، `setCamera(on)` | میکروفون و دوربین |
| `setScreenShare(on)` | اشتراک صفحه (در تماس صوتی هم مجاز است) |
| `switchDevice(kind, deviceId)` | عوض کردن میکروفون (`audioinput`)، دوربین (`videoinput`) یا بلندگو (`audiooutput`) |
| `startAudio()` | اگر مرورگر پخش خودکار را بست، این را از یک کلیک صدا بزنید |
| `disconnect()` | قطع اتصال صدا و تصویر. برای پایان تماس `calls.hangup` را هم صدا بزنید |

اگر اتصال صدا قطع شد و تماس هنوز باز بود، با `calls.refreshMedia(callId)` اطلاعات تازه بگیرید و دوباره `connect` کنید.

### تاریخچه و تماس‌های بی‌پاسخ

* تاریخچهٔ تماس با یک دوست: `calls.history(peer.space)`. فقط بی‌پاسخ‌ها: `calls.history(peer.space, undefined, { outcome: 'missed' })`.
* شمار بی‌پاسخ‌های دیده‌نشده: `calls.summary(space)`، که `missedUnseen` می‌دهد.
* بعد از دیدن تاریخچه: `calls.markSeen(space)`.

### تماس گروهی

تماس گروهی یعنی `start` با چند `targets`. همهٔ آن‌ها باید عضو همان `space` باشند. در حالت «فقط دوست‌ها» هر `space` فقط دو نفر دارد، پس تماس گروهی فقط در حالت «همهٔ بازیکن‌ها» (فضای `players`) کار می‌کند.

## ۷. جلسه و ورود مهمان

جلسه فقط در حالت «همهٔ بازیکن‌ها» معنی دارد، چون همهٔ شرکت‌کننده‌ها باید عضو یک فضا باشند. در حالت «فقط دوست‌ها» جلسه فقط بین همان دو دوست ممکن است.

```ts
import { createMeetings } from '@comms/sdk/meetings'

const meetings = createMeetings(comms)
const m = await meetings.create({ space: 'players', title: 'تمرین تیمی', lobby: true, guestsAllowed: false })
const meeting = meetings.open(m.id)
await meeting.join()
const room = await meeting.connect()
```

* مقدار store جلسه: `phase` (`joining`، `waiting` در لابی، `joined`، `ended`، `removed` یا `error`)، `participants`، `lobby`، `messages`.
* کارهای همه: `raiseHand`، `sendMessage(body)` و `leave`.
* کارهای میزبان: `admit`، `deny`، `mute(participantId, 'microphone')`، `muteAll`، `remove`، `setRole(id, 'cohost')`، `lowerHand`، `update({ locked, lobby, screenShare })` و `end`.
* خطاها: `meeting_ended`، `meeting_locked`، `meeting_full`، `removed` و `not_in_meeting`.

ورود مهمان بدون حساب، با لینک جلسه:

```ts
import { createGuest, codeFromLocation } from '@comms/sdk/guest'

const guest = createGuest({ baseUrl: commsUrl })
await guest.load(codeFromLocation())
await guest.knock('نام مهمان')
```

مقدار `phase` به `waiting` می‌رود و بعد از پذیرش میزبان `admitted` می‌شود. آن‌وقت `guest.join()` و `guest.connect()` را صدا بزنید. مهمان فقط با لینک وارد می‌شود و جلسه نمی‌سازد.

## ۸. اعلان پوش

اعلان پوش فقط وقتی کار می‌کند که مدیر comms آن را روشن کرده باشد. اگر روشن باشد، برای پیام تازه به عضوی که آفلاین است اعلان می‌رود.

```ts
import { enablePush, unregisterPush } from '@comms/sdk'

const registration = await navigator.serviceWorker.register('/comms-sw.js')
const sub = await enablePush(comms, registration)
```

* متد `enablePush` را بعد از ورود و از یک کلیک بازیکن صدا بزنید، وگرنه مرورگر پنجرهٔ اجازه را نشان نمی‌دهد.
* اگر پوش خاموش باشد، مرورگر پشتیبانی نکند یا بازیکن اجازه ندهد، جواب `null` است.
* مقدار `sub.id` را نگه دارید و هنگام خروج `unregisterPush(comms, sub.id)` را صدا بزنید.

داخل service worker، داده‌ای که می‌رسد این شکل را دارد:

```json
{ "v": 1, "type": "chat.message", "conversation_id": "...", "conversation": "عنوان", "message_id": "...", "seq": 42, "kind": "text", "sender": { "id": "...", "name": "علی" }, "text": "سلام", "mention": false, "at": "2026-11-30T10:00:00Z" }
```

فیلدهای `conversation`، `sender.name` و `text` بسته به تنظیم سرور ممکن است نیایند.

```js
self.addEventListener('push', (event) => {
  const p = event.data.json()
  event.waitUntil(self.registration.showNotification(p.sender?.name ?? 'پیام تازه', { body: p.text ?? '', tag: p.conversation_id, data: p }))
})
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(clients.openWindow(`/chat/${event.notification.data.conversation_id}`))
})
```

## ۹. کامپوننت‌های آماده (اختیاری)

```tsx
import { CommsProvider, ChatApp, CallLayer } from '@comms/react'
import '@comms/react/styles.css'

<CommsProvider client={comms} locale="fa">
  <CallLayer />
  <ChatApp />
</CommsProvider>
```

کامپوننت `CallLayer` پنجرهٔ زنگ و تماس را روی همهٔ صفحه‌ها نشان می‌دهد. کامپوننت `ChatApp` فهرست گفتگو و صفحهٔ گفتگو را دارد. برای بازکردن گفتگو با یک دوست، باز هم اول `comms_peer` را صدا بزنید.

## ۱۰. چک‌لیست

* [ ] `comms_user_token` جواب `enabled: true` می‌دهد
* [ ] نشانی سایت در `allowed_origins` comms هست
* [ ] فایل‌های کمکی SDK از دامنهٔ خود سایت سرو می‌شوند
* [ ] دکمهٔ پیام و تماس فقط وقتی دیده می‌شود که `comms_peer` جواب `linked: true` بدهد
* [ ] بعد از حذف دوستی، کادر نوشتن بسته است و دلیلش نوشته شده
* [ ] تماس ورودی روی همهٔ صفحه‌ها زنگ می‌خورد (`calls.state.incoming`)
* [ ] هنگام خروج: `unregisterPush` و `comms.signOut()`
