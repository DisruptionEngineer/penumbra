#!/usr/bin/env python3
"""Independent orbital-sunlight / energy audit for a model of SpaceX's Starmind constellation.

This is a SIMULATED/PROJECTED calculation, not an operator or filing figure.

What it computes
----------------
* Circular-orbit eclipse geometry for the six nominal FCC shells, using a cylindrical
  Earth shadow (baseline) and a conical umbra (sensitivity), with the real Sun position
  (apparent RA/dec, mean-Sun RA for local time) over calendar year 2027.
* 30-degree shells: uniform RAAN, uniform orbital phase (analytic orbit-average eclipse).
* SSO shells: LTAN 06:00 / 18:00 anchors with 0, +-10 or +-20 degree uniform spread;
  J2 nodal precession follows the mean Sun.  Shell 4 is treated both as the literal
  97.2 deg (not sun-synchronous: local time drifts) and corrected to SSO (98.26 deg).
* Fleet sunlit fraction time series, annual / daily / monthly statistics.
* Power / firm-capacity arithmetic for 210, 300 and 400 kW arrays.
* Per-shell worst-eclipse battery energy and mass at 200 / 250 Wh/kg, 80% usable DoD.
* Outputs to ./outputs/ (results.json + CSV tables + a small daily SVG).

Run:  python3 orbit_audit.py
"""
from __future__ import annotations

import csv
import json
import math
import os
from typing import Dict, List, Tuple

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "outputs")

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------
MU = 398600.4418          # km^3 s^-2
R_E = 6371.0              # km, mean Earth radius used for orbit radius and shadow
R_EQ = 6378.137           # km, equatorial radius used in the J2 nodal-precession term
J2 = 1.08262668e-3
SUN_RA_RATE_DEG_DAY = 36000.76983 / 36525.0   # mean-Sun RA rate, deg/day
SUN_ANGULAR_RADIUS_DEG = 0.2666               # for the conical-umbra sensitivity
TAN_SUN = math.tan(math.radians(SUN_ANGULAR_RADIUS_DEG))
D2R = math.pi / 180.0
R2D = 180.0 / math.pi

YEAR = 2027
T_START = np.datetime64("2027-01-01T00:00:00")
T_END = np.datetime64("2028-01-01T00:00:00")
EPOCH_S = int(T_START.astype("datetime64[s]").astype(np.int64))
DAYS = 365
DAY_START = np.datetime64("2027-01-01")

# Shells as given in the FCC order (DA 26-1273, reissued DA 26-1384) and in
# arXiv:2612.18584 Table 1.  Representative altitude = midpoint of the band;
# shell 1 as requested = 559 km, 29.0 deg.  Counts = the arXiv model's allocation.
SHELLS: List[dict] = [
    dict(id="1", alt_lo=550.0, alt_hi=568.0, inc_lo=26.0, inc_hi=32.0,
         alt=559.0, inc=29.0, N=83414, kind="30deg", label="550-568 km, 26-32 deg"),
    dict(id="2", alt_lo=565.0, alt_hi=585.0, inc_lo=97.7, inc_hi=97.7,
         alt=575.0, inc=97.7, N=83414, kind="sso", label="565-585 km, 97.7 deg"),
    dict(id="3", alt_lo=686.0, alt_hi=718.0, inc_lo=30.0, inc_hi=30.0,
         alt=702.0, inc=30.0, N=206411, kind="30deg", label="686-718 km, 30 deg"),
    dict(id="4", alt_lo=707.0, alt_hi=744.0, inc_lo=97.2, inc_hi=97.2,
         alt=725.5, inc=97.2, N=206411, kind="sso", label="707-744 km, 97.2 deg"),
    dict(id="5", alt_lo=946.0, alt_hi=978.0, inc_lo=30.0, inc_hi=30.0,
         alt=962.0, inc=30.0, N=210175, kind="30deg", label="946-978 km, 30 deg"),
    dict(id="6", alt_lo=967.0, alt_hi=1002.0, inc_lo=99.4, inc_hi=99.4,
         alt=984.5, inc=99.4, N=210175, kind="sso", label="967-1002 km, 99.4 deg"),
]
N_TOTAL = sum(s["N"] for s in SHELLS)
assert N_TOTAL == 1_000_000

