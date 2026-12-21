package server

import (
	"github.com/heroiclabs/nakama/v3/internal/sessionlife"
)

func sessionAccessSec(config Config) int64 {
	if v := sessionlife.Current().AccessSec; v > 0 {
		return v
	}
	return config.GetSession().TokenExpirySec
}

func sessionRefreshSec(config Config) int64 {
	if v := sessionlife.Current().RefreshSec; v > 0 {
		return v
	}
	return config.GetSession().RefreshTokenExpirySec
}
