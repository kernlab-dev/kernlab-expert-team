package calc

import "testing"

func TestAdd(t *testing.T) {
	if got := Add(2, 3); got != 5 {
		t.Fatalf("Add(2,3) = %d, want 5", got)
	}
}

func TestMultiply(t *testing.T) {
	maxInt := int(^uint(0) >> 1)
	minInt := -maxInt - 1

	cases := []struct {
		name string
		a, b int
		want int
	}{
		{name: "正常_2乘3等于6", a: 2, b: 3, want: 6},
		{name: "正常_4乘5等于20", a: 4, b: 5, want: 20},
		{name: "零_0乘7等于0", a: 0, b: 7, want: 0},
		{name: "零_7乘0等于0", a: 7, b: 0, want: 0},
		{name: "负数_负2乘3等于负6", a: -2, b: 3, want: -6},
		{name: "负数_负2乘负3等于6", a: -2, b: -3, want: 6},
		{name: "边界_最大整数乘1等于最大整数", a: maxInt, b: 1, want: maxInt},
		{name: "边界_最小整数乘1等于最小整数", a: minInt, b: 1, want: minInt},
		{name: "边界_最大整数乘负1等于负最大整数", a: maxInt, b: -1, want: -maxInt},
		{name: "边界_最小整数乘0等于0", a: minInt, b: 0, want: 0},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got := Multiply(tc.a, tc.b)
			if got != tc.want {
				t.Fatalf("Multiply(%d, %d) = %d, want %d", tc.a, tc.b, got, tc.want)
			}
		})
	}
}