# Node distributions.  Offsets are relative to the mean-Sun RA:
# LTAN(h) = 12h + (RAAN - RA_mean)/15 deg  =>  LTAN 06:00 -> offset -90 deg.
# "baseline" is deliberately the arXiv reference SSO scenario (two planes per
# sub-shell at 06:00 and 18:00, each plane offset uniform within +-10 deg), with
# shell 4 corrected to the sun-synchronous inclination for its altitude.
SCENARIOS: Dict[str, dict] = {
    "baseline": dict(
        label="SSO: 06:00/18:00 anchors, uniform +-10 deg LTAN spread; Shell 4 corrected SSO (98.263 deg)",
        sso_spread_deg=10.0, anchors_deg=[-90.0, 90.0], s4="corrected"),
    "exact": dict(
        label="SSO: exact 06:00/18:00 (no spread); Shell 4 corrected SSO",
        sso_spread_deg=0.0, anchors_deg=[-90.0, 90.0], s4="corrected"),
    "spread20": dict(
        label="SSO: 06:00/18:00 anchors, uniform +-20 deg LTAN spread; Shell 4 corrected SSO",
        sso_spread_deg=20.0, anchors_deg=[-90.0, 90.0], s4="corrected"),
    "literal_drift": dict(
        label="Shell 4 literal 97.2 deg, starts at 06:00/18:00 (+-10 deg) on 2027-01-01 and drifts; Shells 2/6 +-10 deg",
        sso_spread_deg=10.0, anchors_deg=[-90.0, 90.0], s4="literal_drift"),
    "literal_uniform": dict(
        label="Shell 4 literal 97.2 deg with nodes uniform over all longitudes (mature/spread deployment); Shells 2/6 +-10 deg",
        sso_spread_deg=10.0, anchors_deg=[-90.0, 90.0], s4="literal_uniform"),
    "all0600_exact": dict(
        label="All SSO shells at exactly 06:00 (single anchor, no spread); Shell 4 corrected SSO",
        sso_spread_deg=0.0, anchors_deg=[-90.0], s4="corrected"),
    "s4_corrected_98p2": dict(
        label="Shell 4 corrected to rounded 98.2 deg (not exact SSO at 725.5 km), actual drift; others baseline",
        sso_spread_deg=10.0, anchors_deg=[-90.0, 90.0], s4="corrected_98p2"),
}


# ---------------------------------------------------------------------------
# Time grids and Sun ephemeris (Meeus low-precision solar coordinates)
# ---------------------------------------------------------------------------
def time_grid(step_min: int) -> np.ndarray:
    """Unix seconds (UTC) on [2027-01-01, 2028-01-01), at step_min resolution."""
    t = np.arange(T_START, T_END, np.timedelta64(step_min, "m"))
    return t.astype("datetime64[s]").astype(np.int64)


def sun_ephemeris(unix_s: np.ndarray) -> dict:
    """Apparent geocentric RA/dec of the Sun plus the mean-Sun RA and EoT.

    Meeus, Astronomical Algorithms, low-precision solar coordinates (ch. 25).
    Accuracy is ~0.01 deg in direction, ample for eclipse geometry.
    """
    jd = 2440587.5 + unix_s / 86400.0
    T = (jd - 2451545.0) / 36525.0
    L0 = np.mod(280.46646 + 36000.76983 * T + 0.0003032 * T * T, 360.0)
    M = np.mod(357.52911 + 35999.05029 * T - 0.0001537 * T * T, 360.0) * D2R
    C = ((1.914602 - 0.004817 * T - 0.000014 * T * T) * np.sin(M)
         + (0.019993 - 0.000101 * T) * np.sin(2 * M)
         + 0.000289 * np.sin(3 * M))
    true_long = L0 + C
    omega = 125.04 - 1934.136 * T
    lam = true_long - 0.00569 - 0.00478 * np.sin(omega * D2R)
    eps0 = 23.0 + (26.0 + (21.448 - 46.815 * T - 0.00059 * T * T + 0.001813 * T ** 3) / 60.0) / 60.0
    eps = eps0 + 0.00256 * np.cos(omega * D2R)
    lamr = lam * D2R
    epsr = eps * D2R
    ra = np.degrees(np.arctan2(np.cos(epsr) * np.sin(lamr), np.cos(lamr))) % 360.0
    dec = np.degrees(np.arcsin(np.sin(epsr) * np.sin(lamr)))
    # Fictitious mean Sun: moves uniformly; its RA is L0 minus a small aberration constant.
    ra_mean = np.mod(L0 - 0.0057183, 360.0)
    eot_min = 4.0 * (np.mod(ra_mean - ra + 180.0, 360.0) - 180.0)
    return dict(ra=ra, dec=dec, ra_mean=ra_mean, eot_min=eot_min)


def sun_unit_vectors(eph: dict) -> np.ndarray:
    ra = eph["ra"] * D2R
    dec = eph["dec"] * D2R
    return np.stack([np.cos(dec) * np.cos(ra),
                     np.cos(dec) * np.sin(ra),
                     np.sin(dec)], axis=-1)


# ---------------------------------------------------------------------------
# Orbit / eclipse geometry
# ---------------------------------------------------------------------------
def orbital_period_s(alt_km: float) -> float:
    a = R_E + alt_km
    return 2.0 * math.pi * math.sqrt(a ** 3 / MU)


def sso_inclination_deg(alt_km: float) -> float:
    """Inclination that gives sun-synchronous nodal precession at alt_km."""
    a = R_E + alt_km
    n = math.sqrt(MU / a ** 3)
    alpha_dot = SUN_RA_RATE_DEG_DAY * D2R / 86400.0
    cos_i = -(2.0 / 3.0) * alpha_dot * a * a / (J2 * R_EQ ** 2 * n)
    return math.degrees(math.acos(cos_i))


def nodal_precession_deg_day(alt_km: float, inc_deg: float) -> float:
    """J2 nodal precession rate, positive eastward, deg/day."""
    a = R_E + alt_km
    n = math.sqrt(MU / a ** 3)
    odot = -1.5 * J2 * (R_EQ / a) ** 2 * n * math.cos(inc_deg * D2R)
    return math.degrees(odot) * 86400.0


