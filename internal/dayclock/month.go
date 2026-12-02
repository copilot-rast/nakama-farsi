package dayclock

import "time"

const (
	Gregorian = "gregorian"
	Jalali    = "jalali"
)

func ValidCalendar(calendar string) bool {
	return calendar == Gregorian || calendar == Jalali
}

func ToJalali(gy, gm, gd int) (int, int, int) {
	gdm := []int{0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334}
	gy2 := gy
	if gm <= 2 {
		gy2 = gy - 1
	}
	days := 355666 + 365*gy + (gy2+3)/4 - (gy2+99)/100 + (gy2+399)/400 + gd + gdm[gm-1]
	jy := -1595 + 33*(days/12053)
	days %= 12053
	jy += 4 * (days / 1461)
	days %= 1461
	if days > 365 {
		jy += (days - 1) / 365
		days = (days - 1) % 365
	}
	var jm, jd int
	if days < 186 {
		jm = 1 + days/31
		jd = 1 + days%31
	} else {
		jm = 7 + (days-186)/30
		jd = 1 + (days-186)%30
	}
	return jy, jm, jd
}

func MonthDay(civil time.Time, calendar string) int {
	if calendar == Jalali {
		_, _, d := ToJalali(civil.Year(), int(civil.Month()), civil.Day())
		return d
	}
	return civil.Day()
}

func MonthStart(civil time.Time, calendar string) time.Time {
	y, m, d := civil.Date()
	day := time.Date(y, m, d, 0, 0, 0, 0, time.UTC)
	return day.AddDate(0, 0, 1-MonthDay(day, calendar))
}

func NextMonthStart(civil time.Time, calendar string) time.Time {
	return MonthStart(MonthStart(civil, calendar).AddDate(0, 0, 32), calendar)
}
