# Backend endpoints — حالة الربط

تاريخ الفحص: 2026-12-09. البنود 1–4 مجرّبة على الـ API المباشر (`/api/v1`) بدون توكن: `401` يعني المسار موجود ومحمي، و`404` يعني المسار غير موجود.

| # | الميزة | Endpoint | موجود في الـ API | مربوط في الواجهة | المطلوب من الباك إند |
|---|---|---|---|---|---|
| 1 | إعدادات التنبيهات | `GET/PUT tours/my/notification-settings` 🔒 | ✅ (`401` بدون توكن) | ✅ | تأكيد شكل الرد بمثال حقيقي |
| 2 | المدفوعات والفواتير | `GET tours/my/payments` · `GET tours/my/payments/{booking_code}/invoice` 🔒 | ✅ | ✅ | تأكيد شكل الرد بمثال حقيقي |
| 3 | تسجيل الخروج وإلغاء التوكن | `POST user/auth/logout` 🔒 | ✅ (انتشر، كان `404` قبل) | ✅ | لا شيء |
| 4 | رمز الدخول بالبريد للحسابات المفعّلة | `POST user/auth/visitor/request-code` + `POST user/auth/verify-code` | ✅ | ✅ (حل مؤقت) | اعتماد هذا الحل أو توفير endpoint مخصّص |
| 5 | **Endpoints غير موجودة** | 8 يستدعيها الموقع اليوم + 11 لميزات معطّلة | ❌ | — | انظر §5 تحت |

---

## 1. إعدادات التنبيهات (قراءة وحفظ)

**Endpoints** (مرجع: `tours-website-frontend.md` §3.3):

```
GET tours/my/notification-settings          🔒
PUT tours/my/notification-settings          🔒
    { "settings": [ { "key": "reminder", "enabled": true }, … ] }
```

`tours/my/notifications` نفس الشي (alias)، والواجهة تستخدم `notification-settings`.

**القواعد المتفق عليها:**
- صف `booking_payment` مقفول (`locked`)، والـ API يتجاهل أي تغيير عليه.
- المفاتيح غير المعروفة تُتجاهل.
- كل صف فيه `title` وهو نفس `label`.

**الواجهة:** `app/composables/useNotificationSettings.ts` ← `ProfileNotifications.vue` في `/profile`. إذا فشل `GET` ما نعرض مفاتيح وهمية، تظهر رسالة إن الإعدادات ما تحمّلت.

**المطلوب:** مثال رد حقيقي لـ `GET` (حساب زائر). الواجهة تقرأ الرد بحذر لأنه ما تجرّب على بيانات حقيقية: تقبل `data` كمصفوفة أو `{ settings: [...] }`، والحقول `key`، `label | title`، `enabled`، `locked`. أكّدوا:
1. شكل `data` بالضبط.
2. قائمة المفاتيح الحالية.
3. رد `PUT`: هل يرجّع الصفوف بعد التحديث؟

---

## 2. قائمة المدفوعات والفواتير

**Endpoints** (مرجع: `tours-website-frontend.md` §3.4):

```
GET tours/my/payments?per_page=50                     🔒  → صف لكل دفعة حجز
GET tours/my/payments/{booking_code}/invoice          🔒  → فاتورة PDF (Blob)
```

**الحقول الموثّقة لكل صف:** `id`، `booking_code`، `tour_title`، `status { value, label }`، `refund_amount`، `invoice_url`. القائمة فيها الحجوزات فقط؛ مشتريات أدلة المدن في `GET tours/my/guidebooks`.

**الواجهة:** `app/composables/useMyPayments.ts` ← `ProfilePayments.vue` في `/profile`. الفاتورة تنحمّل عبر `useApi()` (الـ proxy يضيف التوكن)، مو بفتح `invoice_url` مباشرة، لأن المتصفح ما يقدر يرسل الـ bearer.

**المطلوب:** مثال رد حقيقي. أسماء حقول **المبلغ** و**تاريخ الدفع** و**طريقة الدفع** غير موثّقة، والواجهة تخمّنها حالياً من الأسماء الشائعة. أكّدوا:
1. اسم حقل المبلغ والعملة (مثلاً `amount` / `currency`).
2. اسم حقل التاريخ وصيغته (`paid_at`؟ ISO 8601؟).
3. طريقة الدفع: نص أو `{ value, label }`؟
4. هل `per_page` مدعوم، وشكل الـ pagination (`meta` / `links`)؟

---

## 3. تسجيل الخروج وإلغاء التوكن

**Endpoint** (مرجع: `jawlat-backend-reply-2026-12-08.md` §1.2):

```
POST user/auth/logout          🔒
```

