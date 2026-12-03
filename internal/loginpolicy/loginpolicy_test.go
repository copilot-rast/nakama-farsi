package loginpolicy

import "testing"

func TestCustomMethod(t *testing.T) {
	for id, want := range map[string]string{"ph_abc": MethodPhone, "sh_abc": MethodShad, "device-xyz": MethodCustom} {
		if got := CustomMethod(id); got != want {
			t.Fatalf("%s = %s, want %s", id, got, want)
		}
	}
	m := Methods{}
	if !m.Allowed(MethodShad) || m.Allowed(MethodCustom) {
		t.Fatal("Shad keys follow the Shad SSO switch, not the method list")
	}
	for _, n := range MethodNames() {
		if n == MethodShad {
			t.Fatal("shad is not a console method switch")
		}
	}
}