def central_eclipse_duration_s(alt_km: float) -> float:
    r = R_E + alt_km
    c0 = math.sqrt(1.0 - (R_E / r) ** 2)
    return orbital_period_s(alt_km) * math.acos(c0) / math.pi


def eclipse_fraction_cyl(sin_beta: np.ndarray, alt_km: float) -> np.ndarray:
    """Cylindrical shadow. sin_beta = n . s.  f = acos(c0/cos(beta))/pi."""
    r = R_E + alt_km
    c0 = math.sqrt(1.0 - (R_E / r) ** 2)
    cosb = np.sqrt(np.clip(1.0 - sin_beta * sin_beta, 0.0, None))
    out = np.zeros_like(cosb, dtype=float)
    m = cosb > c0
    out[m] = np.arccos(c0 / cosb[m]) / math.pi
    return out


def eclipse_fraction_cone(sin_beta: np.ndarray, alt_km: float) -> np.ndarray:
    """Conical umbra with the Sun's finite angular radius (point-source umbra).

    Boundary: r*sqrt(1-c^2 z^2) = R_E - r*c*z*tan(alpha_sun), z=cos(theta).
    Reduced to a quadratic in z and solved elementwise.
    """
    r = R_E + alt_km
    c0 = math.sqrt(1.0 - (R_E / r) ** 2)
    c = np.sqrt(np.clip(1.0 - sin_beta * sin_beta, 0.0, None))
    out = np.zeros_like(c, dtype=float)
    m = c > c0
    if not np.any(m):
        return out
    cc = c[m]
    A = r * r * cc * cc * (1.0 + TAN_SUN ** 2)
    B = -2.0 * R_E * r * cc * TAN_SUN
    C = R_E * R_E - r * r
    disc = B * B - 4.0 * A * C
    good = disc >= 0
    z = np.full_like(cc, np.nan)
    sq = np.sqrt(np.maximum(disc, 0.0))
    z1 = (-B + sq) / (2.0 * A)
    z2 = (-B - sq) / (2.0 * A)
    z = np.where(z1 >= 0, z1, np.nan)
    # If z1 is not in [0,1], try z2. (z1 is the physical out-of-eclipse boundary.)
    use2 = ~((z1 >= 0) & (z1 <= 1)) & (z2 >= 0) & (z2 <= 1)
    z = np.where(use2, z2, z)
    valid = good & np.isfinite(z) & (z >= 0) & (z <= 1)
    vals = np.zeros_like(cc)
    vals[valid] = np.arccos(np.clip(z[valid], -1.0, 1.0)) / math.pi
    out[m] = vals
    return out


def duration_from_eclipse_fraction(f: np.ndarray, period_s: float) -> np.ndarray:
    return f * period_s


def node_distribution(shell: dict, scenario: str) -> Tuple[np.ndarray, np.ndarray, float, float]:
    """Return (offsets_deg, weights, inclination_deg, relative_drift_deg_per_day).

    Offsets are relative to the mean-Sun RA for SSO shells (LTAN 06:00 = -90 deg)
    and simply uniform for 30-degree shells (the mean-Sun term then only rotates
    the uniform distribution).
    """
    sc = SCENARIOS[scenario]
    sid = shell["id"]
    if shell["kind"] == "30deg":
        offs = np.linspace(0.0, 360.0, 720, endpoint=False)
        w = np.full(offs.size, 1.0 / offs.size)
        return offs, w, shell["inc"], 0.0

    spread = float(sc["sso_spread_deg"])
    anchors = list(sc["anchors_deg"])
    s4 = sc["s4"]

    if sid == "4" and s4 == "literal_uniform":
        offs = np.linspace(0.0, 360.0, 720, endpoint=False)
        w = np.full(offs.size, 1.0 / offs.size)
        return offs, w, 97.2, 0.0

    if sid == "4":
        if s4 == "corrected":
            inc = sso_inclination_deg(shell["alt"])
            drift = 0.0
        elif s4 == "corrected_98p2":
            inc = 98.2
            drift = nodal_precession_deg_day(shell["alt"], inc) - SUN_RA_RATE_DEG_DAY
        elif s4 == "literal_drift":
            inc = 97.2
            drift = nodal_precession_deg_day(shell["alt"], inc) - SUN_RA_RATE_DEG_DAY
        else:
            raise ValueError(s4)
    else:
        # Shells 2 and 6: use the filed inclinations.  They are within 0.04 deg of
        # exact SSO at the band midpoint, so their LTAN drifts only ~0.9-1.8 deg/yr;
        # the drift is included rather than silently zeroed.
        inc = shell["inc"]
        drift = nodal_precession_deg_day(shell["alt"], inc) - SUN_RA_RATE_DEG_DAY

    if spread <= 0.0:
        nodes_per_anchor = 1
        offs = np.array(anchors, dtype=float)
    else:
        nodes_per_anchor = 21
        offs = np.concatenate([np.linspace(a - spread, a + spread, nodes_per_anchor)
                               for a in anchors])
    w = np.full(offs.size, 1.0 / offs.size)
    return offs, w, inc, drift


