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

func TestJalaliEveryDay(t *testing.T) {
	for _, tc := range []struct {
		g       string
		y, m, d int
	}{
		{"2020-03-01", 1398, 12, 11},
		{"2020-03-20", 1399, 1, 1},
		{"2024-03-20", 1403, 1, 1},
		{"2025-03-21", 1404, 1, 1},
		{"2028-02-29", 1406, 12, 10},
		{"2026-12-21", 1405, 9, 30},
	} {
		g := day(tc.g)
		if y, m, d := ToJalali(g.Year(), int(g.Month()), g.Day()); y != tc.y || m != tc.m || d != tc.d {
			t.Fatalf("%s = %d/%d/%d, want %d/%d/%d", tc.g, y, m, d, tc.y, tc.m, tc.d)
		}
	}
	at := day("1990-01-01")
	py, pm, pd := ToJalali(at.Year(), int(at.Month()), at.Day())
	for at.Year() < 2100 {
		at = at.AddDate(0, 0, 1)
		y, m, d := ToJalali(at.Year(), int(at.Month()), at.Day())
		switch {
		case y == py && m == pm && d == pd+1:
		case y == py && m == pm+1 && d == 1 && (pm <= 6 && pd == 31 || pm > 6 && pm < 12 && pd == 30):
		case y == py+1 && m == 1 && d == 1 && pm == 12 && (pd == 29 || pd == 30):
		default:
			t.Fatalf("%s: %d/%d/%d after %d/%d/%d", at.Format("2006-01-02"), y, m, d, py, pm, pd)
		}
		py, pm, pd = y, m, d
	}
}
