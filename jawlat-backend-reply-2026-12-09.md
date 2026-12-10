# جولات — رد الباك إند على «Backend endpoints — حالة الربط» (2026-12-09)

**Base:** `https://api.riadiat.sa/api/v1` · **Postman:** `docs/postman/Riadiat_API_organized.postman_collection.json`
(كل endpoint جديد عليه شرح كامل بالعربي: الحقول، الأكواد، والمطلوب منكم).

كل التغييرات **إضافية**: ما انحذف ولا تغيّر اسم أي مفتاح. أرسلوا `Accept: application/json` و`lang: ar` مع كل طلب.

| # | البند | الحالة |
|---|---|---|
| 1 | إعدادات التنبيهات | ✅ الشكل مؤكَّد تحت |
| 2 | المدفوعات والفواتير | ✅ الحقول مؤكَّدة، و`per_page` صار مدعومًا |
| 3 | تسجيل الخروج | ✅ لا شيء |
| 4 | رمز الدخول بالبريد | ✅ **(ب) نُفّذ:** `POST user/auth/login-code` |
| 5.1 | الشاشات اللي ترجع خطأ اليوم | ✅ كلها جاهزة ما عدا **سحب الأرباح** |
| 5.2 | الميزات المعطّلة | ✅ مراسلة العميل · نفاذ موجود أصلًا · ⏸️ الباقي يحتاج قرار (تحت) |
| 5.3 | الأسئلة الشائعة | ✅ صار الأدمن يقدر يضيفها |
| 5.5 | تفاصيل تجربة شركة | ✅ المسار موجود |

---

## 1. إعدادات التنبيهات — الشكل الحقيقي

`GET tours/my/notification-settings` 🔒 → `data` **مصفوفة** (مو `{ settings }`):

```json
[
  { "key": "booking_payment", "label": "رسائل الحجز والدفع", "title": "رسائل الحجز والدفع",
    "channels": "لا يمكن إيقافها لأنها تخص حجزك", "enabled": true, "locked": true },
  { "key": "trip_reminder", "label": "تذكير قبل الرحلة", "title": "تذكير قبل الرحلة",
    "channels": "إشعار", "enabled": true, "locked": false },
  { "key": "custom_offers", "label": "عروض الطلبات المخصصة", "title": "...", "channels": "إشعار + إيميل", "enabled": true, "locked": false },
  { "key": "new_tours", "label": "جولات جديدة في مدنك المفضلة", "title": "...", "channels": "إيميل أسبوعي", "enabled": false, "locked": false }
]
```

1. **شكل `data`:** مصفوفة صفوف كما فوق.
2. **المفاتيح الحالية:** `booking_payment` (مقفول)، `trip_reminder`، `custom_offers`، `new_tours`.
3. **رد `PUT`:** نعم، يرجّع **نفس المصفوفة بعد الحفظ**، فما تحتاجون `GET` ثاني.

## 2. المدفوعات — أسماء الحقول المؤكدة

`GET tours/my/payments?per_page=50` 🔒، وكل صف فيه:

| المطلوب | الحقل | الشكل |
|---|---|---|
| المبلغ | `amount` | رقم (`800.0`)، شامل الضريبة؛ الضريبة في `tax_included` |
| العملة | `currency` | دائمًا `"SAR"` |
| تاريخ الدفع | `paid_at` | ISO 8601 (`2026-12-09T14:03:00+03:00`) |
| طريقة الدفع | `method` | `{ value, label }` أو `null` |

4. **`per_page`:** صار مدعومًا اليوم (1–50، الافتراضي 12). الـ pagination في `meta`:
   `{ current_page, from, last_page, path, per_page, to, total }`. ما فيه `links`.

باقي الحقول كما هي: `id`، `booking_code`، `tour_title`، `status { value, label }`، `refund_amount`، `invoice_url`، `reference`، و`refund { amount, refunded_at }` أو `null`.

## 3. تسجيل الخروج

لا شيء.

## 4. رمز الدخول — اعتمدنا (ب)

```
POST user/auth/login-code   { "email": "..." }
     → 200 { data: { type: "verify_code", verification_required: true, verification_channel: "email", email, expires_in: 900 } }
```

