# جولات — رد الباك إند على «Missing Backend Endpoints & Backend Issues» (2026-12-09)

**Base:** `https://api.riadiat.sa/api/v1` · **Postman:** `11 · Tours` ← `لوحة المرشد (الموقع)`

> ⚠️ **الحالة:** التعديلات المعلَّمة 🆕 جاهزة ومختبرة، لكنها **لم تُرفع على السيرفر بعد**، وبترجع `404` لين نرفعها. باقي البنود موجودة اليوم.

**قاعدة عامة:** كل مسارات المرشد تحت `tours/guide/*` للموقع، وفيه نسخة لكل مسار تحت `tours-app/guide/*` للتطبيق، بنفس الرد.

---

## 1. الناقص المؤكد

### 🆕 `GET tours/guide/payouts`

كان يرجع `404`. الحين يرجع الحالة الحقيقية:

```json
{ "can_request": false,
  "message": "طلبات السحب غير متاحة حاليًا، وسيتواصل معك فريق جولات بخصوص مستحقاتك.",
  "currency": "SAR",
  "totals": { "earned": 1400, "paid": 0 },
  "has_bank_account": true,
  "items": [] }
```

- **السحب لسه ما انفتح.** حصة المنصة وقواعد السحب ما اعتُمدت، فما فيه `POST`.
- `earned` المبلغ الإجمالي قبل حصة المنصة، بنفس حساب `earnings`.
- اعرضوا `message`، وخلّوا زر السحب معطّل طول ما `can_request = false`.

---

## 2. الناقص المحتمل

| # | البند | الحالة |
|---|---|---|
| 1 | تقييمات المرشد | 🆕 `GET tours/guide/reviews` |
| 2 | الحساب البنكي | 🆕 `GET` و`PUT tours/guide/bank-account` |
| 3 | مدفوعات وفواتير الزائر | ✅ **موجود من قبل** |
| 4 | تنبيهات الزائر | ✅ **موجود من قبل** |
| 5 | حفظ الخطوة 3 كمسودة | ✅ **موجود من قبل** |
| 6 | إلغاء التوكن عند الخروج | ✅ **موجود من قبل** |

### 2.1 🆕 `GET tours/guide/reviews`

- بنفس شكل `GET tours/guides/{id}/reviews` العام: `data[] { id, rating, comment, created_at, user { name, image } }` و`meta` و`summary { average, count }`.
- `?per_page=` من 1 إلى 50، والافتراضي 15.
- التقييمات اللي أخفاها الأدمن ما تظهر.

### 2.2 🆕 `GET` و`PUT tours/guide/bank-account`

```json
PUT  { "bank_id": 1, "iban": "SA03 8000 0000 6080 1016 7519", "holder_name": "رهف المحمد" }
GET → { "data": { "bank": { "id": 1, "name": "…" }, "iban": "SA0380000000608010167519", "holder_name": "رهف المحمد" } }
```

- `GET` يرجع `data: null` إذا المرشد ما أضاف حساب.
- قائمة البنوك من `GET user/banks`.
- **الآيبان:** سعودي، `SA` وبعدها 22 رقم. نقبل المسافات والأحرف الصغيرة ونوحّدها.
- `422` إذا البنك غير موجود، أو الآيبان غير صحيح، أو الآيبان مسجّل لحساب ثاني.
- حساب واحد لكل مرشد، والإرسال مرة ثانية يحدّثه.

### 2.3 المدفوعات والفواتير

موجودة من قبل:
- `GET tours/my/payments?per_page=50`: فيه `amount` و`currency` و`paid_at` و`method {value, label}`، والـ pagination في `meta`.
- `GET tours/my/payments/{booking_code}/invoice` ترجع PDF.

### 2.4 تنبيهات الزائر

استخدموا `GET` و`PUT tours/my/notification-settings`، و`data` مصفوفة صفوف:

`[{ key, label, title, channels, enabled, locked }]`

- **لا تستخدموا `user/notification-settings`**، لأنها تنبيهات منصة رياديات، مو جولات.
- رد `PUT` يرجّع الصفوف بعد الحفظ.

### 2.5 حفظ الخطوة 3 كمسودة

نفس الطلب `POST guide-registration/verification` مع `save_draft=1`:
- كل الحقول والملفات تصير اختيارية، والموافقات بعد.
- يحفظ اللي انرسل، ولا يرسل الطلب للمراجعة.
- الملف اللي انرفع مرة ما يحتاج يترسل مرة ثانية عند الإرسال النهائي.

### 2.6 تسجيل الخروج

`POST user/auth/logout` موجود ومنشور:
- `200`: ألغى توكن الجهاز الحالي على السيرفر.
- `401`: التوكن أصلًا ملغى.

اطلبوه قبل ما تمسحون الجلسة.

---

## 3. مشاكل في endpoints موجودة

