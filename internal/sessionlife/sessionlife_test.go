package sessionlife

import "testing"

func TestValidateBounds(t *testing.T) {
	SetConfig(60, 31536000)
	defer Apply(Values{})
	cases := []struct {
		in   Values
		code string
	}{
		{Values{}, ""},
		{Values{AccessSec: 60}, ""},
		{Values{AccessSec: AccessMax}, ""},
		{Values{AccessSec: 59}, "ACCESS_OUT_OF_RANGE"},
		{Values{AccessSec: AccessMax + 1}, "ACCESS_OUT_OF_RANGE"},
		{Values{AccessSec: -1}, "ACCESS_OUT_OF_RANGE"},
		{Values{RefreshSec: RefreshMin}, ""},
		{Values{RefreshSec: RefreshMax}, ""},
		{Values{RefreshSec: RefreshMin - 1}, "REFRESH_OUT_OF_RANGE"},
		{Values{RefreshSec: RefreshMax + 1}, "REFRESH_OUT_OF_RANGE"},
		{Values{AccessSec: 7200, RefreshSec: 3600}, "REFRESH_BELOW_ACCESS"},
		{Values{AccessSec: 7200, RefreshSec: 7200}, ""},
	}
	for _, c := range cases {
		p := Validate(c.in)
		got := ""
		if p != nil {
			got = p.Code
		}
		if got != c.code {
			t.Fatalf("%+v: got %q want %q", c.in, got, c.code)
		}
	}
	SetConfig(86400, 31536000)
	if p := Validate(Values{RefreshSec: 3600}); p == nil || p.Code != "REFRESH_BELOW_ACCESS" {
		t.Fatalf("refresh below the config access lifetime must fail, got %+v", p)
	}
}

func TestResolveAndPeak(t *testing.T) {
	peakAccess.Store(0)
	peakRefresh.Store(0)
	SetConfig(7200, 2592000)
	defer Apply(Values{})
	Apply(Values{})
	if Access() != 7200 || Refresh() != 2592000 {
		t.Fatalf("unset follows config, got %d %d", Access(), Refresh())
	}
	e := Resolve(Values{RefreshSec: 31536000})
	if e.AccessSource != SourceConfig || e.RefreshSource != SourceConsole || e.RefreshSec != 31536000 || e.AccessSec != 7200 {
		t.Fatalf("got %+v", e)
	}
	Apply(Values{AccessSec: 600, RefreshSec: 63072000})
	if Access() != 600 || Refresh() != 63072000 {
		t.Fatalf("setting wins, got %d %d", Access(), Refresh())
	}
	Apply(Values{RefreshSec: 86400})
	if Refresh() != 86400 || PeakRefresh() != 63072000 || PeakAccess() != 7200 {
		t.Fatalf("peak keeps the longest lifetime handed out, got %d %d %d", Refresh(), PeakRefresh(), PeakAccess())
	}
}
