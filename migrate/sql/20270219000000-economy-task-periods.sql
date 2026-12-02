-- +migrate Up notransaction
ALTER TABLE economy_event_settings ADD COLUMN IF NOT EXISTS month_calendar TEXT NOT NULL DEFAULT 'gregorian' CHECK (month_calendar IN ('gregorian','jalali'));

ALTER TABLE economy_task DROP CONSTRAINT IF EXISTS economy_task_repeat_check;
ALTER TABLE economy_task ADD CONSTRAINT economy_task_repeat_check CHECK (repeat IN ('once','daily','weekly','monthly','interval'));

ALTER TABLE economy_task_group DROP CONSTRAINT IF EXISTS economy_task_group_handout_check;
ALTER TABLE economy_task_group ADD CONSTRAINT economy_task_group_handout_check CHECK (handout IN ('auto','request','timer','period'));
ALTER TABLE economy_task_group ADD COLUMN IF NOT EXISTS handout_period TEXT NOT NULL DEFAULT 'day' CHECK (handout_period IN ('day','week','month'));
ALTER TABLE economy_task_group ADD COLUMN IF NOT EXISTS period_unclaimed TEXT NOT NULL DEFAULT 'keep' CHECK (period_unclaimed IN ('keep','drop'));

ALTER TABLE economy_user_task_group ADD COLUMN IF NOT EXISTS period_key TEXT NOT NULL DEFAULT '';

ALTER TABLE economy_streak ADD COLUMN IF NOT EXISTS emit_event BOOLEAN NOT NULL DEFAULT true;

INSERT INTO economy_event_type (id, key, name, description, client_allowed, value_min, rate_limit, is_system, sort) VALUES
(gen_random_uuid(), 'streak_day', '{"fa":"روز پیاپی","en":"Streak day","ar":"يوم متتالٍ"}', '{"fa":"هر بار که یک استریک بازیکن یک روز جلو می‌رود، سرور این رویداد را ثبت می‌کند. مقدار آن طول تازهٔ استریک است و کلید استریک در metadata.streak می‌آید.","en":"Recorded by the server each time one of the player''s streaks moves forward a day. Its value is the new streak length; the streak key is in metadata.streak.","ar":"يسجّله الخادم كلما تقدّمت سلسلة اللاعب يوماً. قيمته طول السلسلة الجديد، ومفتاح السلسلة في metadata.streak."}', false, 0, 30, true, 6)
ON CONFLICT (key) DO NOTHING;

-- +migrate Down
UPDATE economy_task SET repeat = 'weekly' WHERE repeat = 'monthly';
UPDATE economy_task_group SET handout = 'auto' WHERE handout = 'period';
ALTER TABLE economy_streak DROP COLUMN IF EXISTS emit_event;
ALTER TABLE economy_user_task_group DROP COLUMN IF EXISTS period_key;
ALTER TABLE economy_task_group DROP COLUMN IF EXISTS period_unclaimed, DROP COLUMN IF EXISTS handout_period;
ALTER TABLE economy_task_group DROP CONSTRAINT IF EXISTS economy_task_group_handout_check;
ALTER TABLE economy_task_group ADD CONSTRAINT economy_task_group_handout_check CHECK (handout IN ('auto','request','timer'));
ALTER TABLE economy_task DROP CONSTRAINT IF EXISTS economy_task_repeat_check;
ALTER TABLE economy_task ADD CONSTRAINT economy_task_repeat_check CHECK (repeat IN ('once','daily','weekly','interval'));
ALTER TABLE economy_event_settings DROP COLUMN IF EXISTS month_calendar;