def sin_beta_matrix(t_s: np.ndarray, eph: dict, inc_deg: float,
                    offsets_deg: np.ndarray, drift_deg_day: float) -> np.ndarray:
    """n . s for each time (rows) and RAAN offset (cols)."""
    s = sun_unit_vectors(eph)                          # (nt,3)
    inc = inc_deg * D2R
    # Days since the common 2027-01-01 epoch, NOT since the start of this
    # array.  shell_sunlit_series processes time in chunks, and the drift
    # must remain continuous across chunk boundaries.
    days = (t_s.astype(float) - EPOCH_S) / 86400.0
    om = (eph["ra_mean"][:, None] + offsets_deg[None, :]
          + drift_deg_day * days[:, None]) * D2R
    nx = math.sin(inc) * np.sin(om)
    ny = -math.sin(inc) * np.cos(om)
    nz = np.full_like(om, math.cos(inc))
    x = s[:, 0:1] * nx + s[:, 1:2] * ny + s[:, 2:3] * nz
    return x


def shell_sunlit_series(shell: dict, scenario: str, t_s: np.ndarray, eph: dict,
                        conical: bool = False, chunk: int = 4096) -> np.ndarray:
    """Ensemble mean sunlit fraction at each time, for one shell and scenario."""
    offs, w, inc, drift = node_distribution(shell, scenario)
    r = R_E + shell["alt"]
    out = np.empty(t_s.size, dtype=float)
    for i in range(0, t_s.size, chunk):
        sl = slice(i, min(i + chunk, t_s.size))
        e = {k: v[sl] for k, v in eph.items()}
        x = sin_beta_matrix(t_s[sl], e, inc, offs, drift)
        f = (eclipse_fraction_cone(x, shell["alt"]) if conical
             else eclipse_fraction_cyl(x, shell["alt"]))
        out[sl] = np.sum((1.0 - f) * w[None, :], axis=1)
    return out


# ---------------------------------------------------------------------------
# Summaries
# ---------------------------------------------------------------------------
def day_strings() -> np.ndarray:
    return np.array([str(np.datetime64(DAY_START + np.timedelta64(i, "D")))
                     for i in range(DAYS)])


def summarize(series: np.ndarray, per_day: int = 144) -> dict:
    daily = series.reshape(DAYS, per_day)
    dm = daily.mean(axis=1)
    dmin = daily.min(axis=1)
    dmax = daily.max(axis=1)
    dates = day_strings()
    intraday = dmax - dmin
    return dict(
        mean=float(series.mean()),
        inst_min=float(series.min()),
        inst_max=float(series.max()),
        worst_day_mean=float(dm.min()),
        worst_day=str(dates[int(dm.argmin())]),
        best_day_mean=float(dm.max()),
        best_day=str(dates[int(dm.argmax())]),
        worst_day_inst_min=float(dmin[int(dm.argmin())]),
        daily_mean_min=float(dm.min()),
        daily_mean_max=float(dm.max()),
        max_intraday_range=float(intraday.max()),
        mean_intraday_range=float(intraday.mean()),
    )


def monthly_table(series: np.ndarray, per_day: int = 144) -> List[dict]:
    daily = series.reshape(DAYS, per_day)
    dates = day_strings()
    months = ["2027-%02d" % m for m in range(1, 13)]
    rows = []
    for m in months:
        idx = np.array([i for i, d in enumerate(dates) if d.startswith(m)])
        rows.append(dict(month=m,
                         mean=float(series.reshape(DAYS, per_day)[idx].mean()),
                         daily_mean_min=float(daily[idx].mean(axis=1).min()),
                         daily_mean_max=float(daily[idx].mean(axis=1).max()),
                         inst_min=float(daily[idx].min()),
                         inst_max=float(daily[idx].max())))
    return rows


