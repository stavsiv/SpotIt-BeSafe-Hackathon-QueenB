# Auth API (למסכי הפרונט)

כל הבקשות שמשנות נתונים (POST/PATCH) חייבות `Content-Type: application/json`, גם בלי גוף (שולחים `{}`).
ההתחברות נשמרת בעוגיית `spotit_session` (httpOnly), כך שהפרונט לא שומר טוקן בעצמו.
ב-fetch צריך `credentials: 'include'` אם הפרונט רץ בכתובת אחרת, או proxy של Vite לאותה כתובת (מומלץ).

| שיטה | נתיב | גוף | תשובה |
|---|---|---|---|
| POST | /api/auth/register | email, password, firstName, lastName, nickname, birthYear (מספר), consent (true) | 201 `{user}` + עוגייה |
| POST | /api/auth/login | email, password | 200 `{user}` + עוגייה |
| POST | /api/auth/logout | `{}` | 204, העוגייה נמחקת |
| GET | /api/auth/me | - | 200 `{user}` או 401 |
| PATCH | /api/auth/me/nickname | nickname | 200 `{user}` |
| PATCH | /api/auth/me/avatar | avatar (מפתח מהרשימה, או null) | 200 `{user}` |
| GET | /api/operator/progress | - | למפעיל בלבד: 200 `{users:[...]}` לפי publicRef |

`user` = `{ publicRef, nickname, role: 'student'|'operator', ageBand: '12-13'|'14+', consentStatus, avatar }`.

מפתחות avatar: דמויות `hoodie cap curls bun beanie longhair spacebuns buzz bucket sidetail`, תחומי עניין `headphones gaming skate camera brush music basketball planet`. `null` = האות הראשונה של הכינוי.
אחרי login, `role` קובע לאן לנתב: תלמידה לחדרים, מפעיל לדשבורד.

## שגיאות (`{ error }`)
| קוד | error | מתי |
|---|---|---|
| 400 | invalid_email / invalid_password / invalid_firstName / invalid_lastName / invalid_nickname / invalid_birthYear | קלט לא תקין |
| 400 | too_young | מתחת לגיל 12 |
| 400 | consent_required | תיבת ההסכמה לא סומנה |
| 401 | invalid_credentials | אימייל או סיסמה שגויים (הודעה אחת לשני המקרים) |
| 401 | unauthorized | לא מחוברת / העוגייה פגה |
| 403 | forbidden | תלמידה שניסתה להיכנס לנתיב מפעיל |
| 400 | invalid_avatar | מפתח שלא ברשימה |
| 409 | email_taken / nickname_taken | כבר תפוס |
| 415 | json_required | בקשה בלי Content-Type: application/json |
| 429 | too_many_attempts | יותר מ-10 ניסיונות הרשמה/התחברות ב-15 דקות |

כללי שדות: סיסמה 8+ תווים. כינוי 2-30 תווים (אותיות, ספרות, רווח, _ . -), בלי @ ובלי רצף של 5 ספרות.

תיבת ההסכמה בהרשמה (נוסח מוצע): "קיבלתי אישור מהורה או מורה להשתתף בפעילות".
זו הסכמה מקוצרת לצורך ההאקתון. לפני שימוש אמיתי עם קטינות נדרשים אימות אימייל והסכמת הורים מלאה.

## יצירת מפעיל
```
npm run create-operator -- operator@example.com
```
הסיסמה נשאלת בטרמינל.