- يرسل رمز 4 أرقام لأي حساب **موجود ومفعّل**: زائر، مرشد، شركة.
- **ما ينشئ حساب أبدًا**، وما يطلب `name`، وما يغيّر اسم الحساب ولا نوعه.
- **نفس الرد `200` لكل بريد** (غير مسجّل، معطّل، مسجّل).
- حدود الطلبات: 3 في الدقيقة و10 في الساعة لكل بريد، و10 في الدقيقة لكل IP (`429` بعدها).
- التحقق: `POST user/auth/verify-code { email, pin_code }` كما هو، ويرجّع التوكن.

**المطلوب منكم:** بدّلوا `requestLoginCode` إلى `login-code` وشيلوا الاسم المؤقت `زائر`. `visitor/request-code` يبقى لنموذج **التسجيل** فقط.

---

## 5.1 الشاشات اللي ترجع خطأ اليوم

كل مسارات المرشد تحت `tours/guide/*` ترجع نفس `403` بـ `data.reason` (`not_guide` / `pending_approval`) كباقي شاشات المرشد.

| Endpoint | الحالة | ملاحظة |
|---|---|---|
| `POST tours/guide/account` 🔒 multipart | ✅ كان `405` | يعدّل الحقول المرسلة فقط ويرجّع نفس شكل `GET`. الحقول: `job_title`، `bio`، `city_id`، `languages[]`، `specialties[]`، `coverage_city_ids[]`، `photo`. **رقم الرخصة والهوية ما تتعدّل من هنا** (يراجعها الأدمن)، وإرسالها يتجاهل. |
| `GET tours/guide/tours` 🔒 | ✅ | `[{ id, title, image, is_published, date, price, currency, bookings }]`، **ومعها غير المنشورة**. |
| `GET tours/guide/earnings?from=&to=` 🔒 | ✅ | `{ from, to, currency, totals { own, assignments, private, total }, items[] { type, reference, title, date, amount } }`. الافتراضي الشهر الحالي، والحد الأقصى سنة (`422 reason=range_too_long`). المبالغ **إجمالية قبل حصة المنصة** (نفس `month_earnings`). |
| `GET/POST tours/guide/payouts` 🔒 | ⏸️ **غير متاح** | انظر «يحتاج قرار» تحت. أبقوا زر السحب معطّلًا. |
| `GET/PUT tours/guide/settings` 🔒 | ✅ | `{ is_available, locale, notifications[] }`. `notifications` بنفس صفوف §1، و`PUT` يقبل أي جزء منها ويرجّع الإعدادات بعد الحفظ. |
| `GET/POST tours/guide/tickets` 🔒 | ✅ | انظر «تذاكر الدعم» تحت. |
| `POST company/reviews/{id}/reply` 🔒 | ✅ | `{ text }` (2–1000). رد واحد لكل تقييم، والإرسال الثاني **يستبدله**. يظهر في `GET company/reviews` كـ `reply { text, replied_at }`، وللعامة في تقييمات الجولة كـ `company_reply`. تقييم ليس على جولة للشركة = `404`. |
| `GET/POST company/tickets` 🔒 | ✅ | انظر «تذاكر الدعم» تحت. |

### تذاكر الدعم (المرشد والشركة)

هي نفس مكتب الدعم المشترك `user/support/tickets`، تحت مسار كل لوحة:

```
GET  tours/guide/tickets            · GET  company/tickets              ?status=
POST tours/guide/tickets            · POST company/tickets
GET  tours/guide/tickets/{id}       · GET  company/tickets/{id}
POST tours/guide/tickets/{id}/reply · POST company/tickets/{id}/reply
```

`POST` يحتاج:
- `support_department_id` من `GET user/support/departments`.
- `support_issue_type_id` من `GET user/support/issue-types`.
- `body` (3–5000).
- `attachments[]` اختياري (حتى 5 ملفات).

الرد `201` بالتذكرة وأول رسالة. التذكرة تخص صاحب التوكن فقط، وأي رقم ثاني = `404`.

**المطلوب منكم:** شيلوا `POST contact` من `/guide/help` و`/company/help` واستخدموا هذا.

## 5.2 الميزات المعطّلة

### ✅ جاهز