# ---------------------------------------------------------------------------
# Main computation
# ---------------------------------------------------------------------------
def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    t = time_grid(10)
    eph = sun_ephemeris(t)
    assert t.size == DAYS * 144, (t.size, DAYS * 144)
    print("time samples:", t.size, "solar dec range:",
          round(float(eph["dec"].min()), 3), round(float(eph["dec"].max()), 3))

    # --- solar facts for the report -----------------------------------------
    jdmax = int(np.argmax(eph["dec"]))
    jdmin = int(np.argmin(eph["dec"]))
    solar_facts = dict(
        dec_min=float(eph["dec"].min()), dec_min_time=str(np.datetime64(int(t[jdmin]), "s")),
        dec_max=float(eph["dec"].max()), dec_max_time=str(np.datetime64(int(t[jdmax]), "s")),
        eot_min=float(eph["eot_min"].min()), eot_max=float(eph["eot_min"].max()),
        sun_ra_rate_deg_day=SUN_RA_RATE_DEG_DAY,
    )

    # --- per-shell series for every scenario --------------------------------
    series: Dict[str, Dict[str, np.ndarray]] = {}
    # 30-degree shells are scenario-independent (uniform RAAN): compute once.
    base30 = {s["id"]: shell_sunlit_series(s, "baseline", t, eph)
              for s in SHELLS if s["kind"] == "30deg"}
    for scen in SCENARIOS:
        series[scen] = {}
        for s in SHELLS:
            sid = s["id"]
            if s["kind"] == "30deg":
                series[scen][sid] = base30[sid]
            else:
                series[scen][sid] = shell_sunlit_series(s, scen, t, eph)
        print("scenario done:", scen)

    # --- baseline per-shell and fleet summaries -----------------------------
    base = series["baseline"]
    per_shell = {}
    for s in SHELLS:
        per_shell[s["id"]] = summarize(base[s["id"]])
    fleet = sum(base[s["id"]] * s["N"] for s in SHELLS) / N_TOTAL
    fleet_30 = (sum(base[s["id"]] * s["N"] for s in SHELLS if s["kind"] == "30deg")
                / sum(s["N"] for s in SHELLS if s["kind"] == "30deg"))
    fleet_sso = (sum(base[s["id"]] * s["N"] for s in SHELLS if s["kind"] == "sso")
                 / sum(s["N"] for s in SHELLS if s["kind"] == "sso"))
    fleet_stats = summarize(fleet)
    fleet30_stats = summarize(fleet_30)
    fleet_sso_stats = summarize(fleet_sso)

    # --- other scenario summaries -------------------------------------------
    scenario_summaries = {}
    for scen in SCENARIOS:
        sr = series[scen]
        fl = sum(sr[s["id"]] * s["N"] for s in SHELLS) / N_TOTAL
        st = summarize(fl)
        scenario_summaries[scen] = dict(
            label=SCENARIOS[scen]["label"],
            fleet=st,
            per_shell={s["id"]: summarize(sr[s["id"]]) for s in SHELLS},
        )

    # --- annual / daily / monthly tables for the baseline --------------------
    daily_rows = []
    fleet30_daily = fleet_30.reshape(DAYS, 144)
    for d in range(DAYS):
        row = dict(date=str(day_strings()[d]),
                   fleet_mean=float(fleet.reshape(DAYS, 144)[d].mean()),
                   fleet_min=float(fleet.reshape(DAYS, 144)[d].min()),
                   fleet_max=float(fleet.reshape(DAYS, 144)[d].max()),
                   fleet30_mean=float(fleet30_daily[d].mean()),
                   sso_mean=float(fleet_sso.reshape(DAYS, 144)[d].mean()))
        for s in SHELLS:
            row["s%s_mean" % s["id"]] = float(base[s["id"]].reshape(DAYS, 144)[d].mean())
        daily_rows.append(row)
    monthly = monthly_table(fleet)

    # --- representative days (time-of-day check) ----------------------------
    day_checks = {}
    dates = day_strings()
    for dstr in ["2027-03-20", "2027-06-21", "2027-09-23", "2027-12-21"]:
        j = int(np.where(dates == dstr)[0][0])
        sl = slice(j * 144, (j + 1) * 144)
        day_checks[dstr] = dict(
            fleet_min=float(fleet[sl].min()), fleet_max=float(fleet[sl].max()),
            fleet_mean=float(fleet[sl].mean()),
            fleet30_min=float(fleet_30[sl].min()), fleet30_max=float(fleet_30[sl].max()),
            sso_min=float(fleet_sso[sl].min()), sso_max=float(fleet_sso[sl].max()),
            within_day_range=float(fleet[sl].max() - fleet[sl].min()),
        )

    # --- power / firm-capacity arithmetic ------------------------------------
    eta = 175.0 / 210.0
    fmean = fleet_stats["mean"]
    fmin = fleet_stats["inst_min"]
    assert abs(fmin - fleet_stats["worst_day_mean"]) < 1e-5
    power_rows = []
    for p in [210.0, 300.0, 400.0]:
        comp = eta * p
        avg_solar = p * fmean                 # GW at N=1e6 (p in kW)
        avg_comp = comp * fmean
        firm = comp * fmin
        power_rows.append(dict(
            array_kw=p, eta=eta, compute_kw_per_sunlit_sat=comp,
            avg_solar_gw=avg_solar, avg_compute_gw=avg_comp,
            firm_compute_gw=firm, max_constant_load_no_battery_gw=firm,
            min_headroom_vs_175_gw=firm - 175.0,
            avg_headroom_vs_175_gw=avg_comp - 175.0,
            closes_175_constant=firm >= 175.0,
            compute_peak_capped_250=False,
        ))
        # the 400 kW variant with the published 250 kW compute peak kept in place
        if p == 400.0:
            comp_cap = min(comp, 250.0)
            firm_cap = comp_cap * fmin
            power_rows.append(dict(
                array_kw=p, eta=eta, compute_kw_per_sunlit_sat=comp_cap,
                avg_solar_gw=avg_solar, avg_compute_gw=comp_cap * fmean,
                firm_compute_gw=firm_cap,
                max_constant_load_no_battery_gw=firm_cap,
                min_headroom_vs_175_gw=firm_cap - 175.0,
                avg_headroom_vs_175_gw=comp_cap * fmean - 175.0,
                closes_175_constant=firm_cap >= 175.0,
                compute_peak_capped_250=True,
            ))
    array_threshold_kw = 175.0 / (fmin * eta)
    compute_peak_needed_kw = 175.0 / fmin
    required_eta = {str(p): 175.0 / (p * fmin) for p in [210.0, 300.0, 400.0]}
    # efficiency sensitivity
    eff_rows = []
    for e in [1.0, 0.9, eta, 0.8, 0.75]:
        eff_rows.append(dict(
            eta=e,
            firm_210_gw=min(210.0 * e, 1e9) * fmin,
            firm_300_gw=min(300.0 * e, 1e9) * fmin,
            firm_400_gw=min(400.0 * e, 1e9) * fmin,
            array_needed_kw=175.0 / (fmin * e),
            eta_needed_at_210=175.0 / (210.0 * fmin),
        ))
    # compute cap 250 for eta sensitivity (uncapped is shown above; note in report)
    power = dict(
        eta=eta, eta_definition="175 kW / 210 kW = 83.33% assumed array-to-compute conversion",
        fmean=fmean, fmin=fmin, array_threshold_kw=array_threshold_kw,
        compute_peak_needed_kw=compute_peak_needed_kw,
        required_eta=required_eta, rows=power_rows, efficiency_rows=eff_rows,
    )

    # --- battery: per-shell worst eclipse in the baseline model --------------
    def worst_duration_s(shell: dict, scen: str) -> float:
        if shell["kind"] == "30deg":
            return central_eclipse_duration_s(shell["alt"])
        offs, w, inc, drift = node_distribution(shell, scen)
        if shell["id"] == "4" and SCENARIOS[scen]["s4"] == "literal_uniform":
            return central_eclipse_duration_s(shell["alt"])
        x = sin_beta_matrix(t, eph, inc, offs, drift)
        f = eclipse_fraction_cyl(x, shell["alt"])
        return float(f.max() * orbital_period_s(shell["alt"]))

    def energy_summary(durations: Dict[str, float], spec: float = 250.0,
                       dod: float = 0.80) -> dict:
        """Fleet-level energy/mass from per-shell useable eclipse durations (s)."""
        e175 = sum(s["N"] * 175.0 * durations[s["id"]] / 3600.0 for s in SHELLS) / 1e6  # GWh
        e250 = e175 * 250.0 / 175.0
        nameplate = e175 / dod
        mass = nameplate * 1e9 / spec / 1000.0  # tonnes
        return dict(usable_175_gwh=e175, usable_250_gwh=e250,
                    nameplate_175_gwh=nameplate,
                    mass_175_t=mass, starship_100t_175=mass / 100.0,
                    nameplate_250_gwh=e250 / dod,
                    mass_250_t=e250 / dod * 1e9 / spec / 1000.0,
                    starship_100t_250=e250 / dod * 1e9 / spec / 1000.0 / 100.0)

    baseline_dur = {s["id"]: worst_duration_s(s, "baseline") for s in SHELLS}
    central_dur = {s["id"]: central_eclipse_duration_s(s["alt"]) for s in SHELLS}
    # average-eclipse duration per satellite: period * mean eclipse fraction
    avg_dur = {}
    for s in SHELLS:
        mean_fe = 1.0 - float(base[s["id"]].mean())
        avg_dur[s["id"]] = mean_fe * orbital_period_s(s["alt"])

    battery_rows = []
    for s in SHELLS:
        dur = baseline_dur[s["id"]]
        e175 = 175.0 * dur / 3600.0
        e250 = 250.0 * dur / 3600.0
        np175 = e175 / 0.80
        battery_rows.append(dict(
            shell=s["id"], alt_km=s["alt"], N=s["N"],
            period_min=orbital_period_s(s["alt"]) / 60.0,
            worst_eclipse_min=dur / 60.0,
            worst_eclipse_fraction=dur / orbital_period_s(s["alt"]),
            central_eclipse_min=central_dur[s["id"]] / 60.0,
            avg_eclipse_min=avg_dur[s["id"]] / 60.0,
            usable_175_kwh=e175, nameplate_175_kwh=np175,
            mass_175_200_t=s["N"] * np175 * 1000.0 / 200.0 / 1000.0,
            mass_175_250_t=s["N"] * np175 * 1000.0 / 250.0 / 1000.0,
            usable_250_kwh=e250,
            nameplate_250_kwh=e250 / 0.80,
            mass_250_200_t=s["N"] * (e250 / 0.80) * 1000.0 / 200.0 / 1000.0,
            mass_250_250_t=s["N"] * (e250 / 0.80) * 1000.0 / 250.0 / 1000.0,
        ))

    fleet_batt = {}
    for spec in [200.0, 250.0]:
        fleet_batt["spec_%d" % int(spec)] = dict(
            worst_175=energy_summary(baseline_dur, spec),
            central_175=energy_summary(central_dur, spec),
            average_175=energy_summary(avg_dur, spec),
        )

    # 30-degree-only worst (the subset some draft numbers used)
    dur30 = {s["id"]: (central_dur[s["id"]] if s["kind"] == "30deg" else 0.0) for s in SHELLS}
    e30 = sum(s["N"] * 175.0 * dur30[s["id"]] / 3600.0 for s in SHELLS) / 1e6
    # scenario sensitivity of the worst-eclipse pack
    batt_sens = []
    for scen in ["baseline", "exact", "spread20", "literal_drift",
                 "literal_uniform", "all0600_exact"]:
        durs = {s["id"]: worst_duration_s(s, scen) for s in SHELLS}
        e175 = sum(s["N"] * 175.0 * durs[s["id"]] / 3600.0 for s in SHELLS) / 1e6
        batt_sens.append(dict(
            scenario=scen,
            worst_usable_175_gwh=e175,
            worst_usable_250_gwh=e175 * 250.0 / 175.0,
            nameplate_175_80pct_gwh=e175 / 0.80,
            mass_175_200_t=e175 / 0.80 * 1e9 / 200.0 / 1000.0,
            mass_175_250_t=e175 / 0.80 * 1e9 / 250.0 / 1000.0,
            starship_100t_250=e175 / 0.80 * 1e9 / 250.0 / 1000.0 / 100.0,
            per_shell_worst_min={s["id"]: durs[s["id"]] / 60.0 for s in SHELLS},
        ))

    battery = dict(
        dod_usable=0.80, spec_wh_per_kg=[200.0, 250.0],
        starship_payload_t=100.0,
        baseline_per_shell=battery_rows,
        fleet=fleet_batt,
        thirty_deg_only_worst_usable_175_gwh=e30,
        thirty_deg_only_starship_100t_250=e30 / 0.80 * 1e9 / 250.0 / 1000.0 / 100.0,
        sensitivity_batt_sens=batt_sens,
    )

    # --- conical-shadow cross-check (hourly grid to keep memory modest) -----
    th = time_grid(60)
    ephh = sun_ephemeris(th)
    conical = {}
    for s in SHELLS:
        fcyl = shell_sunlit_series(s, "baseline", th, ephh, conical=False)
        fcone = shell_sunlit_series(s, "baseline", th, ephh, conical=True)
        conical[s["id"]] = dict(cyl_mean=float(fcyl.mean()), cone_mean=float(fcone.mean()),
                                cyl_min=float(fcyl.min()), cone_min=float(fcone.min()))
    dcyl = sum(conical[s["id"]]["cyl_mean"] * s["N"] for s in SHELLS) / N_TOTAL
    dcone = sum(conical[s["id"]]["cone_mean"] * s["N"] for s in SHELLS) / N_TOTAL
    conical["fleet_cyl_mean"] = float(dcyl)
    conical["fleet_cone_mean"] = float(dcone)
    conical["fleet_delta_pp"] = float((dcone - dcyl) * 100.0)

    # --- write outputs -------------------------------------------------------
    def write_csv(name: str, rows: List[dict]) -> None:
        if not rows:
            return
        path = os.path.join(OUT, name)
        keys = list(rows[0].keys())
        with open(path, "w", newline="") as fh:
            wr = csv.DictWriter(fh, fieldnames=keys)
            wr.writeheader()
            wr.writerows(rows)

    results = dict(
        meta=dict(
            title="Starmind orbital sunlight / energy audit (SIMULATED/PROJECTED)",
            generated="2027-01-01T00:00:00Z solar year; 10-minute grid; 2026-12-31 audit",
            sources="FCC DA 26-1384 (28 Dec 2026, reissue of DA 26-1273), arXiv:2612.18584; "
                    "210 kW array / 250 kW peak / 175 kW average compute: SpaceX AI1 via Wikipedia/arXiv; "
                    "300-400 kW: Musk X post 30 Dec 2026 via Yahoo Finance.",
            labels="All orbit/sunlight/power numbers are SIMULATED / PROJECTED, not measured.",
            note="Cylindrical shadow baseline; conical-umbra check provided. "
                 "Circular orbits only; no J2 short-period effects; no penumbra partial power.",
        ),
        shells=SHELLS,
        solar_facts=solar_facts,
        sunlit_counts=dict(
            fleet=dict(mean=N_TOTAL * fleet_stats["mean"],
                       min=N_TOTAL * fleet_stats["inst_min"],
                       max=N_TOTAL * fleet_stats["inst_max"]),
            per_shell={s["id"]: dict(mean=s["N"] * per_shell[s["id"]]["mean"],
                                     min=s["N"] * per_shell[s["id"]]["inst_min"],
                                     max=s["N"] * per_shell[s["id"]]["inst_max"])
                       for s in SHELLS},
            note="N x ensemble sunlit fraction; 1-sigma binomial random-phase noise ~400 sats (0.04 pp) for N=1e6.",
        ),
        baseline=dict(
            label=SCENARIOS["baseline"]["label"],
            per_shell=per_shell, fleet=fleet_stats,
            fleet_30deg=fleet30_stats, fleet_sso=fleet_sso_stats,
            day_checks=day_checks, monthly=monthly,
        ),
        scenarios=scenario_summaries,
        power=power,
        battery=battery,
        conical=conical,
    )
    with open(os.path.join(OUT, "results.json"), "w") as fh:
        json.dump(results, fh, indent=2)

    # CSV tables
    sh_rows = []
    for s in SHELLS:
        m = per_shell[s["id"]]
        sh_rows.append(dict(shell=s["id"], alt_km=s["alt"], inc_deg=s["inc"], N=s["N"],
                            mean=m["mean"], inst_min=m["inst_min"], inst_max=m["inst_max"],
                            worst_day_mean=m["worst_day_mean"], worst_day=m["worst_day"],
                            best_day_mean=m["best_day_mean"], best_day=m["best_day"],
                            max_intraday_range=m["max_intraday_range"]))
    write_csv("shell_metrics_baseline.csv", sh_rows)
    # fleet scenarios
    sc_rows = []
    for scen, sd in scenario_summaries.items():
        m = sd["fleet"]
        sc_rows.append(dict(scenario=scen, label=sd["label"], mean=m["mean"],
                            inst_min=m["inst_min"], inst_max=m["inst_max"],
                            worst_day_mean=m["worst_day_mean"], worst_day=m["worst_day"],
                            best_day_mean=m["best_day_mean"], best_day=m["best_day"],
                            **{"s%s_mean" % s["id"]: sd["per_shell"][s["id"]]["mean"] for s in SHELLS}))
    write_csv("fleet_scenarios.csv", sc_rows)
    write_csv("power_capacity.csv", power_rows)
    write_csv("power_efficiency_sensitivity.csv", eff_rows)
    write_csv("battery_per_shell_baseline.csv", battery_rows)
    write_csv("battery_scenario_sensitivity.csv",
              [{k: v for k, v in r.items() if k != "per_shell_worst_min"} for r in batt_sens])
    write_csv("daily_fleet_2027.csv", daily_rows)
    write_csv("monthly_fleet_2027.csv", monthly)
    # whole 10-min series (about 5 MB)
    with open(os.path.join(OUT, "fleet_sunlit_2027_10min.csv"), "w", newline="") as fh:
        wr = csv.writer(fh)
        wr.writerow(["utc"] + ["shell_%s" % s["id"] for s in SHELLS]
                    + ["fleet", "fleet_30deg", "fleet_sso"])
        for i in range(t.size):
            wr.writerow([str(np.datetime64(int(t[i]), "s"))]
                        + ["%.6f" % base[s["id"]][i] for s in SHELLS]
                        + ["%.6f" % fleet[i], "%.6f" % fleet_30[i], "%.6f" % fleet_sso[i]])

    # Print the key numbers for the operator log.
    print("\n=== BASELINE NUMBERS ===")
    for s in SHELLS:
        m = per_shell[s["id"]]
        print("S%s mean=%.4f%% min=%.4f%% max=%.4f%% worstday=%.4f%% (%s)" % (
            s["id"], 100 * m["mean"], 100 * m["inst_min"], 100 * m["inst_max"],
            100 * m["worst_day_mean"], m["worst_day"]))
    print("fleet mean=%.4f%% inst_min=%.4f%% inst_max=%.4f%% worstday=%.4f%% (%s)" % (
        100 * fleet_stats["mean"], 100 * fleet_stats["inst_min"], 100 * fleet_stats["inst_max"],
        100 * fleet_stats["worst_day_mean"], fleet_stats["worst_day"]))
    print("30deg agg mean=%.4f%% min=%.4f%% max=%.4f%%" % (
        100 * fleet30_stats["mean"], 100 * fleet30_stats["inst_min"], 100 * fleet30_stats["inst_max"]))
    print("sso agg mean=%.4f%% min=%.4f%% max=%.4f%%" % (
        100 * fleet_sso_stats["mean"], 100 * fleet_sso_stats["inst_min"], 100 * fleet_sso_stats["inst_max"]))
    print("max intraday range (pp):", 100 * fleet_stats["max_intraday_range"])
    print("monthly means:", [(r["month"], round(100 * r["mean"], 3)) for r in monthly])
    print("power rows:")
    for r in power_rows:
        print(" ", r)
    print("array threshold kW=%.1f; compute peak needed per sunlit sat=%.1f kW; required eta 210=%.1f%% 300=%.1f%% 400=%.1f%%" % (
        array_threshold_kw, compute_peak_needed_kw, 100 * required_eta["210.0"],
        100 * required_eta["300.0"], 100 * required_eta["400.0"]))
    print("battery worst usable 175 GWh:", fleet_batt["spec_250"]["worst_175"]["usable_175_gwh"])
    print("battery fleet worst 250Wh/kg:", fleet_batt["spec_250"]["worst_175"]["mass_175_t"], "t")
    print("battery fleet worst 200Wh/kg:", fleet_batt["spec_200"]["worst_175"]["mass_175_t"], "t")
    print("battery central 250:", fleet_batt["spec_250"]["central_175"]["mass_175_t"], "t")
    print("battery average 250:", fleet_batt["spec_250"]["average_175"]["mass_175_t"], "t")
    print("battery 30deg-only worst 250kg:", e30 / 0.80 * 1e9 / 250.0 / 1000.0, "t")
    print("conical fleet cyl=%.5f cone=%.5f delta_pp=%.4f" % (
        dcyl, dcone, (dcone - dcyl) * 100))
    print("wrote", OUT)


if __name__ == "__main__":
    main()