| الرد | المعنى |
|---|---|
| `200` | تم تسجيل الخروج: توكن هذا الجهاز ملغى، وتوكن الإشعارات (push) انمسح. الأجهزة الثانية تبقى مسجّلة. |
| `401` | التوكن أصلاً غير صالح، ونعتبره خروج. |

**الحالة:** منشور ويعمل (`401` بدون توكن؛ كان `404` قبل النشر).

**الواجهة:** `server/api/session.delete.ts` يستدعي `logout` بتوكن الجلسة أولاً، وبعدين يمسح كوكي `tour_auth_token` و`auth_session` في كل الأحوال. الطلب من الخادم (Nitro) لأن التوكن HttpOnly وما يوصله JavaScript الصفحة.

**المطلوب:** لا شيء. (اختياري: `POST user/auth/logout-all` لتسجيل الخروج من كل الأجهزة، إذا احتجناه لاحقاً.)

---

## 4. رمز الدخول بالبريد للحسابات المفعّلة

**الحل الحالي في الواجهة** (`requestLoginCode` في `app/composables/useAuthApi.ts`، صفحة `/login` ← «رمز تحقق على البريد الإلكتروني»):

```
POST user/auth/visitor/request-code   { "email": "...", "name": "زائر" }
     → 200 { "type": "verify_code", "expires_in": 900 }   (نفس الرد لأي بريد)
POST user/auth/verify-code            { "email": "...", "pin_code": "1234" }
     → التوكن
```

**ليش هذا الـ endpoint:** ما فيه endpoint مخصّص لرمز الدخول (`POST user/auth/login-code` يرجع `404`). و`user/auth/resend-code` ما يرسل شي لحساب مفعّل (يرجّع `success: false, type: account_already_verified`). `visitor/request-code` هو الوحيد اللي يرسل رمز لحساب مفعّل: يحفظ الاسم فقط إذا البريد جديد، وإذا البريد موجود يسجّل دخوله (`jawlat-backend-reply-2026-12-08.md` §1.1).

**المشكلة في هذا الحل:**
- يطلب `name` إجباري، فنرسل اسم مؤقت (`زائر`).
- **بريد غير مسجّل ينشئ حساب زائر جديد** بدل ما يقول «ما فيه حساب بهذا البريد». يعني نموذج تسجيل الدخول يسجّل حسابات بدون قصد.
- غير واضح إذا يشتغل لحسابات **المرشدين والشركات** (الاسم يقول visitor).

**المطلوب، واحد من اثنين:**

**أ) اعتماد `visitor/request-code` رسمياً لهذا الغرض.** أكّدوا كتابياً إنه:
1. يرسل رمز لأي حساب مفعّل: زائر، مرشد، شركة.
2. ما يغيّر الاسم ولا نوع الحساب لحساب موجود.
3. إنشاء حساب زائر لبريد جديد مقبول من نموذج تسجيل الدخول.

**ب) endpoint مخصّص (المفضّل):**

```
POST user/auth/login-code   { "email": "..." }
     → 200 { "type": "verify_code", "expires_in": 900 }
```

- يرسل رمز من 4 أرقام لأي حساب **مفعّل** (أي نوع).
- ما ينشئ حساب أبداً، وما يطلب `name`.
- نفس الرد `200` لكل بريد (موجود أو لا، مفعّل أو لا) عشان ما يكشف الحسابات المسجّلة.
- نفس حدود الطلبات المعمول فيها في `forget-password`: 3 في الدقيقة و10 في الساعة لكل بريد، و10 في الدقيقة لكل IP.
- التحقق عبر `verify-code { email, pin_code }` الحالي، ويرجّع التوكن.

إذا اعتمدتم (ب)، نبدّل `requestLoginCode` لـ `login-code` ونشيل الاسم المؤقت.

---

## 5. Endpoints غير موجودة

**طريقة الفحص (2026-12-09):** جرّبنا **135** endpoint على الـ API المباشر: كل ما يستدعيه الموقع (116)، وكل endpoint طلبناه سابقاً في `BACKEND_REQUESTS.md` (19).
- المسار المحمي يرجّع `401` قبل أي شي ثاني، فـ`404` على مسار محمي معناه إن المسار **غير موجود**.
- المسارات العامة جرّبناها بأرقام حقيقية من الـ API.
- طلبات `POST` انرسلت بجسم فاضي، فرجعت `401` أو `422` بدون ما تنشئ شي.

التفاصيل الكاملة (الحقول وشكل الرد) لكل بند مكتوبة في `BACKEND_REQUESTS.md` بالرقم المذكور.

### 5.1 الموقع يستدعيها اليوم وترجع خطأ — أولوية

الشاشات جاهزة ومربوطة. حالياً تعرض «غير متاح حالياً» أو «قريباً» بدل البيانات.

