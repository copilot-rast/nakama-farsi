package dayclock

import (
	"testing"
	"time"
)

func day(s string) time.Time {
	t, _ := time.Parse("2006-01-02", s)
	return t
}

func TestGregorianMonth(t *testing.T) {
	for _, tc := range []struct{ at, start, next string }{
		{"2026-12-02", "2026-12-01", "2027-01-01"},
		{"2026-12-31", "2026-12-01", "2027-01-01"},
		{"2028-02-29", "2028-02-01", "2028-03-01"},
	} {
		if got := MonthStart(day(tc.at), Gregorian).Format("2006-01-02"); got != tc.start {
			t.Fatalf("%s start %s, want %s", tc.at, got, tc.start)
		}
		if got := NextMonthStart(day(tc.at), Gregorian).Format("2006-01-02"); got != tc.next {
			t.Fatalf("%s next %s, want %s", tc.at, got, tc.next)
		}
	}
}

func TestJalaliMonth(t *testing.T) {
	for _, tc := range []struct{ at, start, next string }{
		{"2026-12-02", "2026-11-22", "2026-12-22"},
		{"2026-11-22", "2026-11-22", "2026-12-22"},
		{"2026-11-21", "2026-10-23", "2026-11-22"},
		{"2026-03-20", "2026-02-20", "2026-03-21"},
		{"2026-03-21", "2026-03-21", "2026-04-21"},
		{"2026-09-22", "2026-08-23", "2026-09-23"},
		{"2026-09-23", "2026-09-23", "2026-10-23"},
	} {
		if got := MonthStart(day(tc.at), Jalali).Format("2006-01-02"); got != tc.start {
			t.Fatalf("%s start %s, want %s", tc.at, got, tc.start)
		}
		if got := NextMonthStart(day(tc.at), Jalali).Format("2006-01-02"); got != tc.next {
			t.Fatalf("%s next %s, want %s", tc.at, got, tc.next)
		}
	}
	if y, m, d := ToJalali(2026, 3, 21); y != 1405 || m != 1 || d != 1 {
		t.Fatalf("nowruz 1405 = %d/%d/%d", y, m, d)
	}
	if !ValidCalendar("jalali") || ValidCalendar("hijri") {
		t.Fatal("calendar check")
	}
}