| Endpoint | ملاحظة |
|---|---|
| `POST company/bookings/{code}/messages` 🔒 | `{ text }` (2–500). يرسل **إشعار + إيميل** لصاحب الحجز إذا عنده حساب، و**إيميل** فقط لحجز الضيف. `201 { code, sent: true }`. حجز بلا حساب ولا بريد = `422 reason=no_contact`. فشل الإرسال = `503 reason=send_failed` (الرسالة **ما** وصلت، اعرضوا خطأ). حد 10 في الدقيقة. |
| `POST user/auth/login-code` | §4 فوق. |
| **تسجيل الدخول عبر نفاذ** | **موجود أصلًا** (OIDC): `POST user/auth/nafath/web/session` → `{ url, session_id, expires_in }`، افتحوا `url`. نفاذ يرجّع المستخدم على صفحة الموقع بـ `?code=` (أو `?error=nafath_failed`)، وبعدها `POST user/auth/nafath/web/complete { session_id, code }` → `{ is_new, user { id, name, email, phone, national_id_number, token } }`. ⚠️ صفحة الرجوع اليوم هي `https://riadiat.sa/auth/nafath/callback`. **أرسلوا لنا رابط صفحة الرجوع في جولات** ونضيفه. |

### ⏸️ يحتاج قرار قبل البرمجة

هذي كلها فيها فلوس أو قواعد حجز. برمجتها بتخمين ممكن تدفع لأحد مبلغ غلط أو تحجز موعد ما يصير. نحتاج جواب على الأسئلة، والتنفيذ بعدها سريع.

| Endpoint | السؤال |
|---|---|
| `tours/guide/payouts` و`company/payouts` | كم **حصة المنصة** من كل حجز؟ هل الرصيد يُحسب عند الدفع أو بعد انتهاء الرحلة؟ وكم الحد الأدنى للسحب؟ الحساب البنكي من بيانات التسجيل أو يُدخل عند الطلب؟ ومن يعتمد الطلب؟ |
| `POST company/bookings/{code}/cancel` | إذا الشركة ألغت: هل يسترجع العميل **المبلغ كامل** دائمًا، بغض النظر عن سياسة الإلغاء؟ وهل فيه غرامة على الشركة؟ |
| `POST tours/experiences/{id}/bookings` | التجربة لها سعر للفرد ولا للمجموعة؟ سعة لكل موعد؟ والدفع بنفس بوابة الجولات؟ |
| `POST tours/guide/licence` | الرخصة الجديدة تروح **لمراجعة الأدمن** قبل ما تتغيّر صلاحيتها (نقترح هذا)، ولا تتحدّث مباشرة؟ |
| `GET/PUT tours/guide/availability/weekly` | يوم الإجازة الأسبوعي يمنع **الحجز الخاص** فقط، ولا يخفي المرشد من المهام كمان؟ (اليوم الإيقاف بالتاريخ موجود: `PUT tours/guide/availability { date, is_available }`.) |
| `GET/PUT tours/guide/preferences` | أرسلوا قائمة الحقول المقصودة (أقل مدة قبل الحجز؟ أقصى عدد مسافرين؟). |
| `POST tours/guide/calendar/google` | يحتاج تطبيق Google OAuth وموافقة Google. هل هو مطلوب للإطلاق؟ |
| `POST tours/guides/{id}/messages` | **غير مخطط له.** شيلوه من التصميم (#23). |

## 5.3 الأسئلة الشائعة

السبب إن لوحة التحكم **ما كان فيها خيار** «مرشدين» أو «شركات» لقسم الأسئلة. أضفناه اليوم: «المرشدون السياحيون» (`guide`) و«الشركات السياحية» (`company`).

- كل **مجموعة** أسئلة في اللوحة لها عنوان، وهذا العنوان هو الـ `category` (مثلًا «البداية»، «المهام»، «التقويم»، «الأرباح»).
- `GET faqs?type=guide` و`GET faqs?type=company` يرجّعون المجموعات بأسئلتها بنفس شكل باقي الأقسام.
- المحتوى نفسه يضيفه فريق المحتوى من اللوحة. لين يضيفونه، القائمة فاضية.

## 5.5 تفاصيل تجربة شركة

`GET tours/experiences/{id}` **موجود**. `404` اللي شفتوه لأن ما فيه تجربة شركة منشورة في البيانات. للتجربة:
1. أنشئوا تجربة من حساب شركة معتمدة: `POST company/experiences`.
2. يعتمدها الأدمن.
3. افتحوا `GET tours/experiences/{id}` برقمها.

المسودة وغير المعتمدة ترجّع `404` عمدًا.