| Endpoint | النتيجة | الشاشة | التفاصيل |
|---|---|---|---|
| `POST tours/guide/account` 🔒 (multipart) | `405`: المسار يقبل `GET` فقط | `/guide/account`: حفظ ملف المرشد | #19 «Edit profile» |
| `GET tours/guide/tours` 🔒 | `404` | `/guide/tours`: جولاتي | #19 «My tours» |
| `GET tours/guide/earnings?from=&to=` 🔒 | `404` | `/guide/earnings`: الأرباح | #19 «Earnings history» |
| `GET tours/guide/payouts` · `POST tours/guide/payouts` 🔒 | `404` | `/guide/earnings`: طلب سحب | #19 «Payouts» |
| `GET tours/guide/settings` · `PUT tours/guide/settings` 🔒 | `404` | `/guide/settings`: الإعدادات | #19 «Settings» |
| `GET tours/guide/tickets` · `POST tours/guide/tickets` 🔒 | `404` | `/guide/help`: تذاكر الدعم (حالياً تنرسل عبر `POST contact`) | #19 «Help» |
| `POST company/reviews/{id}/reply` 🔒 | `404` | `/company/reviews`: الرد على تقييم | #24 |
| `GET company/tickets` · `POST company/tickets` 🔒 | `404` | `/company/help`: تذاكر الدعم (حالياً عبر `POST contact`) | #24 |

### 5.2 مطلوبة لميزات معطّلة في الموقع (الواجهة ما تستدعيها بعد)

| Endpoint | النتيجة | الميزة | التفاصيل |
|---|---|---|---|
| `POST user/auth/login-code` | `404` | رمز الدخول بالبريد للحسابات المفعّلة | §4 فوق، و#5b |
| تسجيل الدخول عبر نفاذ | لا يوجد endpoint | زر «نفاذ» في `/login` والتسجيل | اقترحوا الاسم والتدفق |
| `POST tours/guide/licence` 🔒 (multipart) | `404` | تجديد رخصة المرشد | #19 «Licence renewal» |
| `GET/PUT tours/guide/availability/weekly` 🔒 | `404` | ساعات العمل الأسبوعية في التقويم | #19 «Calendar: weekly hours» |
| `GET/PUT tours/guide/preferences` 🔒 | `404` | تفضيلات الحجز في التقويم | #19 «Calendar: booking preferences» |
| `POST tours/guide/calendar/google` 🔒 | `404` | مزامنة Google Calendar | #19 «Calendar: Google sync» |
| `POST company/bookings/{code}/cancel` 🔒 | `404` | إلغاء حجز من لوحة الشركة | #20 |
| `POST company/bookings/{code}/messages` 🔒 | `404` | مراسلة العميل أو تذكيره | #20 |
| `GET company/payouts` · `POST company/payouts` 🔒 | `404` | مستحقات الشركة وطلب السحب | #20 |
| `POST tours/experiences/{id}/bookings` 🔒 | `404` | حجز تجربة | #21 |
| `POST tours/guides/{id}/messages` 🔒 | `404` | مراسلة مرشد (الزر محذوف حالياً) | #23: إذا ما هو مخطط، بلّغونا نشيله من التصميم |

### 5.3 الـ endpoint موجود لكن المحتوى فاضي

| Endpoint | النتيجة | المطلوب |
|---|---|---|
| `GET faqs?type=guide` | `200` بـ 0 عنصر | إضافة أسئلة المرشدين من لوحة التحكم، ويفضّل مع `category` (`start`، `assignments`، `calendar`، `earnings`) — #19 |
| `GET faqs?type=company` | `200` بـ 0 عنصر | إضافة أسئلة الشركات، ويفضّل مع `category` (`start`، `requests`، `bookings`، `account`) — #24 |

### 5.4 صارت موجودة — تنشال من قائمة الطلبات

| Endpoint | النتيجة | ملاحظة |
|---|---|---|
| `POST partner-requests` | `422` بحقول `name`، `company_name`، `email`، `phone_code`، `phone`، `partner_type` | #1. ومعه `GET partner-requests/options` (`200`). |
| `POST company/experiences` 🔒 | `401` | #2. الواجهة لسه ما فعّلت النموذج، والشغل عندنا. |
| `GET tours/guide/requests/{id}` 🔒 | `401` | #9 |
| `POST user/auth/logout` 🔒 | `401` | #6a (§3 فوق) |

### 5.5 ما قدرنا نتأكد منها

- `GET tours/experiences/{id}` (تفاصيل تجربة شركة): ما فيه ولا تجربة شركة في البيانات. كل التجارب في المناطق الثلاث (21 عنصر) نوعها `exhibition`، فرد `404` ممكن يكون لأن السجل غير موجود. نحتاج رقم تجربة شركة للتجربة، أو تأكيد إن المسار موجود.