| البند | الرد |
|---|---|
| `resend-code` يرجع 200 مع `success:false` | **ما غيّرناه، وعن قصد.** موقع رياديات الرئيسي يعتمد على هذا السلوك، وتحويله لـ 4xx يكسره. افحصوا `success` و`data.type` (`account_already_verified`). ولرمز دخول لحساب مفعّل استخدموا `POST user/auth/login-code`. |
| بطء `guide-registration/verification` (~13.6 ث) | راجعنا الكود: ما فيه إيميل، ولا معالجة صور، ولا تخزين خارجي. يتحقق من الحقول، ويحفظ ملفين (حتى 5MB لكل ملف) على قرص السيرفر، ويحدّث صف واحد. فالـ Queue ما راح يفرق. الوقت غالبًا وقت **رفع الملفات** عبر Nuxt proxy. جرّبوا نفس الطلب بـ `save_draft=1` **بدون ملفات** وقارنوا الوقت، وصغّروا الصورة قبل الرفع. لو الطلب بدون ملفات بطيء، أرسلوا لنا الوقت ونفحصه على السيرفر. |
| طلبات العملاء: المدينة «—» والعدد والتاريخ | 🆕 أضفنا لكل طلب في `tours/guide/requests` و`requests/{id}`: `city {id, name}`، `adults`، `children`، `type {value, label}`، `date_mode` (`flexible` أو `exact`)، `month` (`YYYY-MM` للطلب المرن، وإلا `null`)، `duration_days`. **الطلب المرن يحفظ أول يوم في الشهر في `start`**، فاعرضوا `month` بدل اليوم لما `date_mode = flexible`. المفاتيح القديمة (`group`، `people`، `destination`، `start`، `end`) ما تغيّرت. |
| بطء `offer-terms` و`PUT availability` | الاستعلامين خفاف في الكود: جولات المرشد المنشورة، وحفظ يوم واحد. ما قدرنا نعيد البطء من هنا. أرسلوا لنا الوقت مع ساعة الطلب، ونقيسه على السيرفر بعد الرفع. |
| `availability` بدون `month` ترجع 422 قبل 403 | 🆕 صار فحص الصلاحية أول، فغير المرشد ياخذ `403` مع `data.reason`، وبعدها يجي `422`. نفس الشي في `PUT availability`. |
| تصنيفات تذاكر المرشد | 🆕 قسم دعم خاص بجولات، وأنواع مشاكله: المهام والتكليفات، العروض على طلبات العملاء، الحجوزات والمسافرون، الأرباح والمستحقات، الحساب والرخصة، مشكلة تقنية، أخرى. **المسارات:** `GET tours/guide/tickets/departments` و`GET tours/guide/tickets/issue-types`، وبنفس الشكل تحت `company/tickets/*` و`tours-app/guide/tickets/*`. استخدموها بدل `user/support/*`، اللي ما تغيّرت وتعرض تصنيفات المنصة. |
| رسائل التحقق بالإنجليزي | الباك إند يرد بالعربي افتراضيًا. السبب إن طلبكم يوصل بـ `Accept-Language: en-US` من المتصفح عبر الـ proxy. **أرسلوا الهيدر `lang: ar`** (أو `x-localization: ar`) مع كل طلب، وله الأولوية على `Accept-Language`. 🆕 وفي تغيير كلمة المرور صارت أسماء الحقول عربية في الرسائل («كلمة المرور الحالية مطلوب»). |

---

## 4. البيانات

1. **قائمة المرشدين:** ✅ **اتصلحت على السيرفر اليوم.**
   - شيلنا الشركة المكررة والحسابات اللي مو مرشدين من القائمة، ونقلناها لمراجعة الأدمن بدون ما نحذف شي.
   - صلحنا أحرف الاسم المشوّهة.
   - السبب كان مسار تسجيل قديم يعتمد المرشد تلقائيًا، وصار الحين يرسله للمراجعة.
   - القائمة ترجع المرشدين المعتمدين فقط.
2. **تكرار الدول والمدن:** ⏸️ **ما اتصلح بعد.** الصفوف المكررة مربوطة بحسابات وجولات وطلبات حالية، فحذفها يكسر الروابط. لازم ندمجها بخطة: نحدد الصف الصحيح، وننقل الروابط له، وبعدين نخفي المكرر. هذا شغل بيانات على السيرفر نسويه في خطوة منفصلة. لين ذاك، اعرضوا الاسم وخزنوا `id`.
3. **الشروط وسياسة الخصوصية:** المحتوى ما انضاف بعد. فريق المحتوى يضيفه من لوحة التحكم، وما يحتاج تعديل في الكود.

---

## 5. أسماء الحقول

### `POST partner-requests`

| الواجهة ترسل | الصحيح | ملاحظة |
|---|---|---|
| `manager` | `name` | |
| `company` | `company_name` | |
| `type` | `partner_type` | من `GET partner-requests/options` (§ ملف الشراكات) |
| `city` | `city_id` | رقم المدينة من `user/cities` |
| `commercial_register` | `commercial_registration` | 🆕 |
| `website` | `website` | رابط كامل `https://` |
| `about` | `message` | |
| `phone` | `phone_code` + `phone` | |
| — | `logo` | 🆕 اختياري |

**جواب سؤالكم:** نعم، كلها تنحفظ.
- `city_id` و`website` و`message` كانت مدعومة من قبل.
- `commercial_registration` و`logo` 🆕 (لم تُرفع بعد).
- التفاصيل الكاملة في `docs/jawlat-partners-frontend-2026-12-09.md`.

### `POST user/auth/change-password`

🆕 صار يقبل أسماءكم كما هي:
- `current_password` بدل `old_password`.
- `new_password_confirmation`، ويتحقق من التطابق إذا انرسل.

القديم يبقى شغال، فما تحتاجون تغيّرون شي بعد الرفع.

---

## 6. ملخص الجديد (بعد الرفع)

| Endpoint | النوع |
|---|---|
| `GET tours/guide/reviews` | جديد |
| `GET tours/guide/payouts` | جديد (كان 404) |
| `GET` / `PUT tours/guide/bank-account` | جديد |
| `GET tours/guide/tickets/departments` و`/issue-types` (+ `company/…` و`tours-app/guide/…`) | جديد |
| `tours/guide/requests` و`requests/{id}` | مفاتيح مضافة: `city`، `adults`، `children`، `type`، `date_mode`، `month`، `duration_days` |
| `GET` / `PUT tours/guide/availability` | 403 قبل 422 |
| `POST user/auth/change-password` | يقبل `current_password` و`new_password_confirmation` |
